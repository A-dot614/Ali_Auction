<?php

namespace App\Jobs;

use App\Exceptions\DomainException;
use App\Models\Auction;
use App\Services\AuctionService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class CloseAuction implements ShouldBeUnique, ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 5;

    public array $backoff = [5, 15, 30, 60];

    public int $uniqueFor = 3600;

    public function __construct(public readonly int $auctionId) {}

    public function uniqueId(): string
    {
        return (string) $this->auctionId;
    }

    public function handle(AuctionService $auctions): void
    {
        try {
            $auctions->closeAuction($this->auctionId);
        } catch (DomainException $exception) {
            if ($exception->errorCode === 'AUCTION_NOT_ENDED') {
                CloseAuction::dispatch($this->auctionId)
                    ->delay(now()->diffInSeconds(Auction::findOrFail($this->auctionId)->ends_at))
                    ->afterCommit();

                return;
            }

            throw $exception;
        }
    }

    public function failed(?\Throwable $exception): void
    {
        Log::error('Auction close job failed', [
            'auction_id' => $this->auctionId,
            'error' => $exception?->getMessage(),
        ]);
    }
}
