import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';

import PublicLayout from './layouts/PublicLayout';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import ExploreProducts from './pages/ExploreProducts';
import ProductDetail from './pages/ProductDetail';
import DealsPage from './pages/DealsPage';
import LandLeasing from './pages/LandLeasing';
import LandDetail from './pages/LandDetail';
import CartPage from './pages/CartPage';
import About from './pages/About';
import Contact from './pages/Contact';
import LegalPage from './pages/LegalPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Orders from './pages/Orders';
import LeaseRequests from './pages/LeaseRequests';
import Complaints from './pages/Complaints';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

import FarmerDashboard from './dashboards/FarmerDashboard';
import CustomerDashboard from './dashboards/CustomerDashboard';
import BusinessDashboard from './dashboards/BusinessDashboard';
import LandownerDashboard from './dashboards/LandownerDashboard';
import AdminDashboard from './dashboards/AdminDashboard';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/products" element={<ExploreProducts />} />
                <Route path="/products/:id" element={<ProductDetail />} />
                <Route path="/deals" element={<DealsPage />} />
                <Route path="/lands" element={<LandLeasing />} />
                <Route path="/lands/:id" element={<LandDetail />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/privacy-policy" element={<LegalPage type="privacy" />} />
                <Route path="/terms" element={<LegalPage type="terms" />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                  path="/orders"
                  element={
                    <ProtectedRoute
                      allowedRoles={[
                        'farmer',
                        'customer',
                        'agricultural_shop',
                        'juice_business',
                        'goshala',
                        'admin',
                      ]}
                    >
                      <Orders />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/leases"
                  element={
                    <ProtectedRoute allowedRoles={['farmer', 'landowner', 'admin']}>
                      <LeaseRequests />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/complaints"
                  element={
                    <ProtectedRoute
                      allowedRoles={[
                        'farmer',
                        'customer',
                        'agricultural_shop',
                        'juice_business',
                        'goshala',
                        'landowner',
                        'admin',
                      ]}
                    >
                      <Complaints />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute
                      allowedRoles={[
                        'farmer',
                        'customer',
                        'agricultural_shop',
                        'juice_business',
                        'goshala',
                        'landowner',
                        'admin',
                      ]}
                    >
                      <Profile />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<NotFound />} />
              </Route>

              <Route
                path="/dashboard/farmer"
                element={
                  <ProtectedRoute allowedRoles={['farmer']}>
                    <FarmerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/customer"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <CustomerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/shop"
                element={
                  <ProtectedRoute allowedRoles={['agricultural_shop']}>
                    <BusinessDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/juice"
                element={
                  <ProtectedRoute allowedRoles={['juice_business']}>
                    <BusinessDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/goshala"
                element={
                  <ProtectedRoute allowedRoles={['goshala']}>
                    <BusinessDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/landowner"
                element={
                  <ProtectedRoute allowedRoles={['landowner']}>
                    <LandownerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
