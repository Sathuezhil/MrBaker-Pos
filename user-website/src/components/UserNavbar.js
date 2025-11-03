import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { FaHome, FaInfoCircle, FaShoppingBag, FaShoppingCart, FaMapMarkerAlt } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import axios from 'axios';

const Navbar = styled.nav`
  background: white;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 15px 0;
  position: sticky;
  top: 0;
  z-index: 1000;
`;

const NavContainer = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Logo = styled(Link)`
  font-size: 1.8rem;
  font-weight: 800;
  color: #d97706;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 10px;
  
  &:hover {
    color: #f59e0b;
  }
`;

const NavLinks = styled.div`
  display: flex;
  gap: 30px;
  align-items: center;
  
  @media (max-width: 768px) {
    gap: 15px;
  }
`;

const NavLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 8px;
  color: ${props => props.active ? '#d97706' : '#64748b'};
  text-decoration: none;
  font-weight: ${props => props.active ? '600' : '500'};
  font-size: 1rem;
  padding: 8px 15px;
  border-radius: 8px;
  transition: all 0.3s ease;
  position: relative;
  
  ${props => props.active && `
    background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  `}
  
  &:hover {
    color: #d97706;
    background: #fef3c7;
  }
  
  @media (max-width: 768px) {
    font-size: 0.9rem;
    padding: 8px 10px;
    
    span {
      display: none;
    }
  }
`;

const CartBadge = styled.span`
  position: absolute;
  top: -5px;
  right: 5px;
  background: #ef4444;
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  font-weight: 600;
`;

const BranchSelector = styled.select`
  padding: 8px 35px 8px 12px;
  border: 2px solid #d97706;
  border-radius: 8px;
  font-size: 0.95rem;
  font-weight: 500;
  color: #1f2937;
  background: white;
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23d97706' d='M6 9L1 4h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: #f59e0b;
    box-shadow: 0 0 10px rgba(217, 119, 6, 0.1);
  }
  
  &:focus {
    outline: none;
    border-color: #f59e0b;
    box-shadow: 0 0 15px rgba(217, 119, 6, 0.2);
  }
  
  @media (max-width: 768px) {
    font-size: 0.85rem;
    padding: 6px 30px 6px 10px;
  }
`;

const BranchIcon = styled(FaMapMarkerAlt)`
  color: #d97706;
  font-size: 1rem;
`;

function UserNavbar() {
  const location = useLocation();
  const { itemCount } = useCart();
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');

  useEffect(() => {
    fetchBranches();
    
    // Load selected branch from localStorage
    const savedBranch = localStorage.getItem('selectedBranch');
    if (savedBranch) {
      setSelectedBranch(savedBranch);
    }
  }, []);

  const fetchBranches = async () => {
    try {
      const response = await axios.get('https://api.mr-bakers.com/api/branch');
      const branchList = response.data.data || [];
      setBranches(branchList);
      
      // Auto-select first branch if none selected
      if (!localStorage.getItem('selectedBranch') && branchList.length > 0) {
        setSelectedBranch(branchList[0]._id);
        localStorage.setItem('selectedBranch', branchList[0]._id);
      }
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  };

  const handleBranchChange = (e) => {
    const branchId = e.target.value;
    setSelectedBranch(branchId);
    localStorage.setItem('selectedBranch', branchId);
    
    // Trigger custom event to notify other components in same window
    window.dispatchEvent(new CustomEvent('branchChanged'));
    
    // Also trigger storage event for cross-tab communication
    window.dispatchEvent(new Event('storage'));
    
    // Clear cart when branch changes (optional - you can remove this if you want to keep cart)
    // localStorage.removeItem('user_cart');
  };

  return (
    <Navbar>
      <NavContainer>
        <Logo to="/">
          🍞 Mr. Baker's
        </Logo>
        <NavLinks>
          {branches.length > 0 && (
            <BranchSelector value={selectedBranch} onChange={handleBranchChange}>
              {branches.map(branch => (
                <option key={branch._id} value={branch._id}>
                  {branch.name} - {branch.location}
                </option>
              ))}
            </BranchSelector>
          )}
          <NavLink to="/" active={location.pathname === '/'}>
            <FaHome />
            <span>Home</span>
          </NavLink>
          <NavLink to="/products" active={location.pathname === '/products'}>
            <FaShoppingBag />
            <span>Products</span>
          </NavLink>
          <NavLink to="/about" active={location.pathname === '/about'}>
            <FaInfoCircle />
            <span>About</span>
          </NavLink>
          <NavLink to="/cart" active={location.pathname === '/cart'}>
            <FaShoppingCart />
            {itemCount > 0 && <CartBadge>{itemCount}</CartBadge>}
            <span>Cart</span>
          </NavLink>
        </NavLinks>
      </NavContainer>
    </Navbar>
  );
}

export default UserNavbar;

