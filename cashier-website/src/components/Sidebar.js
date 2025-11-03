import React from 'react';
import { NavLink } from 'react-router-dom';
import styled from 'styled-components';
import { 
  FiShoppingCart,
  FiTrendingUp
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const SidebarContainer = styled.aside`
  position: fixed;
  left: 0;
  top: 0;
  height: 100vh;
  width: 280px;
  background: linear-gradient(180deg, #d97706 0%, #b45309 100%);
  color: white;
  z-index: 1000;
  overflow-y: auto;
  box-shadow: 4px 0 20px rgba(217, 119, 6, 0.3);
  border-right: 1px solid rgba(255, 255, 255, 0.2);
  pointer-events: auto;
`;

const SidebarHeader = styled.div`
  padding: 30px 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.1);
`;

const Logo = styled.h2`
  font-size: 20px;
  font-weight: 800;
  margin: 0;
  color: white;
  text-shadow: 0 2px 4px rgba(0,0,0,0.2);
  display: flex;
  align-items: center;
  gap: 8px;
  
  &::before {
    content: '🥖';
    font-size: 24px;
  }
`;

const Nav = styled.nav`
  padding: 20px 0;
  position: relative;
  z-index: 10;
`;

const NavItem = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 24px;
  color: rgba(255, 255, 255, 0.85);
  text-decoration: none;
  transition: all 0.2s ease;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  position: relative;
  z-index: 10;
  user-select: none;
  
  &:hover {
    background: rgba(255, 255, 255, 0.15);
    color: white;
  }
  
  &.active {
    background: rgba(255, 255, 255, 0.25);
    color: white;
    font-weight: 600;
    border-left: 4px solid white;
  }
  
  &:active {
    transform: scale(0.98);
  }
`;

const Sidebar = () => {
  const { user } = useAuth();
  
  return (
    <SidebarContainer>
      <SidebarHeader>
        <Logo>Cashier POS</Logo>
      </SidebarHeader>
      
      <Nav>
        <NavItem 
          to="/billing"
          end
          onClick={(e) => {
            console.log('Billing clicked');
          }}
        >
          <FiShoppingCart size={20} />
          Billing
        </NavItem>
        
        <NavItem 
          to="/sales"
          onClick={(e) => {
            console.log('Sales History clicked');
          }}
        >
          <FiTrendingUp size={20} />
          Sales History
        </NavItem>
      </Nav>
    </SidebarContainer>
  );
};

export default Sidebar;
