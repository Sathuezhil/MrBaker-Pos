import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FaCreditCard, FaPrint, FaCheckCircle } from 'react-icons/fa';
import { useCart } from '../context/CartContext';

const CheckoutContainer = styled.div`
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

const CheckoutContent = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  
  @media (max-width: 968px) {
    grid-template-columns: 1fr;
  }
`;

const FormSection = styled.div`
  background: white;
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  color: #1f2937;
  margin-bottom: 20px;
`;

const FormGroup = styled.div`
  margin-bottom: 20px;
`;

const Label = styled.label`
  display: block;
  font-size: 0.95rem;
  color: #64748b;
  margin-bottom: 8px;
  font-weight: 500;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 15px;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  font-size: 1rem;
  transition: all 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #d97706;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 12px 15px;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  font-size: 1rem;
  transition: all 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #d97706;
  }
`;

const OrderSummary = styled.div`
  background: white;
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  height: fit-content;
  position: sticky;
  top: 20px;
`;

const OrderItem = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 15px 0;
  border-bottom: 1px solid #e2e8f0;
  
  &:last-child {
    border-bottom: none;
  }
`;

const ItemInfo = styled.div`
  flex: 1;
`;

const ItemName = styled.p`
  color: #1f2937;
  font-weight: 500;
  margin-bottom: 5px;
`;

const ItemMeta = styled.p`
  color: #64748b;
  font-size: 0.9rem;
`;

const ItemTotal = styled.p`
  color: #d97706;
  font-weight: 700;
  font-size: 1.1rem;
`;

const PriceRow = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: ${props => props.bold ? '2px solid #d97706' : '1px solid #e2e8f0'};
  
  &:last-child {
    border-bottom: none;
  }
`;

const PriceLabel = styled.span`
  color: ${props => props.bold ? '#1f2937' : '#64748b'};
  font-weight: ${props => props.bold ? '700' : '500'};
  font-size: ${props => props.bold ? '1.2rem' : '1rem'};
`;

const PriceValue = styled.span`
  color: ${props => props.bold ? '#d97706' : '#1f2937'};
  font-weight: ${props => props.bold ? '800' : '600'};
  font-size: ${props => props.bold ? '1.5rem' : '1rem'};
`;

const PlaceOrderButton = styled.button`
  width: 100%;
  padding: 15px;
  background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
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
    box-shadow: 0 8px 20px rgba(34, 197, 94, 0.3);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }
`;

const SuccessMessage = styled.div`
  text-align: center;
  padding: 40px;
  background: white;
  border-radius: 20px;
  
  svg {
    font-size: 4rem;
    color: #22c55e;
    margin-bottom: 20px;
  }
  
  h2 {
    font-size: 2rem;
    color: #1f2937;
    margin-bottom: 15px;
  }
  
  p {
    color: #64748b;
    margin-bottom: 30px;
  }
`;

const PrintSection = styled.div`
  background: white;
  padding: 30px;
  border-radius: 20px;
  margin-top: 20px;
`;

const PrintButton = styled.button`
  width: 100%;
  padding: 12px;
  background: white;
  color: #d97706;
  border: 2px solid #d97706;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: #d97706;
    color: white;
  }
`;

function Checkout() {
  const { items, total, clearCart } = useCart();
  const navigate = useNavigate();
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [orderItems, setOrderItems] = useState([]);
  const [orderTotal, setOrderTotal] = useState(0);
  const [formData, setFormData] = useState({
    customerName: '',
    paymentMethod: 'cash'
  });

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePlaceOrder = () => {
    // Generate order number
    const orderNum = `ORD-${Date.now().toString().slice(-8)}`;
    setOrderNumber(orderNum);
    
    // Save items and total before clearing cart
    setOrderItems([...items]);
    setOrderTotal(total);
    
    // Simulate order placement
    setTimeout(() => {
      setOrderPlaced(true);
      clearCart();
    }, 1000);
  };

  const handlePrint = () => {
    const printContent = `
      <html>
        <head>
          <title>Bill - Mr. Baker's</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; }
            .header { text-align: center; margin-bottom: 30px; }
            .order-info { margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
            .total { font-weight: bold; font-size: 1.2em; }
            .footer { margin-top: 30px; text-align: center; color: #666; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🍞 Mr. Baker's</h1>
            <p>Fresh Baked Goods</p>
          </div>
          <div class="order-info">
            <p><strong>Order Number:</strong> ${orderNumber}</p>
            <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
            <p><strong>Customer:</strong> ${formData.customerName}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${orderItems.map(item => `
                <tr>
                  <td>${item.name || 'Product'}</td>
                  <td>${item.quantity || 1}</td>
                  <td>₹${(item.price || 0).toFixed(2)}</td>
                  <td>₹${((item.price || 0) * (item.quantity || 1)).toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <table>
            <tr>
              <td>Subtotal</td>
              <td style="text-align: right;">₹${orderTotal.toFixed(2)}</td>
            </tr>
            <tr>
              <td>Tax (8%)</td>
              <td style="text-align: right;">₹${(orderTotal * 0.08).toFixed(2)}</td>
            </tr>
            <tr class="total">
              <td>Total</td>
              <td style="text-align: right;">₹${(orderTotal * 1.08).toFixed(2)}</td>
            </tr>
          </table>
          <div class="footer">
            <p>Thank you for your purchase!</p>
            <p>Visit us again soon!</p>
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  if (orderPlaced) {
    return (
      <CheckoutContainer>
        <ContentWrapper>
          <PageTitle>Order Confirmed!</PageTitle>
          <SuccessMessage>
            <FaCheckCircle />
            <h2>Bill Generated!</h2>
            <p>Bill #{orderNumber} has been generated</p>
            
            <PrintButton onClick={handlePrint}>
              <FaPrint /> Print Bill
            </PrintButton>
            
            <PlaceOrderButton onClick={() => navigate('/products')} style={{background: '#d97706', marginTop: '20px'}}>
              Continue Shopping
            </PlaceOrderButton>
          </SuccessMessage>
        </ContentWrapper>
      </CheckoutContainer>
    );
  }

  if (items.length === 0) {
    return (
      <CheckoutContainer>
        <ContentWrapper>
          <PageTitle>Checkout</PageTitle>
          <SuccessMessage>
            <h2>Your cart is empty</h2>
            <p>Add some products to checkout!</p>
            <PlaceOrderButton onClick={() => navigate('/products')} style={{background: '#d97706'}}>
              Browse Products
            </PlaceOrderButton>
          </SuccessMessage>
        </ContentWrapper>
      </CheckoutContainer>
    );
  }

  return (
    <CheckoutContainer>
      <ContentWrapper>
        <PageTitle>Checkout</PageTitle>
        
        <CheckoutContent>
          <FormSection>
            <SectionTitle>Customer Details</SectionTitle>
            
            <FormGroup>
              <Label>Customer Name</Label>
              <Input
                type="text"
                name="customerName"
                placeholder="Enter customer name"
                value={formData.customerName}
                onChange={handleInputChange}
                required
              />
            </FormGroup>
            
            <FormGroup>
              <Label>Payment Method</Label>
              <Select
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleInputChange}
              >
                <option value="cash">Cash</option>
                <option value="card">Credit/Debit Card</option>
                <option value="upi">UPI</option>
                <option value="netbanking">Net Banking</option>
              </Select>
            </FormGroup>
          </FormSection>

          <OrderSummary>
            <SectionTitle>Order Summary</SectionTitle>
            
            {items.map((item) => (
              <OrderItem key={item._id}>
                <ItemInfo>
                  <ItemName>{item.name}</ItemName>
                  <ItemMeta>Qty: {item.quantity} × ₹{item.price}</ItemMeta>
                </ItemInfo>
                <ItemTotal>₹{item.price * item.quantity}</ItemTotal>
              </OrderItem>
            ))}
            
            <PriceRow>
              <PriceLabel>Subtotal</PriceLabel>
              <PriceValue>₹{total.toFixed(2)}</PriceValue>
            </PriceRow>
            
            <PriceRow>
              <PriceLabel>Tax (8%)</PriceLabel>
              <PriceValue>₹{(total * 0.08).toFixed(2)}</PriceValue>
            </PriceRow>
            
            <PriceRow bold>
              <PriceLabel bold>Total</PriceLabel>
              <PriceValue bold>₹{(total * 1.08).toFixed(2)}</PriceValue>
            </PriceRow>

            <PlaceOrderButton onClick={handlePlaceOrder} disabled={!formData.customerName}>
              <FaCreditCard /> Generate Bill
            </PlaceOrderButton>
          </OrderSummary>
        </CheckoutContent>
      </ContentWrapper>
    </CheckoutContainer>
  );
}

export default Checkout;

