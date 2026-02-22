import React from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { PageTransition } from './components/PageTransition';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { NotificationManager } from './components/NotificationManager';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Profile } from './pages/Profile';
import { Cart } from './pages/Cart';
import { OrderHistory } from './pages/OrderHistory';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminProducts } from './pages/admin/AdminProducts';
import { AdminOrders } from './pages/admin/AdminOrders';
import { AdminUsers } from './pages/admin/AdminUsers';
import { VendorDashboard } from './pages/vendor/VendorDashboard';
import { VendorProducts } from './pages/vendor/VendorProducts';
import { VendorOrders } from './pages/vendor/VendorOrders';

const ProtectedRoute = ({ children, requireAdmin = false, requireVendor = false }: { children: React.ReactElement, requireAdmin?: boolean, requireVendor?: boolean }) => {
  const { user, isAdmin, isVendor, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (requireAdmin && !isAdmin) return <Navigate to="/" replace />;
  if (requireVendor && !isVendor) return <Navigate to="/" replace />;

  return children;
};

const Layout = ({ children }: { children: React.ReactNode }) => (
  <div className="min-h-screen bg-gray-50 pb-20">
    <Navbar />
    {children}
  </div>
);

function AppRoutes() {
  const location = useLocation();

  return (
    <Layout>
      <AnimatePresence mode="wait">
        {/* @ts-ignore */}
        <Routes location={location} key={location.pathname}>
          <Route path="/login" element={<PageTransition><Login /></PageTransition>} />

          {/* Customer Routes */}
          <Route path="/" element={<PageTransition><Home /></PageTransition>} />
          <Route path="/cart" element={<PageTransition><Cart /></PageTransition>} />
          <Route path="/profile" element={
            <PageTransition>
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            </PageTransition>
          } />
          <Route path="/orders" element={
            <PageTransition>
              <ProtectedRoute>
                <OrderHistory />
              </ProtectedRoute>
            </PageTransition>
          } />

          {/* Vendor Routes */}
          <Route path="/vendor" element={
            <PageTransition>
              <ProtectedRoute requireVendor>
                <VendorDashboard />
              </ProtectedRoute>
            </PageTransition>
          } />
          <Route path="/vendor/products" element={
            <PageTransition>
              <ProtectedRoute requireVendor>
                <VendorProducts />
              </ProtectedRoute>
            </PageTransition>
          } />
          <Route path="/vendor/orders" element={
            <PageTransition>
              <ProtectedRoute requireVendor>
                <VendorOrders />
              </ProtectedRoute>
            </PageTransition>
          } />

          {/* Admin Routes */}
          <Route path="/admin" element={
            <PageTransition>
              <ProtectedRoute requireAdmin>
                <AdminDashboard />
              </ProtectedRoute>
            </PageTransition>
          } />
          <Route path="/admin/products" element={
            <PageTransition>
              <ProtectedRoute requireAdmin>
                <AdminProducts />
              </ProtectedRoute>
            </PageTransition>
          } />
          <Route path="/admin/orders" element={
            <PageTransition>
              <ProtectedRoute requireAdmin>
                <AdminOrders />
              </ProtectedRoute>
            </PageTransition>
          } />
          <Route path="/admin/users" element={
            <PageTransition>
              <ProtectedRoute requireAdmin>
                <AdminUsers />
              </ProtectedRoute>
            </PageTransition>
          } />
        </Routes>
      </AnimatePresence>
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <NotificationManager />
        <HashRouter>
          <AppRoutes />
        </HashRouter>
      </CartProvider>
    </AuthProvider>
  );
}