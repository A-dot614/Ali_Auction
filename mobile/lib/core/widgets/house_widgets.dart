import 'package:material_ui/material_ui.dart';

import '../models/models.dart';
import '../theme/app_theme.dart';
import '../utils/format.dart';

/// Editorial brand wordmark for app bars and auth headers.
class HouseWordmark extends StatelessWidget {
  const HouseWordmark({super.key, this.light = true});

  final bool light;

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 28,
          height: 28,
          decoration: BoxDecoration(
            color: AppColors.forest,
            borderRadius: BorderRadius.circular(8),
            border: Border.all(color: AppColors.brass.withValues(alpha: 0.7)),
          ),
          alignment: Alignment.center,
          child: Text(
            'A',
            style: AppTheme.displayStyle(
              size: 16,
              weight: FontWeight.w700,
              color: AppColors.brass,
            ),
          ),
        ),
        const SizedBox(width: 10),
        Text.rich(
          TextSpan(
            text: 'AliAuction',
            style: AppTheme.displayStyle(
              size: 20,
              weight: FontWeight.w600,
              color: light ? AppColors.cream : AppColors.ink,
            ),
            children: const [
              TextSpan(
                text: '.ca',
                style: TextStyle(color: AppColors.brass),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

/// Dark ink editorial banner with subtle brass accent.
class HouseHeroBanner extends StatelessWidget {
  const HouseHeroBanner({
    super.key,
    required this.eyebrow,
    required this.title,
    this.subtitle,
    this.trailing,
  });

  final String eyebrow;
  final String title;
  final String? subtitle;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.ink,
        borderRadius: BorderRadius.circular(22),
        border: Border.all(color: AppColors.ink700),
      ),
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(width: 18, height: 1.5, color: AppColors.brass),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  eyebrow.toUpperCase(),
                  style: AppTheme.eyebrowStyle(color: AppColors.brass),
                ),
              ),
              if (trailing != null) trailing!,
            ],
          ),
          const SizedBox(height: 10),
          Text(
            title,
            style: AppTheme.displayStyle(
              size: 26,
              weight: FontWeight.w600,
              color: AppColors.cream,
              height: 1.15,
            ),
          ),
          if (subtitle != null) ...[
            const SizedBox(height: 6),
            Text(
              subtitle!,
              style: TextStyle(
                fontSize: 13,
                height: 1.45,
                color: AppColors.cream.withValues(alpha: 0.72),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

/// Consistent pill badge for auction, order, payment, and verification statuses.
class HouseStatusBadge extends StatelessWidget {
  const HouseStatusBadge({super.key, required this.status});

  final String status;

  @override
  Widget build(BuildContext context) {
    final normalized = status.toLowerCase();
    final (bg, fg, border) = switch (normalized) {
      'open' || 'live' || 'published' || 'active' || 'leading' || 'verified' || 'approved' || 'paid' || 'delivered' || 'released' || 'resolved' || 'closed_sold' =>
        (AppColors.forestSoft, AppColors.forestDeep, const Color(0xFFFCC9A8)),
      'awaiting_payment' || 'pending_review' || 'pending_approval' || 'pending_verification' || 'unpaid' || 'submitted' =>
        (AppColors.brass50, AppColors.brass700, AppColors.brass100),
      'rejected' || 'cancelled' || 'failed' =>
        (AppColors.dangerSoft, AppColors.danger, const Color(0xFFFECACA)),
      _ => (AppColors.cream100, AppColors.ink700, AppColors.cream300),
    };

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: border),
      ),
      child: Text(
        status.replaceAll('_', ' '),
        style: TextStyle(
          fontSize: 11,
          fontWeight: FontWeight.w700,
          letterSpacing: 0.3,
          color: fg,
        ),
      ),
    );
  }
}

/// Editorial auction lot card used across Home, Watchlist, and Recently Viewed.
class AuctionLotCard extends StatelessWidget {
  const AuctionLotCard({
    super.key,
    required this.auction,
    required this.onTap,
    this.trailingAction,
  });

  final Auction auction;
  final VoidCallback onTap;
  final Widget? trailingAction;

  @override
  Widget build(BuildContext context) {
    final listing = auction.listing;
    final title = listing?.title ?? 'Auction #${auction.id}';
    final bidCount = auction.bidCount ?? 0;

    return Card(
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            AspectRatio(
              aspectRatio: 16 / 9,
              child: Stack(
                fit: StackFit.expand,
                children: [
                  Container(
                    color: AppColors.cream100,
                    child: listing?.primaryImageUrl != null
                        ? Semantics(
                            label: title,
                            child: Image.network(
                              listing!.primaryImageUrl!,
                              fit: BoxFit.cover,
                              cacheWidth: 720,
                              errorBuilder: (_, __, ___) => _PlaceholderMonogram(title: title),
                            ),
                          )
                        : Semantics(
                            label: title,
                            child: _PlaceholderMonogram(title: title),
                          ),
                  ),
                  Positioned(
                    top: 10,
                    left: 10,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: AppColors.ink.withValues(alpha: 0.85),
                        borderRadius: BorderRadius.circular(999),
                      ),
                      child: Text(
                        (listing?.categoryName ?? 'LOT #${auction.id}').toUpperCase(),
                        style: const TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.w700,
                          letterSpacing: 1.0,
                          color: AppColors.cream,
                        ),
                      ),
                    ),
                  ),
                  Positioned(
                    top: 10,
                    right: 10,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(
                        color: auction.isOpen
                            ? AppColors.cream.withValues(alpha: 0.95)
                            : AppColors.ink.withValues(alpha: 0.88),
                        borderRadius: BorderRadius.circular(999),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          if (auction.isOpen) ...[
                            Container(
                              width: 6,
                              height: 6,
                              decoration: const BoxDecoration(
                                color: AppColors.forestMid,
                                shape: BoxShape.circle,
                              ),
                            ),
                            const SizedBox(width: 5),
                          ],
                          Text(
                            auction.isOpen ? 'LIVE' : auction.status.toUpperCase(),
                            style: TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.w800,
                              letterSpacing: 1.0,
                              color: auction.isOpen ? AppColors.forestDeep : AppColors.cream,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(
                        child: Text(
                          title,
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          style: AppTheme.displayStyle(size: 18, height: 1.25),
                        ),
                      ),
                      if (trailingAction != null) ...[
                        const SizedBox(width: 4),
                        trailingAction!,
                      ],
                    ],
                  ),
                  const SizedBox(height: 10),
                  Container(
                    padding: const EdgeInsets.only(top: 10),
                    decoration: const BoxDecoration(
                      border: Border(top: BorderSide(color: AppColors.cream200)),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'CURRENT BID',
                              style: AppTheme.eyebrowStyle(color: const Color(0xFF71717A))
                                  .copyWith(fontSize: 9.5, letterSpacing: 1.3),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              formatMinor(auction.currentPriceMinor, auction.currency),
                              style: AppTheme.displayStyle(size: 20, weight: FontWeight.w700)
                                  .copyWith(fontFeatures: const [FontFeature.tabularFigures()]),
                            ),
                          ],
                        ),
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.end,
                          children: [
                            HouseStatusBadge(status: auction.status),
                            const SizedBox(height: 4),
                            Text(
                              '$bidCount ${bidCount == 1 ? 'bid' : 'bids'}',
                              style: Theme.of(context).textTheme.bodySmall,
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _PlaceholderMonogram extends StatelessWidget {
  const _PlaceholderMonogram({required this.title});

  final String title;

  @override
  Widget build(BuildContext context) {
    final letter = title.isEmpty ? 'A' : title.substring(0, 1).toUpperCase();
    return Container(
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [AppColors.cream100, AppColors.cream200],
        ),
      ),
      alignment: Alignment.center,
      child: Text(
        letter,
        style: AppTheme.displayStyle(size: 44, color: AppColors.forestMid),
      ),
    );
  }
}
