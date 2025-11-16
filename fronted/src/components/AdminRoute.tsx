// src/components/AdminRoute.tsx
import { Navigate, Outlet } from 'react-router-dom'; // <-- I have fixed this line
import { useAuth } from '../context/AuthContext';

const AdminRoute = () => {
  // 1. Get the user from the global state
  const { user } = useAuth();

  // 2. Check 1: Is the user logged in?
  //    Check 2: Is the user's role 'admin'?
  if (!user || user.role !== 'admin') {
    // 3. If the user is missing or not an admin,
    //    redirect them to the Home page ('/')
    return <Navigate to="/" replace />;
  }

  // 4. If the user exists and is an 'admin',
  //    render the requested page (AdminDashboard)
  return <Outlet />;
};

export default AdminRoute;