import 'dart:async';

import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'core/api/api_client.dart';
import 'core/api/endpoints.dart';
import 'core/models/models.dart';
import 'core/storage/token_store.dart';
import 'core/theme/app_theme.dart';
import 'features/account/dashboard_screen.dart';
import 'features/account/mfa_settings_screen.dart';
import 'features/account/edit_profile_screen.dart';
import 'features/account/notification_preferences_screen.dart';
import 'features/account/notifications_screen.dart';
import 'features/account/profile_screen.dart';
import 'features/account/recently_viewed_screen.dart';
import 'features/account/watchlist_screen.dart';
import 'features/auth/auth_provider.dart';
import 'features/auth/forgot_password_screen.dart';
import 'features/auth/login_screen.dart';
import 'features/auth/mfa_challenge_screen.dart';
import 'features/auth/register_screen.dart';
import 'features/auth/reset_password_screen.dart';
import 'features/auth/verification_screen.dart';
import 'features/marketplace/auction_detail_screen.dart';
import 'features/marketplace/home_screen.dart';
import 'features/marketplace/my_bids_screen.dart';
import 'features/orders/dispute_create_screen.dart';
import 'features/orders/dispute_detail_screen.dart';
import 'features/orders/order_detail_screen.dart';
import 'features/orders/orders_screen.dart';
import 'features/orders/shipment_tracking_screen.dart';
import 'features/seller/seller_auctions_screen.dart';
import 'features/seller/seller_dashboard_screen.dart';
import 'features/seller/seller_listings_screen.dart';
import 'features/seller/seller_orders_screen.dart';
import 'features/seller/seller_payouts_screen.dart';
import 'features/seller/seller_profile_screen.dart';
import 'features/seller/seller_shipment_screen.dart';

/// Named routes that require a seller-capable role. This is defence in depth
/// only: the server remains the authority for seller authorization.
const Set<String> sellerRouteNames = <String>{
  '/seller/profile',
  '/seller/dashboard',
  '/seller/listings',
  '/seller/orders',
  '/seller/shipment',
  '/seller/auctions',
  '/seller/payouts',
};

bool isSellerRoute(String? routeName) =>
    routeName != null && sellerRouteNames.contains(routeName);

Map<String, dynamic> routeArguments(Object? arguments) =>
    arguments is Map ? Map<String, dynamic>.from(arguments) : <String, dynamic>{};

String routeArgument(Map<String, dynamic> arguments, String key) =>
    arguments[key]?.toString() ?? '';

/// Blocks seller screens for buyers and unauthenticated users.
class SellerGuard extends StatelessWidget {
  const SellerGuard({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    if (auth.user?.canAccessSellerArea ?? false) return child;

    return Scaffold(
      appBar: AppBar(title: const Text('Seller area')),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.lock_outline, size: 40),
              const SizedBox(height: 12),
              const Text(
                'Seller access required',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 8),
              const Text(
                'Your account does not have seller access. '
                'Contact support if this is unexpected.',
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 16),
              FilledButton(
                onPressed: () => Navigator.of(context).pushReplacementNamed('/home'),
                child: const Text('Back to home'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class AliAuctionApp extends StatefulWidget {
  const AliAuctionApp({
    super.key,
    required this.apiBaseUrl,
    required this.tokenStore,
    this.endpoints,
    this.authProvider,
  });

  final String apiBaseUrl;
  final TokenStore tokenStore;

  /// Optional injection points for focused widget tests.
  final Endpoints? endpoints;
  final AuthProvider? authProvider;

  @override
  State<AliAuctionApp> createState() => _AliAuctionAppState();
}

class _AliAuctionAppState extends State<AliAuctionApp> {
  late final Endpoints _endpoints;
  late final AuthProvider _auth;

  @override
  void initState() {
    super.initState();
    if (widget.authProvider != null) {
      _auth = widget.authProvider!;
      _endpoints = _auth.endpoints;
    } else {
      if (widget.endpoints != null) {
        _endpoints = widget.endpoints!;
      } else {
        final api = ApiClient(
          baseUrl: widget.apiBaseUrl,
          tokenStore: widget.tokenStore,
          onUnauthorized: () => _auth.handleUnauthorized(),
        );
        _endpoints = Endpoints(api);
      }
      _auth = AuthProvider(endpoints: _endpoints, tokenStore: widget.tokenStore);
    }
    // Fire-and-forget with a catch so a cold start never produces an
    // unhandled async error.
    unawaited(_auth.bootstrap().catchError((Object error, StackTrace stack) {
      debugPrint('Auth bootstrap failed: $error');
    }));
  }

  Route<dynamic> _sellerRoute(
    RouteSettings settings,
    Widget Function(BuildContext context) builder,
  ) =>
      MaterialPageRoute(
        builder: (context) => SellerGuard(child: builder(context)),
        settings: settings,
      );

  Route<dynamic>? _onGenerateRoute(RouteSettings settings) {
    switch (settings.name) {
      case '/home':
        return MaterialPageRoute(
          builder: (_) => HomeScreen(endpoints: _endpoints),
          settings: settings,
        );
      case '/login':
        return MaterialPageRoute(builder: (_) => const LoginScreen(), settings: settings);
      case '/register':
        return MaterialPageRoute(builder: (_) => const RegisterScreen(), settings: settings);
      case '/forgot-password':
        return MaterialPageRoute(
          builder: (_) => ForgotPasswordScreen(endpoints: _endpoints),
          settings: settings,
        );
      case '/reset-password':
        final arguments = settings.arguments;
        final token = arguments is Map ? arguments['token'] as String? ?? '' : arguments as String? ?? '';
        final email = arguments is Map ? arguments['email'] as String? ?? '' : '';
        return MaterialPageRoute(
          builder: (_) => ResetPasswordScreen(
            endpoints: _endpoints,
            token: token,
            email: email,
          ),
          settings: settings,
        );
      case '/verify-email':
        final args = routeArguments(settings.arguments);
        return MaterialPageRoute(
          builder: (_) => VerificationScreen(
            endpoints: _endpoints,
            email: routeArgument(args, 'email'),
            id: routeArgument(args, 'id'),
            hash: routeArgument(args, 'hash'),
            token: routeArgument(args, 'token'),
            expires: routeArgument(args, 'expires'),
            signature: routeArgument(args, 'signature'),
          ),
          settings: settings,
        );
      case '/mfa/challenge':
        return MaterialPageRoute(
          builder: (context) => MfaChallengeScreen(auth: context.read<AuthProvider>()),
          settings: settings,
        );
      case '/mfa/settings':
        return MaterialPageRoute(
          builder: (_) => MfaSettingsScreen(endpoints: _endpoints),
          settings: settings,
        );
      case '/dashboard':
        return MaterialPageRoute(
          builder: (_) => DashboardScreen(endpoints: _endpoints),
          settings: settings,
        );
      case '/watchlist':
        return MaterialPageRoute(
          builder: (_) => WatchlistScreen(endpoints: _endpoints),
          settings: settings,
        );
      case '/recently-viewed':
        return MaterialPageRoute(
          builder: (_) => RecentlyViewedScreen(endpoints: _endpoints),
          settings: settings,
        );
      case '/notifications':
        return MaterialPageRoute(
          builder: (_) => NotificationsScreen(endpoints: _endpoints),
          settings: settings,
        );
      case '/notifications/preferences':
        return MaterialPageRoute(
          builder: (_) => NotificationPreferencesScreen(endpoints: _endpoints),
          settings: settings,
        );
      case '/orders':
        return MaterialPageRoute(
          builder: (_) => OrdersScreen(endpoints: _endpoints),
          settings: settings,
        );
      case '/order':
        final orderId = settings.arguments;
        if (orderId is int) {
          return MaterialPageRoute(
            builder: (_) => OrderDetailScreen(orderId: orderId, endpoints: _endpoints),
            settings: settings,
          );
        }
        return null;
      case '/shipments':
        if (settings.arguments is int) {
          return MaterialPageRoute(
            builder: (_) => ShipmentTrackingScreen(
              orderId: settings.arguments as int,
              endpoints: _endpoints,
            ),
            settings: settings,
          );
        }
        return null;
      case '/disputes/new':
        if (settings.arguments is int) {
          return MaterialPageRoute(
            builder: (_) => DisputeCreateScreen(
              orderId: settings.arguments as int,
              endpoints: _endpoints,
            ),
            settings: settings,
          );
        }
        return null;
      case '/dispute':
        final arguments = settings.arguments;
        if (arguments is Dispute) {
          return MaterialPageRoute(
            builder: (_) => DisputeDetailScreen(
              dispute: arguments,
              endpoints: _endpoints,
            ),
            settings: settings,
          );
        }
        if (arguments is int) {
          return MaterialPageRoute(
            builder: (_) => DisputeDetailScreen(
              disputeId: arguments,
              endpoints: _endpoints,
            ),
            settings: settings,
          );
        }
        return null;
      case '/my-bids':
        return MaterialPageRoute(
          builder: (_) => MyBidsScreen(endpoints: _endpoints),
          settings: settings,
        );
      case '/profile':
        return MaterialPageRoute(builder: (_) => const ProfileScreen(), settings: settings);
      case '/profile/edit':
        return MaterialPageRoute(builder: (_) => const EditProfileScreen(), settings: settings);
      case '/auction':
        final arguments = settings.arguments;
        if (arguments is Auction) {
          return MaterialPageRoute(
            builder: (_) => AuctionDetailScreen(
              auction: arguments,
              endpoints: _endpoints,
            ),
            settings: settings,
          );
        }
        if (arguments is int) {
          return MaterialPageRoute(
            builder: (_) => AuctionDetailScreen(
              auctionId: arguments,
              endpoints: _endpoints,
            ),
            settings: settings,
          );
        }
        return null;
      case '/seller/profile':
        return _sellerRoute(
          settings,
          (_) => SellerProfileScreen(endpoints: _endpoints),
        );
      case '/seller/dashboard':
        return _sellerRoute(
          settings,
          (_) => SellerDashboardScreen(endpoints: _endpoints),
        );
      case '/seller/listings':
        return _sellerRoute(
          settings,
          (_) => SellerListingsScreen(endpoints: _endpoints),
        );
      case '/seller/orders':
        return _sellerRoute(
          settings,
          (_) => SellerOrdersScreen(endpoints: _endpoints),
        );
      case '/seller/shipment':
        final arguments = settings.arguments;
        if (arguments is Map<String, dynamic> && arguments['orderId'] is int) {
          final shipmentId = arguments['shipmentId'];
          return _sellerRoute(
            settings,
            (_) => SellerShipmentScreen(
              endpoints: _endpoints,
              orderId: arguments['orderId'] as int,
              shipmentId: shipmentId is int ? shipmentId : null,
            ),
          );
        }
        return null;
      case '/seller/auctions':
        return _sellerRoute(
          settings,
          (_) => SellerAuctionsScreen(endpoints: _endpoints),
        );
      case '/seller/payouts':
        return _sellerRoute(
          settings,
          (_) => SellerPayoutsScreen(endpoints: _endpoints),
        );
      default:
        return null;
    }
  }

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider.value(
      value: _auth,
      child: MaterialApp(
        title: 'AliAuction.ca',
        theme: AppTheme.light(),
        onGenerateRoute: _onGenerateRoute,
        home: const AuthGate(),
      ),
    );
  }
}

class AuthGate extends StatefulWidget {
  const AuthGate({super.key});

  @override
  State<AuthGate> createState() => _AuthGateState();
}

class _AuthGateState extends State<AuthGate> {
  bool _redirectScheduled = false;

  void _redirectToLogin(AuthProvider auth) {
    if (!auth.sessionExpired || _redirectScheduled) return;
    _redirectScheduled = true;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _redirectScheduled = false;
      if (!mounted || !auth.sessionExpired) return;
      // Clear the whole stack so a stale protected screen cannot be reached
      // with the Back button after a 401.
      Navigator.of(context).pushNamedAndRemoveUntil('/login', (_) => false);
      auth.clearSessionExpired();
    });
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    _redirectToLogin(auth);

    if (auth.isLoading) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }

    if (!auth.isAuthenticated) {
      return const LoginScreen();
    }

    return HomeScreen(endpoints: auth.endpoints);
  }
}
