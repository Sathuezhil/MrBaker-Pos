import React from 'react';
import styled from 'styled-components';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import { POSProvider } from './context/POSContext';
import { AuthProvider, useAuth } from './context/AuthContext';

// Cashier Pages
import Billing from './pages/cashier/Billing';
import SalesHistory from './pages/cashier/SalesHistory';

const AppContainer = styled.div`
  display: flex;
  height: 100vh;
  background: linear-gradient(135deg, #fef7ed 0%, #fef3c7 100%);
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: radial-gradient(circle at 20% 80%, rgba(217, 119, 6, 0.1) 0%, transparent 50%),
                radial-gradient(circle at 80% 20%, rgba(180, 83, 9, 0.1) 0%, transparent 50%);
    pointer-events: none;
  }
`;

const MainContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: 280px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-left: 1px solid rgba(217, 119, 6, 0.2);
  position: relative;
  z-index: 1;
`;

const ContentArea = styled.div`
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  overflow-x: hidden;
  background: transparent;
  position: relative;
`;

const AppContent = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px',
        color: '#64748b',
        background: 'linear-gradient(135deg, #fef7ed 0%, #fef3c7 100%)'
      }}>
        <div style={{
          background: 'white',
          padding: '20px 40px',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          Loading...
        </div>
      </div>
    );
  }

  // Show login if not authenticated
  if (!isAuthenticated) {
    return <Login />;
  }

  // If authenticated, show cashier dashboard
  return (
    <AppContainer>
      <Sidebar />
      <MainContent>
        <Header />
        <ContentArea>
          <Routes>
            <Route path="/billing" element={
              <ProtectedRoute permission="process_sales">
                <Billing />
              </ProtectedRoute>
            } />
            <Route path="/sales" element={
              <ProtectedRoute permission="view_sales">
                <SalesHistory />
              </ProtectedRoute>
            } />
            
            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/billing" replace />} />
            <Route path="*" element={<Navigate to="/billing" replace />} />
          </Routes>
        </ContentArea>
      </MainContent>
    </AppContainer>
  );
};

function App() {
  return (
    <AuthProvider>
      <POSProvider>
        <Router>
          <AppContent />
        </Router>
      </POSProvider>
    </AuthProvider>
  );
}

export default App;
