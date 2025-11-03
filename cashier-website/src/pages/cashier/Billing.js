import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FiSearch, FiPlus, FiMinus, FiTrash2, FiCreditCard, FiPrinter } from 'react-icons/fi';
import { productsAPI, salesAPI, ordersAPI } from '../../services/api';
import jsPDF from 'jspdf';

const Container = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  width: 100%;
  height: 100%;
  min-height: calc(100vh - 150px);
`;

const LeftSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  border: 1px solid #e2e8f0;
  padding: 20px;
  overflow: hidden;
  min-height: 500px;
  height: 100%;
`;

const SearchSection = styled.div`
  background: transparent;
  padding: 0;
  border-radius: 0;
  box-shadow: none;
  border: none;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 16px;
  
  &:focus {
    outline: none;
    border-color: #d97706;
    box-shadow: 0 0 0 3px rgba(217, 119, 6, 0.1);
  }
`;

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
  overflow-y: auto;
  flex: 1;
  min-height: 0;
`;

const ProductCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
  cursor: pointer;
  text-align: center;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 25px rgba(0,0,0,0.15);
  }
`;

const ProductImage = styled.div`
  width: 80px;
  height: 80px;
  margin: 0 auto 12px;
  border-radius: 12px;
  overflow: hidden;
  background: #f8fafc;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #e2e8f0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const ProductName = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 16px;
`;

const ProductPrice = styled.div`
  font-size: 20px;
  font-weight: 700;
  color: #d97706;
`;

const ProductCategory = styled.div`
  font-size: 12px;
  color: #d97706;
  background: #fef3c7;
  padding: 4px 8px;
  border-radius: 4px;
  display: inline-block;
  font-weight: 500;
  margin-bottom: 8px;
`;

const ProductTypeTag = styled.div`
  font-size: 11px;
  color: #64748b;
  background: #f1f5f9;
  padding: 3px 8px;
  border-radius: 4px;
  display: inline-block;
  font-weight: 500;
  margin-left: 6px;
  border: 1px solid #e2e8f0;
`;

const ProductInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
`;

const CartSection = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  border: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  min-height: 500px;
  height: 100%;
  overflow: hidden;
`;

const CartHeader = styled.div`
  padding: 20px;
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
`;

const CartTitle = styled.h2`
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
`;

const CartItems = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0 20px;
`;

const CartItem = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
`;

const ItemInfo = styled.div`
  flex: 1;
`;

const ItemName = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
`;

const ItemPrice = styled.div`
  font-size: 12px;
  color: #666;
`;

const QuantityControls = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const QuantityButton = styled.button`
  width: 24px;
  height: 24px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #666;
  
  &:hover {
    background: #f5f5f5;
    color: #333;
  }
`;

const Quantity = styled.span`
  font-size: 14px;
  font-weight: 500;
  min-width: 20px;
  text-align: center;
`;

const RemoveButton = styled.button`
  background: none;
  border: none;
  color: #e74c3c;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  
  &:hover {
    background: #ffeaea;
  }
`;

const CartFooter = styled.div`
  padding: 20px;
  border-top: 1px solid #e2e8f0;
  background: #f8fafc;
`;

const TotalSection = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const TotalLabel = styled.span`
  font-size: 18px;
  font-weight: 600;
  color: #333;
`;

const TotalAmount = styled.span`
  font-size: 24px;
  font-weight: 700;
  color: #d97706;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 12px;
`;

const CheckoutButton = styled.button`
  flex: 1;
  background: linear-gradient(135deg, #059669 0%, #047857 100%);
  color: white;
  border: none;
  padding: 14px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(5, 150, 105, 0.3);
  }
  
  &:disabled {
    background: #9ca3af;
    cursor: not-allowed;
    transform: none;
  }
`;

const PrintButton = styled.button`
  background: #3b82f6;
  color: white;
  border: none;
  padding: 14px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;
  
  &:hover {
    background: #2563eb;
    transform: translateY(-2px);
  }
`;

const EmptyCart = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #666;
`;

const Billing = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch products from backend
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      
      // Get logged-in user's branch_id (handle different field names)
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      
      // Also check localStorage for branch_id (saved during login)
      const savedBranchId = localStorage.getItem('branch_id');
      
      console.log('👤 User data:', user);
      
      // Try multiple ways to get branch_id
      const branchId = savedBranchId ||
                       user?.branch_id || 
                       user?.branchId || 
                       user?.branch?._id || 
                       user?.branch?.id ||
                       user?.branchId?.toString();
      
      if (!branchId) {
        console.error('⚠️ No branch_id found for user:', user);
        console.error('Available user fields:', Object.keys(user || {}));
        setProducts([]);
        setLoading(false);
        alert('Branch ID not found. Please contact administrator.');
        return;
      }
      
      console.log('✅ Branch ID found:', branchId);
      console.log('🔄 Fetching products for branch:', branchId);
      console.log('📡 API URL: https://api.mr-bakers.com/api/foods/' + branchId);
      
      // Fetch products using branch_id - productsAPI will use /api/foods/{branchId}
      let response = await productsAPI.getProducts({ branch_id: branchId, _t: Date.now() });
      
      // Handle different response formats
      let productsList = [];
      
      console.log('Response data:', response.data);
      
      if (response.data?.data && Array.isArray(response.data.data)) {
        productsList = response.data.data;
      } else if (response.data?.products && Array.isArray(response.data.products)) {
        productsList = response.data.products;
      } else if (Array.isArray(response.data)) {
        productsList = response.data;
      } else if (response.data && typeof response.data === 'object') {
        // Try to find any array in the response
        const keys = Object.keys(response.data);
        for (const key of keys) {
          if (Array.isArray(response.data[key])) {
            productsList = response.data[key];
            break;
          }
        }
      }
      
      // If branch endpoint returned nothing, fallback to all products
      if (!productsList || productsList.length === 0) {
        console.warn('No products from branch endpoint, falling back to /api/products');
        response = await productsAPI.getProducts({ _t: Date.now() });
        if (response.data?.data && Array.isArray(response.data.data)) {
          productsList = response.data.data;
        } else if (response.data?.products && Array.isArray(response.data.products)) {
          productsList = response.data.products;
        } else if (Array.isArray(response.data)) {
          productsList = response.data;
        }
      }

      // Filter products by branch_id if branch_id is in product data
      if (branchId && productsList.length > 0) {
        productsList = productsList.filter(product => {
          const productBranchId = product.branch_id || product.branchId || product.branch?._id || product.branch?.id;
          // If product has branch_id, filter by it; otherwise include (for branch-specific endpoint results)
          return !productBranchId || productBranchId.toString() === branchId.toString();
        });
      }

      // Normalize all product fields like admin system
      productsList = productsList.map(product => {
        const normalized = { ...product };
        normalized.id = product._id || product.id;
        normalized.name = product.name || product.productName || product.title || 'Unnamed Product';
        normalized.price = parseFloat(
          product.price ?? product.unitPrice ?? product.sellingPrice ?? 0
        );
        normalized.category = typeof product.category === 'object'
          ? (product.category?.name || product.category_name || 'Uncategorized')
          : (product.category || product.category_name || 'Uncategorized');
        normalized.category_name = typeof product.category === 'object'
          ? (product.category?.name || product.category_name || 'Uncategorized')
          : (product.category_name || product.category || 'Uncategorized');
        const pType = product.productType || product.productType_name || product.foodType;
        normalized.productType = typeof pType === 'object' ? (pType?.name || '') : (pType || '');
        normalized.productType_name = normalized.productType;
        normalized.image_path = product.image || product.image_path || product.image_url || product.imagePath;
        normalized.image_url = normalized.image_path;
        // Store branch_id for reference
        normalized.branch_id = branchId;
        return normalized;
      });
      
      console.log('📦 Products fetched for branch:', productsList.length);
      if (productsList.length > 0) {
        console.log('✅ Sample product:', productsList[0]);
      } else {
        console.warn('⚠️ No products found for branch:', branchId);
      }
      setProducts(productsList);
    } catch (error) {
      console.error('Error fetching products:', error);
      console.error('Error details:', error.response?.data);
      setProducts([]);
      // Don't show alert, just log the error
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product => {
    if (!product || !product.name) return false;
    return product.name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
      updateCartQuantity(product.id, existingItem.quantity + 1);
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const updateCartQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      setCart(cart.map(item => 
        item.id === productId ? { ...item, quantity } : item
      ));
    }
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  const handlePrint = () => {
    if (cart.length === 0) return;
    
    const doc = new jsPDF();
    const margin = 20;
    let yPos = margin;
    
    // Store name
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('SE Bakers', 105, yPos, { align: 'center' });
    yPos += 10;
    
    // Store address
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('123 Main Street, City, State 12345', 105, yPos, { align: 'center' });
    yPos += 5;
    doc.text('Phone: +1 (555) 123-4567', 105, yPos, { align: 'center' });
    yPos += 10;
    
    // Line
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, yPos, 190, yPos);
    yPos += 10;
    
    // Receipt title
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('RECEIPT', 105, yPos, { align: 'center' });
    yPos += 10;
    
    // Date and time
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Date: ${new Date().toLocaleDateString()}`, margin, yPos);
    doc.text(`Time: ${new Date().toLocaleTimeString()}`, 160, yPos);
    yPos += 10;
    
    // Line
    doc.line(margin, yPos, 190, yPos);
    yPos += 10;
    
    // Items
    doc.setFont('helvetica', 'bold');
    doc.text('Item', margin, yPos);
    doc.text('Qty', 140, yPos);
    doc.text('Total', 160, yPos);
    yPos += 8;
    doc.line(margin, yPos, 190, yPos);
    yPos += 5;
    
    // Item details
    doc.setFont('helvetica', 'normal');
    cart.forEach(item => {
      doc.setFontSize(10);
      doc.text(item.name, margin, yPos);
      yPos += 5;
      doc.setFontSize(9);
      doc.text(`$${item.price.toFixed(2)} x ${item.quantity}`, margin + 5, yPos);
      doc.text(`${item.quantity}`, 140, yPos);
      doc.text(`$${(item.price * item.quantity).toFixed(2)}`, 160, yPos);
      yPos += 8;
    });
    
    yPos += 5;
    doc.line(margin, yPos, 190, yPos);
    yPos += 8;
    
    // Total
    const total = getCartTotal();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('TOTAL:', 140, yPos);
    doc.text(`$${total.toFixed(2)}`, 170, yPos);
    yPos += 15;
    
    // Footer
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.line(margin, yPos, 190, yPos);
    yPos += 10;
    doc.text('Thank you for your business!', 105, yPos, { align: 'center' });
    yPos += 5;
    doc.text('Visit us again!', 105, yPos, { align: 'center' });
    
    // Save PDF
    doc.save(`receipt-${Date.now()}.pdf`);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert('Cart is empty. Please add products to checkout.');
      return;
    }
    
    setIsProcessing(true);
    try {
      // Prepare sale data with current cart
      const validItems = cart.filter(item => item && item.id && item.quantity && item.quantity > 0);

      if (validItems.length === 0) {
        alert('No valid items in cart');
        setIsProcessing(false);
        return;
      }

      const totalAmount = validItems.reduce((total, item) => total + (item.price * item.quantity), 0);
      
      // Get logged-in user and branch_id
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      const branchId = localStorage.getItem('branch_id') || 
                       user?.branch_id || 
                       user?.branchId || 
                       user?.branch?._id || 
                       user?.branch?.id;

      if (!branchId) {
        alert('Branch ID not found. Please login again.');
        setIsProcessing(false);
        return;
      }

      // Build order payload for production API - ensure correct format
      const orderItems = validItems.map(item => ({
        productId: item.id || item._id,
        name: item.name || 'Unknown Product',
        quantity: parseInt(item.quantity) || 1,
        unitPrice: parseFloat(item.price) || 0,
        totalPrice: parseFloat((item.price * item.quantity).toFixed(2))
      }));

      const orderPayload = {
        branchId: branchId.toString(),
        items: orderItems,
        subtotal: parseFloat(totalAmount.toFixed(2)),
        tax: 0,
        discount: 0,
        total: parseFloat(totalAmount.toFixed(2)),
        paymentMethod: 'cash',
        customer: { name: 'Walk-in Customer' },
        status: 'completed'
      };

      console.log('📦 Creating order...');
      console.log('📍 Branch ID:', branchId);
      console.log('🛒 Order payload:', JSON.stringify(orderPayload, null, 2));

      // Send to production Orders API
      const response = await ordersAPI.createOrder(orderPayload);
      
      console.log('✅ Order response:', response.data);
      
      // Show success message
      alert(`Order created successfully!\nOrder ID: ${response.data?.data?._id || response.data?._id || 'N/A'}\nTotal: $${totalAmount.toFixed(2)}`);
      
      // Sale completed - clear cart and refresh
      setCart([]); // Clear the cart after successful sale
      setSearchTerm(''); // Clear search
      
      // Refresh products to update stock
      fetchProducts();
    } catch (error) {
      console.error('❌ Error creating order:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      
      // Show detailed error message
      let errorMessage = 'Failed to create order';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      alert(`Order failed: ${errorMessage}\n\nPlease try again.`);
      
      // Don't clear cart on error, let user retry
      setIsProcessing(false);
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', minHeight: '500px' }}>
      <Container>
        <LeftSection>
        <SearchSection>
          <SearchInput
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </SearchSection>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
            Loading products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
            {products.length === 0 ? 'No products available' : 'No products found matching your search'}
          </div>
        ) : (
          <ProductsGrid>
            {filteredProducts.map((product) => (
          <ProductCard key={product.id} onClick={() => addToCart(product)}>
            <ProductImage>
              {(product.image_path || product.image_url || product.image) ? (
                <img 
                  src={
                    (product.image_path || product.image_url || product.image)?.startsWith('http') 
                      ? (product.image_path || product.image_url || product.image)
                      : `https://api.mr-bakers.com${product.image_path || product.image_url || product.image || ''}`
                  } 
                  alt={product.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    borderRadius: '10px'
                  }}
                  onError={(e) => {
                    e.target.style.display = 'none';
                    const placeholder = e.target.parentElement.querySelector('.image-placeholder');
                    if (placeholder) {
                      placeholder.style.display = 'flex';
                    }
                  }}
                />
              ) : null}
              <div 
                className="image-placeholder"
                style={{ 
                  display: (product.image_path || product.image_url || product.image) ? 'none' : 'flex', 
                  flexDirection: 'column',
                  fontSize: '28px',
                  color: '#64748b',
                  width: '100%',
                  height: '100%',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#f8fafc',
                  borderRadius: '12px',
                  border: '2px dashed #cbd5e1'
                }}
              >
                <div style={{ fontSize: '32px', marginBottom: '4px' }}>📷</div>
                <div style={{ fontSize: '10px', fontWeight: '500' }}>No Image</div>
              </div>
            </ProductImage>
            <ProductName>{product.name}</ProductName>
            <ProductInfo>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
                <ProductCategory>
                  {typeof product.category === 'object' 
                    ? (product.category?.name || product.category_name || 'Uncategorized')
                    : (product.category || product.category_name || 'Uncategorized')}
                </ProductCategory>
                {product.productType && product.productType.trim() && (
                  <ProductTypeTag>
                    {product.productType}
                  </ProductTypeTag>
                )}
              </div>
              <ProductPrice>${(product.price || 0).toFixed(2)}</ProductPrice>
            </ProductInfo>
          </ProductCard>
        ))}
          </ProductsGrid>
        )}
      </LeftSection>

      <CartSection>
        <CartHeader>
          <CartTitle>Current Order ({cart.length} items)</CartTitle>
        </CartHeader>
        
        {cart.length === 0 ? (
          <EmptyCart>
            <p>Your cart is empty</p>
            <p>Add products to get started</p>
          </EmptyCart>
        ) : (
          <>
            <CartItems>
              {cart.map((item) => (
                <CartItem key={item.id}>
                  <ItemInfo>
                    <ItemName>{item.name}</ItemName>
                    <ItemPrice>${item.price.toFixed(2)} each</ItemPrice>
                  </ItemInfo>
                  
                  <QuantityControls>
                    <QuantityButton 
                      onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                    >
                      <FiMinus size={12} />
                    </QuantityButton>
                    <Quantity>{item.quantity}</Quantity>
                    <QuantityButton 
                      onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                    >
                      <FiPlus size={12} />
                    </QuantityButton>
                  </QuantityControls>
                  
                  <RemoveButton onClick={() => removeFromCart(item.id)}>
                    <FiTrash2 size={14} />
                  </RemoveButton>
                </CartItem>
              ))}
            </CartItems>
            
            <CartFooter>
              <TotalSection>
                <TotalLabel>Total:</TotalLabel>
                <TotalAmount>${getCartTotal().toFixed(2)}</TotalAmount>
              </TotalSection>
              
              <ActionButtons>
                <CheckoutButton 
                  onClick={handleCheckout}
                  disabled={isProcessing}
                >
                  <FiCreditCard />
                  {isProcessing ? 'Processing...' : 'Checkout'}
                </CheckoutButton>
                <PrintButton onClick={handlePrint}>
                  <FiPrinter />
                  Print
                </PrintButton>
              </ActionButtons>
            </CartFooter>
          </>
        )}
      </CartSection>
      </Container>
    </div>
  );
};

export default Billing;
