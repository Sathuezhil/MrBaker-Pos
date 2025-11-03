import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { FaShoppingCart, FaSearch } from 'react-icons/fa';
import axios from 'axios';
import { useCart } from '../context/CartContext';

const ProductsContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #fef7ed 0%, #fef3c7 100%);
  padding: 40px 20px;
`;

const ContentWrapper = styled.div`
  max-width: 1400px;
  margin: 0 auto;
`;

const PageTitle = styled.h1`
  font-size: 3rem;
  font-weight: 800;
  color: #d97706;
  text-align: center;
  margin-bottom: 40px;
  
  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

const SearchBar = styled.div`
  max-width: 600px;
  margin: 0 auto 40px;
  position: relative;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 15px 50px 15px 20px;
  font-size: 1.1rem;
  border: 2px solid #d97706;
  border-radius: 50px;
  outline: none;
  transition: all 0.3s ease;
  
  &:focus {
    box-shadow: 0 0 20px rgba(217, 119, 6, 0.2);
  }
`;

const SearchIcon = styled(FaSearch)`
  position: absolute;
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
  color: #d97706;
  font-size: 1.2rem;
`;

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 30px;
  
  @media (max-width: 768px) {
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 20px;
  }
`;

const ProductCard = styled.div`
  background: white;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
  border: 1px solid #eef2f7;
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 6px 14px rgba(0, 0, 0, 0.12);
  }
`;

const ProductImage = styled.div`
  width: 100%;
  height: 180px;
  background: #fdf2d7;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-bottom: 1px solid #f1f5f9;

  img {
    max-width: 70%;
    max-height: 70%;
    object-fit: contain;
    display: block;
  }
`;

const ProductInfo = styled.div`
  padding: 14px 16px 16px 16px;
`;

const ProductName = styled.h3`
  font-size: 1rem;
  color: #0f172a;
  margin: 0 0 6px 0;
  font-weight: 700;
`;

const ProductDescription = styled.p`
  font-size: 0.85rem;
  color: #6b7280;
  margin: 0 0 4px 0;
`;

const ProductCode = styled.p`
  font-size: 0.8rem;
  color: #94a3b8;
  margin: 0 0 10px 0;
  font-weight: 500;
`;

const ProductPrice = styled.div`
  font-size: 1.1rem;
  color: #d97706;
  font-weight: 700;
`;

const Row = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const CategoryText = styled.div`
  font-size: 0.85rem;
  color: #6b7280;
`;

const DietBadge = styled.span`
  font-size: 0.7rem;
  color: ${props => props.variant === 'Veg' ? '#16a34a' : props.variant === 'Halal' ? '#0ea5e9' : '#ef4444'};
  background: ${
    props => props.variant === 'Veg' ? '#dcfce7' : props.variant === 'Halal' ? '#e0f2fe' : '#fee2e2'
  };
  border: 1px solid ${
    props => props.variant === 'Veg' ? '#86efac' : props.variant === 'Halal' ? '#93c5fd' : '#fecaca'
  };
  padding: 4px 10px;
  border-radius: 999px;
  font-weight: 600;
`;

const AddToCartButton = styled.button`
  width: 100%;
  padding: 12px;
  background: linear-gradient(135deg, #d97706 0%, #f59e0b 100%);
  color: white;
  border: none;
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
    transform: translateY(-2px);
    box-shadow: 0 4px 10px rgba(217, 119, 6, 0.3);
  }
  
  &:active {
    transform: translateY(0);
  }
`;

const LoadingMessage = styled.div`
  text-align: center;
  padding: 60px 20px;
  font-size: 1.2rem;
  color: #64748b;
`;

const ErrorMessage = styled.div`
  text-align: center;
  padding: 60px 20px;
  font-size: 1.2rem;
  color: #ef4444;
  background: white;
  border-radius: 20px;
  max-width: 600px;
  margin: 0 auto;
`;

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { addToCart } = useCart();

  useEffect(() => {
    fetchProducts();
  }, []);

  // Listen for branch changes
  useEffect(() => {
    const handleBranchChange = () => {
      fetchProducts();
    };
    
    // Listen to storage events (when branch is changed in another tab/window)
    window.addEventListener('storage', handleBranchChange);
    
    // Also listen to custom events (when branch is changed in same window)
    window.addEventListener('branchChanged', handleBranchChange);
    
    // Poll for branch changes in localStorage (fallback for same-window changes)
    const interval = setInterval(() => {
      const currentBranch = localStorage.getItem('selectedBranch');
      if (currentBranch !== localStorage.getItem('lastBranchChecked')) {
        localStorage.setItem('lastBranchChecked', currentBranch || '');
        fetchProducts();
      }
    }, 500);
    
    return () => {
      window.removeEventListener('storage', handleBranchChange);
      window.removeEventListener('branchChanged', handleBranchChange);
      clearInterval(interval);
    };
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      
      // Get selected branch ID
      const selectedBranchId = localStorage.getItem('selectedBranch');
      
      // Try multiple API endpoints
      let response;
      let productsList = [];
      
      // First try: /api/foods/:branchId endpoint
      if (selectedBranchId) {
        try {
          const url = `https://api.mr-bakers.com/api/foods/${selectedBranchId}`;
          console.log('Fetching products from:', url);
          response = await axios.get(url);
          console.log('Products response from /api/foods:', response.data);
        } catch (err) {
          console.warn('Failed to fetch from /api/foods, trying alternatives:', err.message);
          response = null;
        }
      }
      
      // Second try: /api/products with branch_id query parameter
      if (!response || !response.data) {
        try {
          let url = 'https://api.mr-bakers.com/api/products';
          if (selectedBranchId) {
            url += `?branch_id=${selectedBranchId}`;
          }
          console.log('Fetching products from:', url);
          response = await axios.get(url);
          console.log('Products response from /api/products:', response.data);
        } catch (err) {
          console.error('Failed to fetch from /api/products:', err.message);
          throw err;
        }
      }
      
      if (!response || !response.data) {
        throw new Error('No data received from API');
      }
      
      console.log('Final API response:', response.data);
      
      // Handle different response formats
      if (response.data.data && Array.isArray(response.data.data)) {
        productsList = response.data.data;
      } else if (response.data.products && Array.isArray(response.data.products)) {
        productsList = response.data.products;
      } else if (Array.isArray(response.data)) {
        productsList = response.data;
      } else if (response.data && typeof response.data === 'object') {
        // Try to find any array in the response
        const possibleArrays = Object.values(response.data).find(val => Array.isArray(val));
        if (possibleArrays) {
          productsList = possibleArrays;
        }
      }
      
      console.log('Extracted products list:', productsList.length, 'products');
      
      // Helper function to construct image URL
      const getImageUrl = (imagePath) => {
        if (!imagePath) return null;
        
        // If already a full URL, return as is
        if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
          return imagePath;
        }
        
        // If it starts with /uploads/, construct full URL with API base
        if (imagePath.startsWith('/uploads/')) {
          return `https://api.mr-bakers.com${imagePath}`;
        }
        
        // If it starts with /, it's a relative path - construct full URL
        if (imagePath.startsWith('/')) {
          return `https://api.mr-bakers.com${imagePath}`;
        }
        
        // If it contains 'uploads' in the path, construct full URL
        if (imagePath.includes('uploads')) {
          return `https://api.mr-bakers.com/${imagePath}`;
        }
        
        // Otherwise, assume it's a filename in uploads folder
        return `https://api.mr-bakers.com/uploads/${imagePath}`;
      };
      
      // Ensure all products have required fields with proper image URLs
      productsList = productsList.map((product, index) => {
        // Debug first product to see structure
        if (index === 0) {
          console.log('Sample product from API:', product);
        }
        
        // Get price from various possible fields and ensure it's a number
        const getPrice = () => {
          const priceFields = [
            product.price,
            product.unitPrice,
            product.unit_price,
            product.sellingPrice,
            product.salePrice,
            product.retailPrice,
            product.amount,
            product.cost
          ];
          
          for (const price of priceFields) {
            if (price !== undefined && price !== null) {
              const numPrice = typeof price === 'string' ? parseFloat(price) : price;
              if (!isNaN(numPrice) && numPrice > 0) {
                return numPrice;
              }
            }
          }
          return 0;
        };
        
        const finalPrice = getPrice();
        
        // Get image from various possible fields
        const rawImage = product.image || product.image_url || product.imageUrl || 
                        product.img || product.imagePath || product.photo || product.photo_url;
        
        // Construct proper image URL
        const imageUrl = getImageUrl(rawImage);
        
        // Get category name from object or string
        let categoryName = product.category_name;
        if (!categoryName && product.category) {
          if (typeof product.category === 'object') {
            categoryName = product.category.name || product.category.category_name || product.category.title;
          } else if (typeof product.category === 'string') {
            categoryName = product.category;
          }
        }
        
        const processedProduct = {
          ...product,
          _id: product._id || product.id,
          name: product.name || product.product_name || product.itemName || product.title || 'Unnamed Product',
          price: finalPrice,
          originalPrice: product.price || product.unitPrice || product.unit_price || 0, // Keep original for debugging
          image: imageUrl,
          image_url: imageUrl, // Keep both for compatibility
          shortDescription: product.shortDescription || product.description || product.short_description || '',
          description: product.description || product.shortDescription || product.short_description || '',
          sku: product.sku || product.priceCode || product.code || product.itemCode || product.productCode || product.barcode || '',
          category_name: categoryName || 'Uncategorized',
          category: product.category,
          food_type: product.food_type || product.foodType || product.food_type_name || product.dietType || 'Veg',
          quantity: product.quantity || product.stock || product.stock_quantity || 0
        };
        
        // Debug first product
        if (index === 0) {
          console.log('Processed product:', processedProduct);
        }
        
        return processedProduct;
      });
      
      console.log('Processed products:', productsList);
      setProducts(productsList);
      setError(null);
    } catch (err) {
      console.error('Error fetching products:', err);
      setError('Failed to load products. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (product) => {
    addToCart(product);
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (product.shortDescription && product.shortDescription.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <ProductsContainer>
      <ContentWrapper>
        <PageTitle>Our Products</PageTitle>
        
        <SearchBar>
          <SearchInput
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <SearchIcon />
        </SearchBar>

        {loading ? (
          <LoadingMessage>Loading products...</LoadingMessage>
        ) : error ? (
          <ErrorMessage>{error}</ErrorMessage>
        ) : (
          <ProductsGrid>
            {filteredProducts.map((product) => (
              <ProductCard key={product._id || product.id}>
                <ProductImage>
                  {product.image || product.image_url ? (
                    <img 
                      src={product.image || product.image_url} 
                      alt={product.name || 'Product'}
                      onError={(e) => {
                        // If image fails to load, show emoji instead
                        e.target.style.display = 'none';
                        e.target.parentElement.innerHTML = '🍞';
                      }}
                    />
                  ) : (
                    '🍞'
                  )}
                </ProductImage>
                <ProductInfo>
                  <Row>
                    <ProductName>{product.name}</ProductName>
                    <DietBadge variant={(product.food_type || product.foodType || '').trim() || 'Veg'}>
                      {(product.food_type || product.foodType || 'Veg').replace(/_/g, ' ')}
                    </DietBadge>
                  </Row>
                  <Row style={{ marginTop: '6px' }}>
                    <CategoryText>
                      {product.category_name || 
                       (typeof product.category === 'object' && product.category?.name) || 
                       (typeof product.category === 'string' ? product.category : null) || 
                       'Sandwiches'}
                    </CategoryText>
                  </Row>
                  {product.shortDescription && (
                    <ProductDescription>{product.shortDescription}</ProductDescription>
                  )}
                  <Row style={{ marginTop: '10px', marginBottom: '12px' }}>
                    <ProductPrice>₹{Number(product.price || 0).toFixed(2)}</ProductPrice>
                    {product.sku && <ProductCode>Code: {product.sku}</ProductCode>}
                  </Row>
                  <AddToCartButton onClick={() => handleAddToCart(product)}>
                    <FaShoppingCart /> Add to Cart
                  </AddToCartButton>
                </ProductInfo>
              </ProductCard>
            ))}
          </ProductsGrid>
        )}
      </ContentWrapper>
    </ProductsContainer>
  );
}

export default Products;

