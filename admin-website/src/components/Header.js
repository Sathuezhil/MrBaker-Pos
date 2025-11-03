import React from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FiLogOut, FiUser } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const HeaderContainer = styled.header`
  background: white;
  padding: 16px 24px;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const UserDetails = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: #64748b;
  font-size: 14px;
`;

const UserButton = styled.button`
  padding: 8px 12px;
  border-radius: 8px;
  border: none;
  background: ${props => props.logout ? '#fee2e2' : 'transparent'};
  color: ${props => props.logout ? '#dc2626' : '#64748b'};
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  transition: all 0.2s ease;
  
  &:hover {
    background: ${props => props.logout ? '#fecaca' : '#f8fafc'};
  }
`;

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <HeaderContainer>
      <div></div>
      <UserInfo>
        <UserDetails>
          <FiUser size={18} />
          <span>{user?.full_name || user?.username || 'Admin'} ({user?.role || 'admin'})</span>
        </UserDetails>
        <UserButton logout onClick={handleLogout}>
          <FiLogOut size={18} />
          Logout
        </UserButton>
      </UserInfo>
    </HeaderContainer>
  );
};

export default Header;
