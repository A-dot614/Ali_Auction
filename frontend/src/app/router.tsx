import { lazy } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { DashboardShell } from '../components/dashboard/DashboardShell';
import { ProtectedRoute } from './ProtectedRoute';
import { RouteErrorBoundary } from './ErrorBoundary';

const HomePage = lazy(() =>
  import('../features/catalogue/HomePage').then((module) => ({ default: module.HomePage })),
);
const SearchPage = lazy(() =>
  import('../features/catalogue/SearchPage').then((module) => ({ default: module.SearchPage })),
);
const ListingDetailPage = lazy(() =>
  import('../features/catalogue/ListingDetailPage').then((module) => ({
    default: module.ListingDetailPage,
  })),
);
const SellerProfilePage = lazy(() =>
  import('../features/catalogue/SellerProfilePage').then((module) => ({
    default: module.SellerProfilePage,
  })),
);
const ContentPage = lazy(() =>
  import('../features/content/ContentPage').then((module) => ({ default: module.ContentPage })),
);
const ShopPage = lazy(() =>
  import('../features/shop/ShopPages').then((module) => ({ default: module.ShopPage })),
);
const CartPage = lazy(() =>
  import('../features/shop/CartPage').then((module) => ({ default: module.CartPage })),
);
const ProductPage = lazy(() =>
  import('../features/shop/ShopPages').then((module) => ({ default: module.ProductPage })),
);
const CategoriesPage = lazy(() =>
  import('../features/catalogue/CategoriesPage').then((module) => ({ default: module.CategoriesPage })),
);
const NotFoundPage = lazy(() =>
  import('../features/catalogue/NotFoundPage').then((module) => ({ default: module.NotFoundPage })),
);
const LoginPage = lazy(() =>
  import('../features/auth/AuthPages').then((module) => ({ default: module.LoginPage })),
);
const RegisterPage = lazy(() =>
  import('../features/auth/AuthPages').then((module) => ({ default: module.RegisterPage })),
);
const ForgotPasswordPage = lazy(() =>
  import('../features/auth/AuthPages').then((module) => ({ default: module.ForgotPasswordPage })),
);
const ResetPasswordPage = lazy(() =>
  import('../features/auth/AuthPages').then((module) => ({ default: module.ResetPasswordPage })),
);
const VerifyEmailPage = lazy(() =>
  import('../features/auth/AuthPages').then((module) => ({ default: module.VerifyEmailPage })),
);
const AccountPage = lazy(() =>
  import('../features/account/AccountPage').then((module) => ({ default: module.AccountPage })),
);
const SecurityPage = lazy(() => import('../features/account/SecurityPage'));
const PaymentMethodsPage = lazy(() => import('../features/account/PaymentMethodsPage'));
const MyBidsPage = lazy(() =>
  import('../features/buyer/BuyerPages').then((module) => ({ default: module.MyBidsPage })),
);
const BuyerOrdersPage = lazy(() =>
  import('../features/buyer/BuyerPages').then((module) => ({ default: module.BuyerOrdersPage })),
);
const OrderDetailPage = lazy(() =>
  import('../features/buyer/BuyerPages').then((module) => ({ default: module.OrderDetailPage })),
);
const SellerListingsPage = lazy(() =>
  import('../features/seller/SellerPages').then((module) => ({ default: module.SellerListingsPage })),
);
const NewListingPage = lazy(() =>
  import('../features/seller/SellerPages').then((module) => ({ default: module.NewListingPage })),
);
const AdminDashboardPage = lazy(() =>
  import('../features/admin/AdminPages').then((module) => ({ default: module.AdminDashboardPage })),
);
const AdminAuditPage = lazy(() =>
  import('../features/admin/AdminPages').then((module) => ({ default: module.AdminAuditPage })),
);
const AdminDisputesPage = lazy(() =>
  import('../features/admin/AdminPages').then((module) => ({ default: module.AdminDisputesPage })),
);

const BuyerDashboardPage = lazy(() => import('../features/buyer/BuyerDashboardPage'));
const WatchlistPage = lazy(() => import('../features/buyer/WatchlistPage'));
const NotificationsPage = lazy(() => import('../features/buyer/NotificationsPage'));
const AccountEditPage = lazy(() => import('../features/buyer/AccountEditPage'));
const DisputeDetailPage = lazy(() => import('../features/buyer/DisputeDetailPage'));
const OffersPage = lazy(() => import('../features/buyer/OffersPage').then((module) => ({ default: module.OffersPage })));
const MessagesPage = lazy(() => import('../features/buyer/MessagesPage').then((module) => ({ default: module.MessagesPage })));
const SavedSearchesPage = lazy(() => import('../features/buyer/SavedSearchesPage').then((module) => ({ default: module.SavedSearchesPage })));
const SellerDashboardPage = lazy(() => import('../features/seller/SellerDashboardPage'));
const SellerOnboardingPage = lazy(() => import('../features/seller/SellerOnboardingPage'));
const SellerOrdersPage = lazy(() => import('../features/seller/SellerOrdersPage'));
const SellerAuctionsPage = lazy(() => import('../features/seller/SellerAuctionsPage'));
const SellerPayoutsPage = lazy(() => import('../features/seller/SellerPayoutsPage'));
const ListingEditPage = lazy(() => import('../features/seller/ListingEditPage'));
const AdminUsersPage = lazy(() => import('../features/admin/AdminUsersPage'));
const AdminOrdersPage = lazy(() => import('../features/admin/AdminOrdersPage'));
const AdminAuctionsPage = lazy(() => import('../features/admin/AdminAuctionsPage'));
const AdminVerificationsPage = lazy(() => import('../features/admin/AdminVerificationsPage'));
const AdminFailedJobsPage = lazy(() => import('../features/admin/AdminFailedJobsPage'));
const AdminDisputeDetailPage = lazy(() => import('../features/admin/AdminDisputeDetailPage'));
const AdminPaymentsPage = lazy(() => import('../features/admin/AdminPaymentsPage'));
const AdminListingsPage = lazy(() => import('../features/admin/AdminListingsPage'));
const AdminCategoriesPage = lazy(() => import('../features/admin/AdminCategoriesPage'));
const AdminSettingsPage = lazy(() => import('../features/admin/AdminSettingsPage'));
const AdminCouponsPage = lazy(() => import('../features/admin/AdminCouponsPage'));
const AdminUserDetailPage = lazy(() => import('../features/admin/AdminUserDetailPage'));

const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'categories', element: <CategoriesPage /> },
      { path: 'shop', element: <ShopPage /> },
      { path: 'shop/:slug', element: <ProductPage /> },
      { path: 'cart', element: <CartPage /> },
      { path: 'about', element: <ContentPage slug="about" /> },
      { path: 'how-it-works', element: <ContentPage slug="how-it-works" /> },
      { path: 'fees-protection', element: <ContentPage slug="fees-protection" /> },
      { path: 'help', element: <ContentPage slug="help" /> },
      { path: 'contact', element: <ContentPage slug="contact" /> },
      { path: 'buying-guide', element: <ContentPage slug="buying-guide" /> },
      { path: 'selling-guide', element: <ContentPage slug="selling-guide" /> },
      { path: 'shipping-returns', element: <ContentPage slug="shipping-returns" /> },
      { path: 'prohibited-items', element: <ContentPage slug="prohibited-items" /> },
      { path: 'dispute-policy', element: <ContentPage slug="dispute-policy" /> },
      { path: 'privacy', element: <ContentPage slug="privacy" /> },
      { path: 'terms', element: <ContentPage slug="terms" /> },
      { path: 'cookies', element: <ContentPage slug="cookies" /> },
      { path: 'not-found', element: <NotFoundPage /> },
      { path: 'listings/:slug', element: <ListingDetailPage /> },
      { path: 'sellers/:storeSlug', element: <SellerProfilePage /> },
      { path: 'auth/login', element: <LoginPage /> },
      { path: 'auth/register', element: <RegisterPage /> },
      { path: 'auth/forgot-password', element: <ForgotPasswordPage /> },
      { path: 'auth/reset-password', element: <ResetPasswordPage /> },
      { path: 'auth/verify-email', element: <VerifyEmailPage /> },
      { path: 'auth/verify-email/:id/:hash', element: <VerifyEmailPage /> },

      {
        element: <ProtectedRoute />,
        children: [
          { path: 'account', element: <AccountPage /> },
          { path: 'account/edit', element: <AccountEditPage /> },
          { path: 'account/security', element: <SecurityPage /> },
          { path: 'account/payment-methods', element: <PaymentMethodsPage /> },
          { path: 'buyer/dashboard', element: <BuyerDashboardPage /> },
          { path: 'buyer/bids', element: <MyBidsPage /> },
          { path: 'buyer/watchlist', element: <WatchlistPage /> },
          { path: 'buyer/orders', element: <BuyerOrdersPage /> },
          { path: 'buyer/orders/:orderId', element: <OrderDetailPage /> },
          { path: 'buyer/offers', element: <OffersPage /> },
          { path: 'buyer/saved-searches', element: <SavedSearchesPage /> },
          { path: 'messages', element: <MessagesPage /> },
          { path: 'notifications', element: <NotificationsPage /> },
          { path: 'disputes/:disputeId', element: <DisputeDetailPage /> },
        ],
      },
      {
        element: <ProtectedRoute roles={['seller', 'admin', 'super_admin']} />,
        children: [
          {
            element: <DashboardShell kind="seller" />,
            children: [
              { path: 'seller/dashboard', element: <SellerDashboardPage /> },
              { path: 'seller/onboarding', element: <SellerOnboardingPage /> },
              { path: 'seller/listings', element: <SellerListingsPage /> },
              { path: 'seller/listings/new', element: <NewListingPage /> },
              { path: 'seller/listings/:id/edit', element: <ListingEditPage /> },
              { path: 'seller/orders', element: <SellerOrdersPage /> },
              { path: 'seller/auctions', element: <SellerAuctionsPage /> },
              { path: 'seller/payouts', element: <SellerPayoutsPage /> },
              { path: 'seller/offers', element: <OffersPage /> },
            ],
          },
        ],
      },
      {
        element: <ProtectedRoute roles={['admin', 'super_admin']} />,
        children: [
          {
            element: <DashboardShell kind="admin" />,
            children: [
              { path: 'admin', element: <AdminDashboardPage /> },
              { path: 'admin/audit', element: <AdminAuditPage /> },
              { path: 'admin/users', element: <AdminUsersPage /> },
              { path: 'admin/users/:userId', element: <AdminUserDetailPage /> },
              { path: 'admin/listings', element: <AdminListingsPage /> },
              { path: 'admin/categories', element: <AdminCategoriesPage /> },
              { path: 'admin/coupons', element: <AdminCouponsPage /> },
              { path: 'admin/settings', element: <AdminSettingsPage /> },
              { path: 'admin/orders', element: <AdminOrdersPage /> },
              { path: 'admin/auctions', element: <AdminAuctionsPage /> },
              { path: 'admin/seller-verifications', element: <AdminVerificationsPage /> },
              { path: 'admin/failed-jobs', element: <AdminFailedJobsPage /> },
              { path: 'admin/disputes', element: <AdminDisputesPage /> },
              { path: 'admin/disputes/:disputeId', element: <AdminDisputeDetailPage /> },
              { path: 'admin/payments', element: <AdminPaymentsPage /> },
            ],
          },
        ],
      },

      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
