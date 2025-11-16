// src/App.tsx
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProtectedRoute from './components/ProtectedRoute';
import ProfilePage from './pages/ProfilePage';
import AdminRoute from './components/AdminRoute';
import AdminDashboard from './pages/AdminDashboard';
import EditHotelPage from './pages/EditHotelPage'; 
import HotelDetailsPage from './pages/HotelDetailsPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        
        {/* === Public Routes === */}
        <Route index={true} element={<HomePage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />

        {/* === Protected Routes (Normal Users) === */}
        <Route element={<ProtectedRoute />}>
          <Route path="profile" element={<ProfilePage />} />
          <Route path="hotel/:id" element={<HotelDetailsPage />} />
        </Route>

        {/* === Protected Routes (Admin Only) === */}
        <Route element={<AdminRoute />}>
          <Route path="admin" element={<AdminDashboard />} />
          <Route path="admin/edit/:id" element={<EditHotelPage />} />
        </Route>

      </Route>
    </Routes>
  );
}

export default App;