import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'

import { PageLayout } from '@/components/common/page-layout'
import { AccountLayout } from '@/features/account/account-layout'
import { AdminShell } from '@/features/admin'
import { useAuth } from '@/features/auth/auth-context'
import { GuestRoute, ProtectedRoute } from '@/features/auth/protected-route'
import { SellerShell } from '@/features/seller'
import { AccountAddressesPage } from '@/pages/account-addresses-page'
import { AdminAccountPage } from '@/pages/admin-account-page'
import { AdminAdminsPage } from '@/pages/admin-admins-page'
import { AdminCompetitionDetailPage } from '@/pages/admin-competition-detail-page'
import { AdminCompetitionPointsPage } from '@/pages/admin-competition-points-page'
import { AdminCompetitionsPage } from '@/pages/admin-competitions-page'
import { AdminGameDetailPage } from '@/pages/admin-game-detail-page'
import { AdminGamesPage } from '@/pages/admin-games-page'
import { AdminCountriesPage } from '@/pages/admin-countries-page'
import { AdminCountryDetailPage } from '@/pages/admin-country-detail-page'
import { AdminCustomerDetailPage } from '@/pages/admin-customer-detail-page'
import { AdminCustomersPage } from '@/pages/admin-customers-page'
import { AdminReportDetailPage } from '@/pages/admin-report-detail-page'
import { AdminReportsPage } from '@/pages/admin-reports-page'
import { AdminAdvertisingPage } from '@/pages/admin-advertising-page'
import { AdminGamesControlPage } from '@/pages/admin-games-control-page'
import { AdminDashboardPage } from '@/pages/admin-dashboard-page'
import { AdminFreeGiftsPage } from '@/pages/admin-free-gifts-page'
import { AdminInboxPage } from '@/pages/admin-inbox-page'
import { AdminLoginPage } from '@/pages/admin-login-page'
import { AdminMembershipsPage } from '@/pages/admin-memberships-page'
import { AdminSellerDetailPage } from '@/pages/admin-seller-detail-page'
import { AdminSellersPage } from '@/pages/admin-sellers-page'
import { BecomeSellerPage } from '@/pages/become-seller-page'
import { LegalIndexPage, PolicyPage } from '@/pages/legal-pages'
import { CartPage } from '@/pages/cart-page'
import { CheckoutPage } from '@/pages/checkout-page'
import { CheckoutResultPage } from '@/pages/checkout-result-page'
import { CompetitionEntryPage } from '@/pages/competition-entry-page'
import { CompetitionsPage } from '@/pages/competitions-page'
import { CompetitionsGate } from '@/features/capabilities/competitions-gate'
import { CustomerMembershipPage } from '@/pages/customer-membership-page'
import { MembershipPage } from '@/pages/membership-page'
import { CustomerLoginPage } from '@/pages/customer-login-page'
import { EmailUndoPage } from '@/pages/email-undo-page'
import { ForgotPasswordPage } from '@/pages/forgot-password-page'
import { FreeGiftPage } from '@/pages/free-gift-page'
import { CustomerOrderDetailPage } from '@/pages/customer-order-detail-page'
import { CustomerOrderHistoryPage } from '@/pages/customer-order-history-page'
import { CustomerOrdersPage } from '@/pages/customer-orders-page'
import { CustomerProfilePage } from '@/pages/customer-profile-page'
import { CustomerRecipientsPage } from '@/pages/customer-recipients-page'
import { CustomerRegisterPage } from '@/pages/customer-register-page'
import { CustomerGameEntriesPage } from '@/pages/customer-game-entries-page'
import { CustomerReceivedGiftsPage } from '@/pages/customer-received-gifts-page'
import { CustomerReviewsPage } from '@/pages/customer-reviews-page'
import { CustomerSavedGiftsPage } from '@/pages/customer-saved-gifts-page'
import { CustomerSellerPage } from '@/pages/customer-seller-page'
import { CustomerSellerShopPage } from '@/pages/customer-seller-shop-page'
import { HomePage } from '@/pages/home-page'
import { ProductsPage } from '@/pages/products-page'
import { ReelsPage } from '@/pages/reels-page'
import { ProductViewPage } from '@/pages/product-view-page'
import { SellerAnalyticsPage } from '@/pages/seller-analytics-page'
import { SellerDashboardPage } from '@/pages/seller-dashboard-page'
import { SellerEarningsPage } from '@/pages/seller-earnings-page'
import { SellerInboxPage } from '@/pages/seller-inbox-page'
import { SellerEmailUndoPage } from '@/pages/seller-email-undo-page'
import { SellerForgotPasswordPage } from '@/pages/seller-forgot-password-page'
import { SellerFreeGiftsPage } from '@/pages/seller-free-gifts-page'
import { SellerInventoryPage } from '@/pages/seller-inventory-page'
import { SellerLoginPage } from '@/pages/seller-login-page'
import { SellerOrdersPage } from '@/pages/seller-orders-page'
import { SellerCustomersPage } from '@/pages/seller-customers-page'
import { SellerPayoutsPage } from '@/pages/seller-payouts-page'
import { SellerAdvertisingPage } from '@/pages/seller-advertising-page'
import { SellerProductsPage } from '@/pages/seller-products-page'
import { SellerReelsPage } from '@/pages/seller-reels-page'
import { SellerReviewsPage } from '@/pages/seller-reviews-page'
import { SellerProfilePage } from '@/pages/seller-profile-page'
import { SellerRegisterPage } from '@/pages/seller-register-page'
import { SellerVerifyEmailPage } from '@/pages/seller-verify-email-page'
import { SellerShopsPage } from '@/pages/seller-shops-page'
import { ScrollToTop } from '@/app/scroll-to-top'
import { StatePrompt } from '@/features/game-entries/state-prompt'

// Points are retired. Old links to the points pages go to game entries, and
// an old membership checkout return still reaches its welcome.
function RedirectFromPoints() {
  const { search } = useLocation()
  const welcome = new URLSearchParams(search).get('welcome') === 'membership'
  return <Navigate to={welcome ? `/account/membership${search}` : '/account/game-entries'} replace />
}

// Competitions are open to guests, but a signed-in customer gets the same side
// menu as the rest of their account.
function CustomerAwareLayout() {
  const { isAuthenticated, role } = useAuth()
  return isAuthenticated && role === 'customer' ? <AccountLayout /> : <PageLayout />
}

function RedirectProduct() {
  const { productId } = useParams()
  return <Navigate to={`/products/${productId}`} replace />
}

function RedirectSeller() {
  const { sellerId } = useParams()
  return <Navigate to={`/sellers/${sellerId}`} replace />
}

function RedirectSellerShop() {
  const { sellerId, shopId } = useParams()
  return <Navigate to={`/sellers/${sellerId}/shops/${shopId}`} replace />
}

/** `/seller/order-items/:id` was the old detail page; it is a panel now. */
function RedirectOrderItem() {
  const { orderItemId } = useParams()
  return <Navigate to={`/seller/orders/${orderItemId}`} replace />
}

/** An old or shared review link: the login page's code tab handles it. */
function RedirectReview() {
  const { token } = useParams()
  const { isAuthenticated, role } = useAuth()
  // Already signed in as a customer: their gifts, and the reviews, are here.
  if (isAuthenticated && role === 'customer') return <Navigate to="/account/gifts" replace />
  return <Navigate to={`/login?review=${token}&next=/account/gifts`} replace />
}

function RedirectOrder() {
  const { orderId } = useParams()
  return <Navigate to={`/orders/${orderId}`} replace />
}

export function AppRouter() {
  return (
    <>
      <ScrollToTop />
      <StatePrompt />
      <Routes>
      {/* Storefront. The same pages for guests and signed-in customers. */}
      <Route path="/" element={<HomePage />} />
      <Route path="/products" element={<ProductsPage />} />
      <Route path="/products/:productId" element={<ProductViewPage />} />
      <Route path="/reels" element={<ReelsPage />} />
      <Route path="/review/:token" element={<RedirectReview />} />
      <Route path="/become-a-seller" element={<BecomeSellerPage />} />
      {/* Policies: public, linked from the footer and the app. */}
      <Route path="/legal" element={<LegalIndexPage />} />
      <Route path="/legal/:slug" element={<PolicyPage />} />
      <Route path="/privacy" element={<Navigate to="/legal/privacy" replace />} />
      <Route path="/terms" element={<Navigate to="/legal/customer-terms" replace />} />

      <Route element={<PageLayout />}>
        <Route path="/sellers/:sellerId" element={<CustomerSellerPage />} />
        <Route
          path="/sellers/:sellerId/shops/:shopId"
          element={<CustomerSellerShopPage />}
        />
        <Route path="/cart" element={<CartPage />} />
        {/* Open to guests: they see what is on offer and are asked to sign in. */}
        <Route path="/free-gift" element={<FreeGiftPage />} />
        {/* Competition points: offers and competitions are read by guests;
            prices and entry need sign-in and the server's location checks. */}
        <Route path="/membership" element={<MembershipPage />} />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute roles={['customer']}>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkout/result"
          element={
            <ProtectedRoute roles={['customer']}>
              <CheckoutResultPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route element={<CustomerAwareLayout />}>
        <Route path="/competitions" element={<CompetitionsGate><CompetitionsPage /></CompetitionsGate>} />
        <Route path="/competitions/:id" element={<CompetitionsGate><CompetitionEntryPage /></CompetitionsGate>} />
      </Route>

      <Route
        path="/orders"
        element={
          <ProtectedRoute roles={['customer']}>
            <AccountLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<CustomerOrdersPage />} />
        <Route path="history" element={<CustomerOrderHistoryPage />} />
        <Route path=":orderId" element={<CustomerOrderDetailPage />} />
      </Route>

      <Route
        path="/login"
        element={
          <GuestRoute forRole="customer">
            <CustomerLoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <GuestRoute forRole="customer">
            <ForgotPasswordPage />
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute forRole="customer">
            <CustomerRegisterPage />
          </GuestRoute>
        }
      />

      {/* Signed-in account area. */}
      {/*
        The "this wasn't me" link from the old inbox. Public on purpose: the
        session it was meant to protect is already gone.
      */}
      <Route path="/account/email/undo" element={<EmailUndoPage />} />
      <Route
        path="/account"
        element={
          <ProtectedRoute roles={['customer']}>
            <AccountLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/orders" replace />} />
        <Route path="orders" element={<Navigate to="/orders" replace />} />
        <Route path="orders/history" element={<Navigate to="/orders/history" replace />} />
        <Route path="orders/:orderId" element={<RedirectOrder />} />
        <Route path="gifts" element={<CustomerReceivedGiftsPage />} />
        <Route path="saved-gifts" element={<CustomerSavedGiftsPage />} />
        <Route path="reviews" element={<CustomerReviewsPage />} />
        <Route path="game-entries" element={<CustomerGameEntriesPage />} />
        <Route path="points" element={<RedirectFromPoints />} />
        <Route path="membership" element={<CustomerMembershipPage />} />
        <Route path="competition-points" element={<RedirectFromPoints />} />
        <Route path="addresses" element={<AccountAddressesPage />} />
        <Route path="recipients" element={<CustomerRecipientsPage />} />
        <Route path="profile" element={<CustomerProfilePage />} />
      </Route>

      {/* Legacy customer-portal paths. */}
      <Route path="/shop" element={<Navigate to="/products" replace />} />
      <Route path="/shop/:productId" element={<RedirectProduct />} />
      <Route path="/customer" element={<Navigate to="/products" replace />} />
      <Route path="/customer/gifts/:productId" element={<RedirectProduct />} />
      <Route path="/customer/sellers/:sellerId" element={<RedirectSeller />} />
      <Route
        path="/customer/sellers/:sellerId/shops/:shopId"
        element={<RedirectSellerShop />}
      />
      <Route path="/customer/cart" element={<Navigate to="/cart" replace />} />
      <Route path="/customer/checkout" element={<Navigate to="/checkout" replace />} />
      <Route
        path="/customer/checkout/result"
        element={<Navigate to="/checkout/result" replace />}
      />
      <Route path="/customer/orders" element={<Navigate to="/orders" replace />} />
      <Route
        path="/customer/orders/history"
        element={<Navigate to="/orders/history" replace />}
      />
      <Route path="/customer/orders/:orderId" element={<RedirectOrder />} />
      <Route
        path="/customer/saved-gifts"
        element={<Navigate to="/account/saved-gifts" replace />}
      />
      <Route
        path="/customer/recipients"
        element={<Navigate to="/account/recipients" replace />}
      />
      <Route
        path="/customer/profile"
        element={<Navigate to="/account/profile" replace />}
      />
      <Route path="/customer/register" element={<Navigate to="/register" replace />} />

      <Route
        path="/seller/login"
        element={
          <GuestRoute forRole="seller">
            <SellerLoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/seller/forgot-password"
        element={
          <GuestRoute forRole="seller">
            <SellerForgotPasswordPage />
          </GuestRoute>
        }
      />
      <Route
        path="/seller/register"
        element={
          <GuestRoute forRole="seller">
            <SellerRegisterPage />
          </GuestRoute>
        }
      />
      <Route
        path="/seller/verify-email"
        element={
          <GuestRoute forRole="seller">
            <SellerVerifyEmailPage />
          </GuestRoute>
        }
      />
      <Route
        path="/admin/login"
        element={
          <GuestRoute forRole="admin">
            <AdminLoginPage />
          </GuestRoute>
        }
      />

      <Route path="/seller/email/undo" element={<SellerEmailUndoPage />} />
      <Route
        path="/seller"
        element={
          <ProtectedRoute roles={['seller']}>
            <SellerShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<SellerDashboardPage />} />
        <Route path="shops" element={<SellerShopsPage />} />
        <Route path="products" element={<SellerProductsPage />} />
        <Route path="reels" element={<SellerReelsPage />} />
        {/*
          One route, optional param: `/seller/orders/:orderItemId` opens the
          detail panel over the list. Two separate routes would remount the
          page and refetch the whole list every time a row is opened.
        */}
        <Route path="orders/:orderItemId?" element={<SellerOrdersPage />} />
        {/* The detail used to be its own page; keep those links working. */}
        <Route path="order-items/:orderItemId" element={<RedirectOrderItem />} />
        {/* Same pattern as orders: the param opens a customer over the list. */}
        <Route path="customers/:customerId?" element={<SellerCustomersPage />} />
        <Route path="reviews" element={<SellerReviewsPage />} />
        <Route path="earnings" element={<SellerEarningsPage />} />
        <Route path="payouts" element={<SellerPayoutsPage />} />
        <Route path="advertising" element={<SellerAdvertisingPage />} />
        <Route path="points" element={<Navigate to="/seller/advertising" replace />} />
        <Route path="free-gifts" element={<SellerFreeGiftsPage />} />
        <Route path="inventory" element={<SellerInventoryPage />} />
        <Route path="analytics" element={<SellerAnalyticsPage />} />
        <Route path="inbox" element={<SellerInboxPage />} />
        <Route path="profile" element={<SellerProfilePage />} />
      </Route>
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['admin', 'superadmin']}>
            <AdminShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="inbox" element={<AdminInboxPage />} />
        <Route path="sellers" element={<AdminSellersPage />} />
        <Route path="sellers/:sellerId" element={<AdminSellerDetailPage />} />
        <Route path="customers" element={<AdminCustomersPage />} />
        <Route path="customers/:customerId" element={<AdminCustomerDetailPage />} />
        <Route path="reports" element={<AdminReportsPage />} />
        <Route path="reports/:reportId" element={<AdminReportDetailPage />} />
        <Route path="advertising" element={<AdminAdvertisingPage />} />
        <Route path="games-control" element={<AdminGamesControlPage />} />
        <Route path="points/*" element={<Navigate to="/admin/advertising" replace />} />
        <Route path="free-gifts" element={<AdminFreeGiftsPage />} />
        <Route path="competition-points" element={<AdminCompetitionPointsPage />} />
        <Route path="memberships" element={<AdminMembershipsPage />} />
        <Route path="countries" element={<AdminCountriesPage />} />
        <Route path="countries/:countryId" element={<AdminCountryDetailPage />} />
        {/* Games and competitions: any signed-in admin; actions are audited. */}
        <Route
          path="games"
          element={
            <ProtectedRoute roles={['admin', 'superadmin']}>
              <AdminGamesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="games/:slug"
          element={
            <ProtectedRoute roles={['admin', 'superadmin']}>
              <AdminGameDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="competitions"
          element={
            <ProtectedRoute roles={['admin', 'superadmin']}>
              <AdminCompetitionsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="competitions/:id"
          element={
            <ProtectedRoute roles={['admin', 'superadmin']}>
              <AdminCompetitionDetailPage />
            </ProtectedRoute>
          }
        />
        <Route path="admins" element={<AdminAdminsPage />} />
        <Route path="account" element={<AdminAccountPage />} />
      </Route>
    </Routes>
    </>
  )
}
