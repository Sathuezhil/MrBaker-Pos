import React from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FaTrash, FaPlus, FaMinus, FaShoppingBag } from 'react-icons/fa';
import { useCart } from '../context/CartContext';

const CartContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #fef7ed 0%, #fef3c7 100%);
  padding: 40px 20px;
`;

const ContentWrapper = styled.div`
  max-width: 1200px;
  margin: 0 auto;
`;

const PageTitle = styled.h1`
  font-size: 2.5rem;
  font-weight: 800;
  color: #d97706;
  margin-bottom: 30px;
  
  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const CartContent = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 30px;
  
  @media (max-width: 968px) {
    grid-template-columns: 1fr;
  }
`;

const CartItems = styled.div`
  background: white;
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

const EmptyCart = styled.div`
  text-align: center;
  padding: 60px 20px;
  
  svg {
    font-size: 4rem;
    color: #cbd5e1;
    margin-bottom: 20px;
  }
  
  h3 {
    font-size: 1.5rem;
    color: #64748b;
    margin-bottom: 20px;
  }
  
  p {
    color: #94a3b8;
    margin-bottom: 30px;
  }
`;

const CartItem = styled.div`
  display: flex;
  align-items: center;
  padding: 20px 0;
  border-bottom: 1px solid #e2e8f0;
  
  &:last-child {
    border-bottom: none;
  }
`;

const ItemImage = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 10px;
  background: ${props => props.image ? `url(${props.image})` : 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)'};
  background-size: cover;
  background-position: center;
  margin-right: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  color: #d97706;
`;

const ItemDetails = styled.div`
  flex: 1;
`;

const ItemName = styled.h3`
  font-size: 1.1rem;
  color: #1f2937;
  margin-bottom: 5px;
  font-weight: 600;
`;

const ItemPrice = styled.p`
  font-size: 1rem;
  color: #d97706;
  font-weight: 700;
`;

const QuantityControls = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
  margin-right: 20px;
`;

const QuantityButton = styled.button`
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 2px solid #d97706;
  background: white;
  color: #d97706;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: #d97706;
    color: white;
  }
`;

const Quantity = styled.span`
  font-size: 1.1rem;
  font-weight: 600;
  color: #1f2937;
  min-width: 30px;
  text-align: center;
`;

const ItemTotal = styled.div`
  font-size: 1.2rem;
  font-weight: 700;
  color: #1f2937;
  margin-right: 20px;
`;

const RemoveButton = styled.button`
  width: 40px;
  height: 40px;
  border-radius: 10px;
  border: none;
  background: #fee2e2;
  color: #ef4444;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: #ef4444;
    color: white;
  }
`;

const Summary = styled.div`
  background: white;
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  height: fit-content;
  position: sticky;
  top: 20px;
`;

const SummaryTitle = styled.h2`
  font-size: 1.5rem;
  color: #1f2937;
  margin-bottom: 20px;
`;

const SummaryRow = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: ${props => props.bold ? 'none' : '1px solid #e2e8f0'};
  
  &:last-child {
    border-bottom: none;
  }
`;

const SummaryLabel = styled.span`
  color: ${props => props.bold ? '#1f2937' : '#64748b'};
  font-weight: ${props => props.bold ? '700' : '500'};
  font-size: ${props => props.bold ? '1.2rem' : '1rem'};
`;

const SummaryValue = styled.span`
  color: ${props => props.bold ? '#d97706' : '#1f2937'};
  font-weight: ${props => props.bold ? '800' : '600'};
  font-size: ${props => props.bold ? '1.5rem' : '1rem'};
`;

const CheckoutButton = styled.button`
  width: 100%;
  padding: 15px;
  background: linear-gradient(135deg, #d97706 0%, #f59e0b 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 1.1rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  cursor: pointer;
  margin-top: 20px;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(217, 119, 6, 0.3);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }
`;

function Cart() {
  const { items, total, updateQuantity, removeFromCart, itemCount } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <CartContainer>
        <ContentWrapper>
          <PageTitle>Your Cart</PageTitle>
          <EmptyCart>
            <FaShoppingBag />
            <h3>Your cart is empty</h3>
            <p>Add some products to get started!</p>
            <CheckoutButton onClick={() => navigate('/products')}>
              Browse Products
            </CheckoutButton>
          </EmptyCart>
        </ContentWrapper>
      </CartContainer>
    );
  }

  return (
    <CartContainer>
      <ContentWrapper>
        <PageTitle>Your Cart ({itemCount} items)</PageTitle>
        
        <CartContent>
          <CartItems>
            {items.map((item) => (
              <CartItem key={item._id}>
                <ItemImage image={item.image}>
                  {!item.image && '🍞'}
                </ItemImage>
                <ItemDetails>
                  <ItemName>{item.name}</ItemName>
                  <ItemPrice>₹{item.price} each</ItemPrice>
                </ItemDetails>
                <QuantityControls>
                  <QuantityButton onClick={() => updateQuantity(item._id, item.quantity - 1)}>
                    <FaMinus />
                  </QuantityButton>
                  <Quantity>{item.quantity}</Quantity>
                  <QuantityButton onClick={() => updateQuantity(item._id, item.quantity + 1)}>
                    <FaPlus />
                  </QuantityButton>
                </QuantityControls>
                <ItemTotal>₹{item.price * item.quantity}</ItemTotal>
                <RemoveButton onClick={() => removeFromCart(item._id)}>
                  <FaTrash />
                </RemoveButton>
              </CartItem>
            ))}
          </CartItems>

          <Summary>
            <SummaryTitle>Bill Summary</SummaryTitle>
            
            <SummaryRow>
              <SummaryLabel>Subtotal</SummaryLabel>
              <SummaryValue>₹{total.toFixed(2)}</SummaryValue>
            </SummaryRow>
            
            <SummaryRow>
              <SummaryLabel>Tax (8%)</SummaryLabel>
              <SummaryValue>₹{(total * 0.08).toFixed(2)}</SummaryValue>
            </SummaryRow>
            
            <SummaryRow bold>
              <SummaryLabel bold>Total</SummaryLabel>
              <SummaryValue bold>₹{(total * 1.08).toFixed(2)}</SummaryValue>
            </SummaryRow>

            <CheckoutButton onClick={() => navigate('/checkout')}>
              <FaShoppingBag /> Generate Bill
            </CheckoutButton>
          </Summary>
        </CartContent>
      </ContentWrapper>
    </CartContainer>
  );
}

export default Cart;

