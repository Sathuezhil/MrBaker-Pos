import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, permission }) => {
  const { isAuthenticated, hasPermission, role } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Allow both admin and cashier roles in cashier website
  // For cashier app, always allow access (permission check is optional)
  if (permission && role && !hasPermission(permission)) {
    console.warn(`Permission ${permission} not found for role ${role}, allowing access anyway`);
    // Don't redirect, just allow access in cashier app
  }

  return children;
};

export default ProtectedRoute;
