import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import DashboardLayout from '../layouts/DashboardLayout';

// Pages
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import Categories from '../pages/Categories';
import Products from '../pages/Products';
import ProductCreate from '../pages/ProductCreate';
import PujaKits from '../pages/PujaKits';
import Orders from '../pages/Orders';
import OrderDetail from '../pages/OrderDetail';
import Customers from '../pages/Customers';
import Payments from '../pages/Payments';
import Finance from '../pages/Finance';
import Offers from '../pages/Offers';
import LandingPage from '../pages/LandingPage';
import Delivery from '../pages/Delivery';
import AdminUsers from '../pages/AdminUsers';
import Inventory from '../pages/Inventory';
import MediaLibrary from '../pages/MediaLibrary';
import Settings from '../pages/Settings';
import Profile from '../pages/Profile';
import LiveChat from '../pages/LiveChat';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />

      {/* Protected Routes (Wrapper inside Layout) */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        
        {/* Category CRUD - Accessible to Operations, SuperAdmin */}
        <Route path="categories" element={<Categories />} />

        {/* Product CRUD - Accessible to Inventory, Operations, SuperAdmin */}
        <Route path="products" element={<Products />} />
        <Route path="products/new" element={<ProductCreate />} />
        <Route path="products/:id/edit" element={<ProductCreate />} />

        {/* Puja Kits (Buckets) CRUD */}
        <Route path="puja-kits" element={<PujaKits />} />

        {/* Order management - Accessible to OrderManager, Operations, SuperAdmin */}
        <Route path="orders" element={<Orders />} />
        <Route path="orders/:id" element={<OrderDetail />} />

        {/* Customer list & Live Support */}
        <Route path="customers" element={<Customers />} />
        <Route path="live-chat" element={<LiveChat />} />

        {/* Payments history */}
        <Route path="payments" element={<Payments />} />
        
        {/* Finance, Offers, Landing Page, Delivery, Admin Users */}
        <Route path="finance" element={<Finance />} />
        <Route path="offers" element={<Offers />} />
        <Route path="landing-page" element={<LandingPage />} />
        <Route path="delivery" element={<Delivery />} />
        <Route path="admin-users" element={<AdminUsers />} />

        {/* Inventory alerts & adjustments */}
        <Route path="inventory" element={<Inventory />} />

        {/* Media library uploads */}
        <Route path="media" element={<MediaLibrary />} />

        {/* Settings options */}
        <Route path="settings" element={<Settings />} />

        {/* Admin profile */}
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
