<?php

namespace App\Services\Assistant;

use App\Models\User;
use Illuminate\Support\Str;

class AssistantService
{
    public function __construct(
        private readonly AssistantIntentClassifier $classifier,
        private readonly ProjectContext $context,
        private readonly ProjectKnowledge $knowledge,
        private readonly AssistantLanguageModel $languageModel,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function reply(string $message, ?User $user, string $pagePath): array
    {
        $message = trim($message);
        $intent = $this->classifier->classify($message);
        $context = $this->context->build($message, $user, $pagePath);

        $reference = $this->knowledge->answer($intent, $message, $context, $user);
        $reply = $reference;

        if ($this->languageModel->isConfigured() && $intent->allowsGenerativeAnswer()) {
            $publicContext = $this->context->publicForLlm($context);
            $publicContext['reference_answer'] = $reference;

            $reply = $this->languageModel->answer($message, $publicContext) ?? $reference;
        }

        $actions = $this->actions($intent, $context);
        $actionHrefs = array_column($actions, 'href');

        return [
            'reply' => $this->sanitize($reply),
            'intent' => $intent->value,
            'suggestions' => $this->knowledge->suggestions($intent),
            'actions' => $actions,
            'sources' => array_values(array_filter(
                $this->sources($intent),
                fn (array $source): bool => ! in_array($source['href'], $actionHrefs, true),
            )),
            'context' => [
                'authenticated' => $user !== null,
                'live_auctions' => (int) ($context['marketplace']['live_auctions'] ?? 0),
                'page' => (string) ($context['page']['label'] ?? 'AliAuction.ca'),
            ],
        ];
    }

    /**
     * @param  array<string, mixed>  $context
     * @return array<int, array{label: string, href: string}>
     */
    private function actions(AssistantIntent $intent, array $context): array
    {
        $auctions = $context['ending_soon'] ?? [];
        $matches = $context['matched_auctions'] ?? [];

        $actions = match ($intent) {
            AssistantIntent::LiveAuctions => $this->auctionActions($auctions),
            AssistantIntent::Search => $matches !== []
                ? $this->auctionActions($matches)
                : [['label' => 'Browse all auctions', 'href' => '/search']],
            AssistantIntent::ViewerBids => [
                ['label' => 'My bids', 'href' => '/buyer/bids'],
                ['label' => 'Watchlist', 'href' => '/buyer/watchlist'],
                ['label' => 'Browse auctions', 'href' => '/search'],
            ],
            AssistantIntent::ViewerWatchlist => [
                ['label' => 'Watchlist', 'href' => '/buyer/watchlist'],
                ['label' => 'Browse auctions', 'href' => '/search'],
            ],
            AssistantIntent::ViewerOrders => [
                ['label' => 'My orders', 'href' => '/buyer/orders'],
                ['label' => 'Shipping policy', 'href' => '/shipping-returns'],
            ],
            AssistantIntent::Fees => [
                ['label' => 'Fees & protection', 'href' => '/fees-protection'],
                ['label' => 'How it works', 'href' => '/how-it-works'],
            ],
            AssistantIntent::Payments => [
                ['label' => 'Fees & protection', 'href' => '/fees-protection'],
                ['label' => 'My orders', 'href' => '/buyer/orders'],
            ],
            AssistantIntent::Shipping => [
                ['label' => 'Shipping & returns', 'href' => '/shipping-returns'],
                ['label' => 'Contact support', 'href' => '/contact'],
            ],
            AssistantIntent::Disputes => [
                ['label' => 'Dispute policy', 'href' => '/dispute-policy'],
                ['label' => 'My orders', 'href' => '/buyer/orders'],
            ],
            AssistantIntent::Selling => [
                ['label' => 'Start selling', 'href' => '/seller/onboarding'],
                ['label' => 'Selling guide', 'href' => '/selling-guide'],
            ],
            AssistantIntent::Account => [
                ['label' => 'Account security', 'href' => '/account/security'],
                ['label' => 'Help centre', 'href' => '/help'],
            ],
            AssistantIntent::Shop => [
                ['label' => 'Visit the shop', 'href' => '/shop'],
                ['label' => 'Cart', 'href' => '/cart'],
            ],
            AssistantIntent::Api, AssistantIntent::Project => [
                ['label' => 'About AliAuction', 'href' => '/about'],
                ['label' => 'How it works', 'href' => '/how-it-works'],
            ],
            AssistantIntent::Bidding, AssistantIntent::AuctionRules => [
                ['label' => 'How it works', 'href' => '/how-it-works'],
                ['label' => 'Browse auctions', 'href' => '/search'],
            ],
            AssistantIntent::Support, AssistantIntent::Safety => [
                ['label' => 'Help centre', 'href' => '/help'],
                ['label' => 'Contact support', 'href' => '/contact'],
            ],
            default => [
                ['label' => 'Browse auctions', 'href' => '/search'],
                ['label' => 'How it works', 'href' => '/how-it-works'],
            ],
        };

        return array_slice($this->uniqueActions($actions), 0, 3);
    }

    /**
     * @param  array<int, array<string, mixed>>  $auctions
     * @return array<int, array{label: string, href: string}>
     */
    private function auctionActions(array $auctions): array
    {
        $actions = array_map(
            fn (array $auction): array => [
                'label' => Str::limit((string) $auction['title'], 30),
                'href' => (string) $auction['url'],
            ],
            array_slice($auctions, 0, 2),
        );

        $actions[] = ['label' => 'Browse all auctions', 'href' => '/search'];

        return $actions;
    }

    /**
     * @param  array<int, array{label: string, href: string}>  $actions
     * @return array<int, array{label: string, href: string}>
     */
    private function uniqueActions(array $actions): array
    {
        $seen = [];
        $unique = [];

        foreach ($actions as $action) {
            if (isset($seen[$action['href']])) {
                continue;
            }

            $seen[$action['href']] = true;
            $unique[] = $action;
        }

        return $unique;
    }

    /**
     * @return array<int, array{label: string, href: string}>
     */
    private function sources(AssistantIntent $intent): array
    {
        return match ($intent) {
            AssistantIntent::Fees, AssistantIntent::Payments => [
                ['label' => 'Fees & protection', 'href' => '/fees-protection'],
                ['label' => 'How it works', 'href' => '/how-it-works'],
            ],
            AssistantIntent::AuctionRules, AssistantIntent::Bidding => [
                ['label' => 'How it works', 'href' => '/how-it-works'],
            ],
            AssistantIntent::Shipping => [
                ['label' => 'Shipping & returns', 'href' => '/shipping-returns'],
            ],
            AssistantIntent::Disputes => [
                ['label' => 'Dispute policy', 'href' => '/dispute-policy'],
            ],
            AssistantIntent::Selling => [
                ['label' => 'Selling guide', 'href' => '/selling-guide'],
            ],
            AssistantIntent::Project, AssistantIntent::Api => [
                ['label' => 'About AliAuction', 'href' => '/about'],
            ],
            default => [],
        };
    }

    private function sanitize(string $reply): string
    {
        $reply = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/u', '', $reply) ?? $reply;
        $reply = trim($reply);

        if ($reply === '') {
            return 'I can help with live auctions, bidding, fees, orders, shipping, disputes, selling and this project. What would you like to know?';
        }

        return mb_substr($reply, 0, 4000);
    }
}
