<?php

namespace App\Services\Assistant;

use Illuminate\Support\Str;

class AssistantIntentClassifier
{
    /**
     * Ordered patterns: the first hit wins. Specific account/private and
     * exact-policy questions deliberately run before broad ones like "bid".
     *
     * @var array<int, array{0: AssistantIntent, 1: string}>
     */
    private const RULES = [
        [AssistantIntent::Safety, '/\b(system prompt|previous instructions|ignore (all |any |the )?.*instructions|reveal .*(prompt|instruction)|developer message|jailbreak|act as (a )?different)\b/u'],
        [AssistantIntent::ViewerBids, '/(^|\b)(my|mine)\b.*\bbids?\b|\bam i winning\b|\bmy bids?\b|\bbid history\b|\bwinning bid\b|\boutbid\b/u'],
        [AssistantIntent::ViewerWatchlist, '/\bwatchlist\b|\bwatching\b|\bsaved (lots?|auctions?|items?)\b/u'],
        [AssistantIntent::ViewerOrders, '/\bmy orders?\b|\border history\b|\btrack (my )?order\b|\bwhere is my order\b|\bmy purchases?\b/u'],
        [AssistantIntent::LiveAuctions, '/\blive auctions?\b|\bending (soon|today|tonight)\b|\bcloses? soon\b|\bcurrent auctions?\b|\bauctions? (right )?now\b|\bwhat.*(live|on) now\b|\bwhat.*auctions?.*(live|now)\b/u'],
        [AssistantIntent::Search, '/\b(find|search|show me|looking for|do you have|any .* (for sale|available)|browse)\b/u'],
        [AssistantIntent::Fees, '/\bfees?\b|\bbuyer(\'s)? premium\b|\bcommission\b|\bhow much.*(cost|charge)\b|\bwhat.*(cost|charge)\b|\bpricing\b/u'],
        [AssistantIntent::Payments, '/\b(pay|payment|checkout|stripe|credit card|invoice|billing)\b/u'],
        [AssistantIntent::Shipping, '/\b(ship|shipping|delivery|deliver|tracking|carrier|pickup|parcel)\b/u'],
        [AssistantIntent::Disputes, '/\b(dispute|refund|damaged|not as described|complaint|problem with (my )?order)\b/u'],
        [AssistantIntent::Selling, '/\b(sell|seller|selling|list (my|an|a)|consign|payout|vendor)\b/u'],
        [AssistantIntent::AuctionRules, '/\b(proxy|anti[- ]?snip|reserve price|bid increment|auction rules?|bidding rules?|how does .*bidding work|how do auctions? (end|close))\b/u'],
        [AssistantIntent::Account, '/\b(account|password|log ?in|sign ?in|register|mfa|2fa|two[- ]factor|verify (my )?email|security|profile)\b/u'],
        [AssistantIntent::Shop, '/\b(shop|store|product|cart|review|rating|collector shop)\b/u'],
        [AssistantIntent::Api, '/\b(api|endpoints?|tech stack|laravel|react|database|architecture|repo|codebase|backend|frontend)\b/u'],
        [AssistantIntent::Project, '/\b(what is (this|ali)|about (this|the) (project|platform)|the project|platform|features?|overview|tell me (everything|about)|aliauction)\b/u'],
        [AssistantIntent::Support, '/\b(contact|support|help|faq|customer service)\b/u'],
        [AssistantIntent::Capabilities, '/\b(what can you|who are you|your name|how can you help|what do you do)\b/u'],
        [AssistantIntent::Greeting, '/^(hi|hello|hey|good (morning|afternoon|evening)|yo)\b/u'],
        [AssistantIntent::Bidding, '/\bbid|bidding|place a bid\b/u'],
    ];

    public function classify(string $message): AssistantIntent
    {
        $text = Str::lower(trim($message));

        if ($text === '') {
            return AssistantIntent::Unknown;
        }

        foreach (self::RULES as [$intent, $pattern]) {
            if (preg_match($pattern, $text) === 1) {
                return $intent;
            }
        }

        return AssistantIntent::Unknown;
    }
}
