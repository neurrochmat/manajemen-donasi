import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import AuthLayout from './layouts/AuthLayout';
import AdminLayout from './layouts/AdminLayout';
import DriverLayout from './layouts/DriverLayout';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';

import Login from './pages/Login';
import Settings from './pages/admin/Settings';
import DonationRequests from './pages/admin/DonationRequests';
import DonationRequestDetail from './pages/admin/DonationRequestDetail';
import Vehicles from './pages/admin/Vehicles';
import Drivers from './pages/admin/Drivers';
import PickupRoutes from './pages/admin/PickupRoutes';
import GenerateRoute from './pages/admin/GenerateRoute';
import PickupRouteDetail from './pages/admin/PickupRouteDetail';
import Reports from './pages/admin/Reports';
import Dashboard from './pages/admin/Dashboard';

import DriverTasks from './pages/driver/Tasks';
import DriverTaskDetail from './pages/driver/TaskDetail';

import LandingPage from './pages/LandingPage';
import PublicDonationForm from './pages/PublicDonationForm';
import { AppProvider } from './context/AppContext';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <Router>
          <Routes>
          {/* Public / Guest Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/donasi" element={<PublicDonationForm />} />
          </Route>

          {/* Public / Auth Routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
          </Route>

          {/* Protected Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin/dashboard" element={<Dashboard />} />
              <Route path="/admin/settings" element={<Settings />} />
              <Route path="/admin/donation-requests" element={<DonationRequests />} />
              <Route path="/admin/donation-requests/:id" element={<DonationRequestDetail />} />
              <Route path="/admin/vehicles" element={<Vehicles />} />
              <Route path="/admin/drivers" element={<Drivers />} />
              <Route path="/admin/pickup-routes" element={<PickupRoutes />} />
              <Route path="/admin/pickup-routes/generate" element={<GenerateRoute />} />
              <Route path="/admin/pickup-routes/:id" element={<PickupRouteDetail />} />
              <Route path="/admin/reports" element={<Reports />} />
            </Route>
          </Route>

          {/* Protected Driver Routes */}
          <Route element={<ProtectedRoute allowedRoles={['driver']} />}>
            <Route element={<DriverLayout />}>
              <Route path="/driver/tasks" element={<DriverTasks />} />
              <Route path="/driver/tasks/:id" element={<DriverTaskDetail />} />
            </Route>
          </Route>

          {/* Root Fallback Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Router>
      </AppProvider>
    </QueryClientProvider>
  );
}

export default App;

