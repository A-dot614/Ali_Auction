<?php

use App\Http\Controllers\Api\V1\AdminController;
use App\Http\Controllers\Api\V1\AdminManagementController;
use App\Http\Controllers\Api\V1\AdminVerificationController;
use App\Http\Controllers\Api\V1\AssistantController;
use App\Http\Controllers\Api\V1\AuctionController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\BidController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\ConversationController;
use App\Http\Controllers\Api\V1\DisputeController;
use App\Http\Controllers\Api\V1\ListingController;
use App\Http\Controllers\Api\V1\MeController;
use App\Http\Controllers\Api\V1\MfaController;
use App\Http\Controllers\Api\V1\NotificationController;
use App\Http\Controllers\Api\V1\OfferController;
use App\Http\Controllers\Api\V1\OrderController;
use App\Http\Controllers\Api\V1\PaymentController;
use App\Http\Controllers\Api\V1\PaymentMethodController;
use App\Http\Controllers\Api\V1\SavedSearchController;
use App\Http\Controllers\Api\V1\SellerController;
use App\Http\Controllers\Api\V1\SellerProfileController;
use App\Http\Controllers\Api\V1\SellerFeedbackController;
use App\Http\Controllers\Api\V1\SellerVerificationController;
use App\Http\Controllers\Api\V1\ShipmentController;
use App\Http\Controllers\Api\V1\ShopController;
use App\Http\Controllers\Api\V1\WatchlistController;
use App\Http\Controllers\Api\V1\WebhookController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function (): void {
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:6,1');
    Route::get('/demo-accounts', [AuthController::class, 'demoAccounts'])->middleware('throttle:30,1');
    Route::post('/login', [AuthController::class, 'login'])->middleware(['throttle:6,1', 'throttle:login']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:5,1');
    Route::post('/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:5,1');
    Route::get('/verify-email/{id}/{hash}', [AuthController::class, 'verifyEmail'])
        ->middleware('signed')->name('api.v1.auth.verify-email');
    Route::post('/mfa/verify', [MfaController::class, 'verify'])->middleware('throttle:mfa');

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::post('/verify-email/resend', [AuthController::class, 'resendVerification'])->middleware('throttle:3,1');
        Route::post('/change-password', [AuthController::class, 'changePassword']);
        Route::get('/tokens', [AuthController::class, 'tokens']);
        Route::post('/tokens/revoke-all', [AuthController::class, 'revokeAllTokens']);

        Route::get('/mfa', [MfaController::class, 'show'])->middleware('throttle:mfa');
        Route::post('/mfa/enroll', [MfaController::class, 'enroll'])->middleware('throttle:mfa');
        Route::post('/mfa/confirm', [MfaController::class, 'confirm'])->middleware('throttle:mfa');
        Route::post('/mfa/disable', [MfaController::class, 'disable'])->middleware('throttle:mfa');
        Route::post('/mfa/recovery-codes', [MfaController::class, 'recoveryCodes'])->middleware('throttle:mfa');
    });
});

Route::middleware(['auth:sanctum', 'active'])->group(function (): void {
    Route::get('/me', [MeController::class, 'show']);
    Route::patch('/me', [MeController::class, 'update']);
    Route::get('/me/bids', [BidController::class, 'mine']);
    Route::get('/me/watchlist', [MeController::class, 'watchlist']);
    Route::post('/me/recently-viewed/{auction}', [MeController::class, 'storeRecentlyViewed']);
    Route::get('/me/recently-viewed', [MeController::class, 'recentlyViewed']);
    Route::delete('/me/recently-viewed', [MeController::class, 'destroyRecentlyViewed']);
    Route::get('/me/dashboard', [MeController::class, 'dashboard']);

    Route::get('/seller/dashboard', [SellerController::class, 'dashboard']);
    Route::get('/seller/analytics', [SellerController::class, 'analytics']);
    Route::get('/seller/listings', [SellerController::class, 'listings']);
    Route::get('/seller/orders', [SellerController::class, 'orders']);
    Route::get('/seller/auctions', [SellerController::class, 'auctions']);
    Route::get('/seller/payouts', [SellerController::class, 'payouts']);
    Route::get('/seller/profile', [SellerProfileController::class, 'show']);
    Route::post('/seller/profile', [SellerProfileController::class, 'store']);
    Route::patch('/seller/profile', [SellerProfileController::class, 'update']);
    Route::get('/seller/payout-account', [SellerProfileController::class, 'payoutAccount']);
    Route::post('/seller/payout-account/onboarding', [SellerProfileController::class, 'startPayoutOnboarding'])->middleware('throttle:5,1');
    Route::get('/seller/verification/documents', [SellerVerificationController::class, 'index']);
    Route::post('/seller/verification/documents', [SellerVerificationController::class, 'store'])->middleware('throttle:10,1');
    Route::delete('/seller/verification/documents/{document}', [SellerVerificationController::class, 'destroy']);

    Route::post('/listings', [ListingController::class, 'store'])->middleware('throttle:20,1');
    Route::patch('/listings/{listing}', [ListingController::class, 'update'])->middleware('throttle:30,1');
    Route::post('/listings/{listing}/submit-for-review', [ListingController::class, 'submitForReview']);
    Route::post('/listings/{listing}/media', [ListingController::class, 'storeMedia'])->middleware('throttle:20,1');

    Route::post('/auctions/{auction}/bids', [BidController::class, 'store'])->middleware('throttle:bidding');
    Route::post('/auctions/{auction}/buy-now', [AuctionController::class, 'buyNow'])->middleware('throttle:checkout');
    Route::get('/offers', [OfferController::class, 'index']);
    Route::post('/auctions/{auction}/offers', [OfferController::class, 'store'])->middleware('throttle:10,1');
    Route::post('/offers/{offer}/respond', [OfferController::class, 'respond']);
    Route::post('/offers/{offer}/accept-counter', [OfferController::class, 'acceptCounter']);
    Route::post('/offers/{offer}/withdraw', [OfferController::class, 'withdraw']);

    Route::get('/conversations', [ConversationController::class, 'index']);
    Route::post('/conversations', [ConversationController::class, 'store'])->middleware('throttle:20,1');
    Route::get('/conversations/{conversation}', [ConversationController::class, 'show']);
    Route::post('/conversations/{conversation}/messages', [ConversationController::class, 'reply'])->middleware('throttle:30,1');

    Route::get('/saved-searches', [SavedSearchController::class, 'index']);
    Route::post('/saved-searches', [SavedSearchController::class, 'store'])->middleware('throttle:20,1');
    Route::delete('/saved-searches/{savedSearch}', [SavedSearchController::class, 'destroy']);

    Route::get('/payment-methods', [PaymentMethodController::class, 'index']);
    Route::post('/payment-methods', [PaymentMethodController::class, 'store'])->middleware('throttle:10,1');
    Route::patch('/payment-methods/{paymentMethod}', [PaymentMethodController::class, 'update']);
    Route::delete('/payment-methods/{paymentMethod}', [PaymentMethodController::class, 'destroy']);
    Route::post('/payment-methods/{paymentMethod}/default', [PaymentMethodController::class, 'setDefault']);

    Route::post('/orders/{order}/feedback', [SellerFeedbackController::class, 'store'])->middleware('throttle:10,1');
    Route::put('/auctions/{auction}/proxy-bid', [BidController::class, 'proxyBid'])->middleware('throttle:bidding');
    Route::post('/auctions/{auction}/watchlist', [WatchlistController::class, 'store']);
    Route::delete('/auctions/{auction}/watchlist', [WatchlistController::class, 'destroy']);

    Route::get('/orders', [OrderController::class, 'index']);
    Route::get('/orders/{order}', [OrderController::class, 'show']);
    Route::post('/orders/{order}/checkout', [PaymentController::class, 'init'])->middleware('throttle:checkout');
    Route::post('/payments/{payment}/refund', [PaymentController::class, 'refund'])
        ->middleware(['role:admin,super_admin,finance', 'throttle:10,1']);
    Route::get('/orders/{order}/shipments', [OrderController::class, 'shipments']);
    Route::post('/orders/{order}/shipments', [ShipmentController::class, 'store']);
    Route::patch('/shipments/{shipment}', [ShipmentController::class, 'update']);
    Route::post('/orders/{order}/disputes', [DisputeController::class, 'store'])->middleware('throttle:10,1');
    Route::get('/disputes/{dispute}', [DisputeController::class, 'show']);
    Route::post('/disputes/{dispute}/messages', [DisputeController::class, 'storeMessage']);

    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::get('/notifications/preferences', [NotificationController::class, 'preferences']);
    Route::put('/notifications/preferences', [NotificationController::class, 'updatePreferences']);
    Route::patch('/notifications/read-all', [NotificationController::class, 'readAll']);
    Route::patch('/notifications/{notification}/read', [NotificationController::class, 'markRead']);

    Route::get('/admin/overview', [AdminController::class, 'overview'])->middleware('role:admin,super_admin');
    Route::get('/admin/auctions', [AdminController::class, 'auctions'])->middleware('role:admin,super_admin,moderator');
    Route::get('/admin/users', [AdminController::class, 'users'])->middleware('role:admin,super_admin');
    Route::get('/admin/users/{user}', [AdminController::class, 'showUser'])->middleware('role:admin,super_admin');
    Route::get('/admin/seller-verifications', [AdminController::class, 'sellerVerifications'])
        ->middleware('role:admin,super_admin,moderator,support');
    Route::get('/admin/seller-verifications/{seller}/documents', [AdminVerificationController::class, 'documents'])
        ->middleware('role:admin,super_admin');
    Route::get('/admin/verification-documents/{document}/download', [AdminVerificationController::class, 'download'])
        ->middleware('role:admin,super_admin');
    Route::post('/admin/seller-verifications/{seller}/review', [AdminVerificationController::class, 'review'])
        ->middleware('role:admin,super_admin');
    Route::post('/admin/webhooks/{webhookEvent}/retry', [AdminController::class, 'retryWebhook'])
        ->middleware('role:admin,super_admin,finance');
    Route::get('/admin/failed-jobs', [AdminController::class, 'failedJobs'])->middleware('role:admin,super_admin');
    Route::get('/admin/payments', [AdminController::class, 'payments'])->middleware('role:admin,super_admin,finance');
    Route::get('/admin/listings', [AdminController::class, 'listings'])->middleware('role:admin,super_admin,moderator');
    Route::post('/admin/listings/{listing}/moderate', [AdminController::class, 'moderate'])->middleware('role:admin,super_admin,moderator');
    Route::get('/admin/orders', [AdminController::class, 'orders'])->middleware('role:admin,super_admin,finance');
    Route::get('/admin/audit-logs', [AdminController::class, 'auditLogs'])->middleware('role:admin,super_admin');
    Route::get('/admin/disputes', [AdminController::class, 'disputes'])->middleware('role:admin,super_admin,support,moderator');
    Route::post('/admin/disputes/{dispute}/resolution', [AdminController::class, 'resolveDispute'])->middleware('role:admin,super_admin,support,moderator');
    Route::patch('/admin/users/{user}/status', [AdminController::class, 'updateUserStatus'])->middleware('role:admin,super_admin');
    Route::post('/admin/users', [AdminManagementController::class, 'storeUser'])->middleware('role:admin,super_admin');
    Route::patch('/admin/users/{user}', [AdminManagementController::class, 'updateUser'])->middleware('role:admin,super_admin');
    Route::post('/admin/users/{user}/reset-password', [AdminManagementController::class, 'resetUserPassword'])->middleware('role:admin,super_admin');
    Route::get('/admin/roles', [AdminManagementController::class, 'roles'])->middleware('role:admin,super_admin');
    Route::patch('/admin/listings/{listing}', [AdminManagementController::class, 'updateListing'])->middleware('role:admin,super_admin');
    Route::delete('/admin/listings/{listing}', [AdminManagementController::class, 'destroyListing'])->middleware('role:admin,super_admin');
    Route::get('/admin/categories', [AdminManagementController::class, 'categories'])->middleware('role:admin,super_admin');
    Route::post('/admin/categories', [AdminManagementController::class, 'storeCategory'])->middleware('role:admin,super_admin');
    Route::patch('/admin/categories/{category}', [AdminManagementController::class, 'updateCategory'])->middleware('role:admin,super_admin');
    Route::delete('/admin/categories/{category}', [AdminManagementController::class, 'destroyCategory'])->middleware('role:admin,super_admin');
    Route::patch('/admin/orders/{order}', [AdminManagementController::class, 'updateOrder'])->middleware('role:admin,super_admin');
    Route::get('/admin/settings', [AdminManagementController::class, 'settings'])->middleware('role:admin,super_admin');
    Route::put('/admin/settings', [AdminManagementController::class, 'updateSettings'])->middleware('role:admin,super_admin');
    Route::get('/admin/coupons', [AdminManagementController::class, 'coupons'])->middleware('role:admin,super_admin');
    Route::post('/admin/coupons', [AdminManagementController::class, 'storeCoupon'])->middleware('role:admin,super_admin');
    Route::patch('/admin/coupons/{coupon}', [AdminManagementController::class, 'updateCoupon'])->middleware('role:admin,super_admin');
    Route::delete('/admin/coupons/{coupon}', [AdminManagementController::class, 'destroyCoupon'])->middleware('role:admin,super_admin');
});

Route::get('/shop/products', [ShopController::class, 'index'])->middleware('throttle:60,1');
Route::get('/shop/products/{product:slug}', [ShopController::class, 'show'])->middleware('throttle:60,1');

Route::get('/shop/products/{product:slug}/reviews', [ShopController::class, 'reviews'])->middleware('throttle:60,1');

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/shop/orders', [ShopController::class, 'orders']);
    Route::post('/shop/checkout', [ShopController::class, 'checkout'])->middleware('throttle:20,1');
    Route::post('/shop/products/{product:slug}/reviews', [ShopController::class, 'storeReview'])->middleware('throttle:20,1');
    Route::post('/shop/products/{product:slug}/purchase', [ShopController::class, 'purchase'])
        ->middleware('throttle:20,1');
});

Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/listings', [ListingController::class, 'index']);
Route::get('/listings/{listing:slug}', [ListingController::class, 'show']);
Route::get('/auctions', [AuctionController::class, 'index']);
Route::get('/auctions/{auction}', [AuctionController::class, 'show']);
Route::get('/auctions/{auction}/bids', [BidController::class, 'index']);
Route::get('/sellers/{seller:store_slug}', [SellerProfileController::class, 'publicShow']);
Route::get('/sellers/{seller:store_slug}/feedback', [SellerFeedbackController::class, 'index']);

Route::post('/assistant/chat', [AssistantController::class, 'chat'])->middleware('throttle:assistant');

Route::post('/webhooks/payments/{provider}', [WebhookController::class, 'handle'])
    ->where('provider', '[a-zA-Z0-9_-]+')
    ->middleware('throttle:webhooks');
