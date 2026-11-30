import 'package:flutter_test/flutter_test.dart';

import 'package:aliauction_mobile/core/models/models.dart';

void main() {
  test('BuyerDashboard reads the API v1 dashboard keys', () {
    final dashboard = BuyerDashboard.fromJson({
      'active_bids': 3,
      'leading_bids': 1,
      'won_auctions': 2,
      'orders_total': 4,
      'orders_awaiting_payment': 1,
      'unread_notifications': 5,
      'watchlist_count': 6,
    });

    expect(dashboard.orders, 4);
    expect(dashboard.awaitingPayment, 1);
    expect(dashboard.watchlistCount, 6);
  });

  test('SellerDashboard reads the API v1 seller keys', () {
    final dashboard = SellerDashboard.fromJson({
      'listings_total': 7,
      'listings_published': 4,
      'listings_pending_review': 1,
      'auctions_active': 2,
      'auctions_ended': 3,
      'auctions_sold': 2,
      'bids_received': 18,
      'unique_bidders': 9,
      'orders_total': 2,
      'gmv_minor': 45000,
      'pending_payout_minor': 12000,
    });

    expect(dashboard.listings, 7);
    expect(dashboard.orders, 2);
    expect(dashboard.gmvMinor, 45000);
    expect(dashboard.pendingPayoutMinor, 12000);
  });

  test('SellerAnalytics reads real sales and listing series', () {
    final analytics = SellerAnalytics.fromJson({
      'listings_total': 1,
      'sell_through_rate': 0.5,
      'sales_by_month': [
        {'month': '2026-11', 'orders': 2, 'gmv_minor': 12500},
      ],
      'top_listings': [
        {
          'listing_id': 42,
          'title': 'Camera',
          'bid_count': 9,
          'hammer_price_minor': 12000,
        },
      ],
    });

    expect(analytics.sellThroughRate, 0.5);
    expect(analytics.salesByMonth.single.totalMinor, 12500);
    expect(analytics.topListings.single.bidCount, 9);
    expect(analytics.topListings.single.hammerPriceMinor, 12000);
  });
}
