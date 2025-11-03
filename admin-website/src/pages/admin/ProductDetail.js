import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiEdit, FiTrash2, FiSearch, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { productsAPI } from '../../services/api';

const Container = styled.div`
  padding: 24px;
  background: transparent;
`;

const HeaderSection = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 32px;
`;

const BackButton = styled.button`
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  
  &:hover {
    background: #f8fafc;
    border-color: #d97706;
  }
`;

const PageTitle = styled.h1`
  font-size: 24px;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
`;

const ProductDetailsSection = styled.div`
  background: white;
  border-radius: 16px;
  padding: 32px;
  margin-bottom: 24px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
`;

const ProductInfoRow = styled.div`
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 32px;
  margin-bottom: 32px;
  
  @media (max-width: 968px) {
    grid-template-columns: 1fr;
  }
`;

const ProductImageContainer = styled.div`
  width: 100%;
  max-width: 400px;
  height: 400px;
  border-radius: 16px;
  overflow: hidden;
  background: #f8fafc;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #e2e8f0;
`;

const ProductImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const ProductInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const ProductNameRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
`;

const ProductName = styled.h2`
  font-size: 28px;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
`;

const Tag = styled.span`
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  display: inline-block;
`;

const VegTag = styled(Tag)`
  background: #dcfce7;
  color: #16a34a;
  border: 1px solid #86efac;
`;

const NonVegTag = styled(Tag)`
  background: #fee2e2;
  color: #dc2626;
  border: 1px solid #fecaca;
`;

const CategoryTag = styled(Tag)`
  background: #dbeafe;
  color: #2563eb;
  border: 1px solid #93c5fd;
`;

const SectionTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  margin: 24px 0 12px 0;
`;

const DescriptionText = styled.p`
  font-size: 14px;
  color: #64748b;
  line-height: 1.7;
  margin: 0;
`;

const IngredientsList = styled.ul`
  font-size: 14px;
  color: #64748b;
  line-height: 1.8;
  margin: 0;
  padding-left: 20px;
  
  li {
    margin-bottom: 8px;
  }
`;

const BranchPricingSection = styled.div`
  background: white;
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
`;

const SearchFilterRow = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const SearchInput = styled.input`
  padding: 10px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  width: 250px;
  
  &:focus {
    outline: none;
    border-color: #d97706;
    box-shadow: 0 0 0 3px rgba(217, 119, 6, 0.1);
  }
`;

const FilterSelect = styled.select`
  padding: 10px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  background: white;
  cursor: pointer;
  
  &:focus {
    outline: none;
    border-color: #d97706;
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 24px;
`;

const TableHeader = styled.thead`
  background: #f8fafc;
`;

const TableHeaderRow = styled.tr``;

const TableHeaderCell = styled.th`
  padding: 14px 16px;
  text-align: left;
  font-size: 13px;
  font-weight: 600;
  color: #475569;
  border-bottom: 2px solid #e2e8f0;
`;

const TableBody = styled.tbody``;

const TableRow = styled.tr`
  border-bottom: 1px solid #e2e8f0;
  transition: background 0.2s ease;
  
  &:hover {
    background: #f8fafc;
  }
`;

const TableCell = styled.td`
  padding: 14px 16px;
  font-size: 14px;
  color: #64748b;
`;

const StatusBadge = styled.span`
  padding: 6px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  display: inline-block;
`;

const ActiveBadge = styled(StatusBadge)`
  background: #dcfce7;
  color: #16a34a;
`;

const InactiveBadge = styled(StatusBadge)`
  background: #fee2e2;
  color: #dc2626;
`;

const Pagination = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 24px;
`;

const PaginationInfo = styled.div`
  font-size: 14px;
  color: #64748b;
`;

const PaginationControls = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const PageButton = styled.button`
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  color: #64748b;
  transition: all 0.2s ease;
  
  &:hover:not(:disabled) {
    background: #f8fafc;
    border-color: #d97706;
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  
  &.active {
    background: #d97706;
    color: white;
    border-color: #d97706;
  }
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 32px;
`;

const ActionButton = styled.button`
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
  border: none;
`;

const DeleteButton = styled(ActionButton)`
  background: #dc2626;
  color: white;
  
  &:hover {
    background: #b91c1c;
    transform: translateY(-1px);
  }
`;

const EditButton = styled(ActionButton)`
  background: linear-gradient(135deg, #d97706 0%, #b45309 100%);
  color: white;
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 8px 25px rgba(217, 119, 6, 0.3);
  }
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 400px;
  font-size: 18px;
  color: #64748b;
`;

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [branchPricing, setBranchPricing] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    fetchProductDetail();
    // For now, using mock branch pricing data
    // In real app, fetch from API
    setBranchPricing([
      { id: 1, branch: 'Mr Baker Mülheim', price: '45.95', discount: '-', status: 'active' },
      { id: 2, branch: 'Mr Baker Essen Hauptbahnho', price: '45.95', discount: '-', status: 'active' },
      { id: 3, branch: 'Mr Baker Essen Kornmarkt', price: '45.95', discount: '-', status: 'active' },
      { id: 4, branch: 'Mr Baker Essen Steele', price: '45.95', discount: '12%', status: 'inactive' },
      { id: 5, branch: 'Mr Baker Duisburg', price: '45.95', discount: '12%', status: 'inactive' },
    ]);
  }, [id]);

  const fetchProductDetail = async () => {
    try {
      setLoading(true);
      const response = await productsAPI.getProducts();
      
      let productsList = [];
      if (response.data.data) {
        productsList = response.data.data;
      } else if (response.data.products) {
        productsList = response.data.products;
      } else if (Array.isArray(response.data)) {
        productsList = response.data;
      }
      
      // Normalize and find product
      const foundProduct = productsList.find(p => (p._id || p.id) === id);
      
      if (foundProduct) {
        const normalizedProduct = {
          ...foundProduct,
          id: foundProduct._id || foundProduct.id,
          category_name: typeof foundProduct.category === 'object' 
            ? foundProduct.category?.name 
            : (foundProduct.category_name || foundProduct.category),
          productType_name: typeof foundProduct.productType === 'object' 
            ? foundProduct.productType?.name 
            : (foundProduct.productType_name || foundProduct.productType),
          image: foundProduct.image || foundProduct.image_path || foundProduct.image_url,
        };
        setProduct(normalizedProduct);
      } else {
        alert('Product not found');
        navigate('/products');
      }
    } catch (error) {
      console.error('Error fetching product:', error);
      alert('Failed to load product details');
      navigate('/products');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete "${product.name}"?`)) {
      try {
        await productsAPI.deleteProduct(product.id);
        alert('Product deleted successfully!');
        navigate('/products');
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('Failed to delete product');
      }
    }
  };

  const handleEdit = () => {
    navigate('/products', { state: { editProductId: product.id } });
  };

  const filteredBranches = branchPricing.filter(branch => {
    const matchesSearch = branch.branch.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || branch.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredBranches.length / itemsPerPage);
  const paginatedBranches = filteredBranches.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  if (loading) {
    return (
      <Container>
        <LoadingContainer>Loading product details...</LoadingContainer>
      </Container>
    );
  }

  if (!product) {
    return (
      <Container>
        <LoadingContainer>Product not found</LoadingContainer>
      </Container>
    );
  }

  // Safely check if product is Veg - handle both string and object productType
  const productTypeStr = product.productType_name || 
                        (typeof product.productType === 'string' ? product.productType : 
                         (typeof product.productType === 'object' ? product.productType?.name : ''));
  const isVeg = productTypeStr?.toLowerCase() === 'veg';

  return (
    <Container>
      <HeaderSection>
        <BackButton onClick={() => navigate('/products')}>
          <FiArrowLeft size={20} />
        </BackButton>
        <PageTitle>{product.name}</PageTitle>
      </HeaderSection>

      <ProductDetailsSection>
        <ProductInfoRow>
          <ProductImageContainer>
            {product.image ? (
              <ProductImage
                src={product.image.startsWith('http') ? product.image : `http://localhost:5000${product.image}`}
                alt={product.name}
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            ) : (
              <div style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#64748b',
                fontSize: '48px'
              }}>
                📷
              </div>
            )}
          </ProductImageContainer>

          <ProductInfo>
            <ProductNameRow>
              <ProductName>{product.name}</ProductName>
              {productTypeStr ? (
                isVeg ? (
                  <VegTag>Veg</VegTag>
                ) : (
                  <NonVegTag>{productTypeStr}</NonVegTag>
                )
              ) : null}
              {product.category_name && (
                <CategoryTag>{product.category_name}</CategoryTag>
              )}
            </ProductNameRow>

            {product.description && (
              <>
                <SectionTitle>Descriptions</SectionTitle>
                <DescriptionText>{product.description}</DescriptionText>
              </>
            )}

            {product.ingIngredients && (
              <>
                <SectionTitle>Ingredients</SectionTitle>
                <IngredientsList>
                  {product.ingIngredients.split(',').map((ingredient, index) => (
                    <li key={index}>{ingredient.trim()}</li>
                  ))}
                </IngredientsList>
              </>
            )}
          </ProductInfo>
        </ProductInfoRow>
      </ProductDetailsSection>

      <BranchPricingSection>
        <SectionHeader>
          <SectionTitle style={{ margin: 0 }}>Branch Pricing & Availability</SectionTitle>
          <SearchFilterRow>
            <div style={{ position: 'relative' }}>
              <FiSearch 
                style={{ 
                  position: 'absolute', 
                  left: '12px', 
                  top: '50%', 
                  transform: 'translateY(-50%)',
                  color: '#9ca3af'
                }} 
                size={18}
              />
              <SearchInput
                type="text"
                placeholder="Search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ paddingLeft: '40px' }}
              />
            </div>
            <FilterSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </FilterSelect>
          </SearchFilterRow>
        </SectionHeader>

        <Table>
          <TableHeader>
            <TableHeaderRow>
              <TableHeaderCell>Branch</TableHeaderCell>
              <TableHeaderCell>Price</TableHeaderCell>
              <TableHeaderCell>Discount</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
            </TableHeaderRow>
          </TableHeader>
          <TableBody>
            {paginatedBranches.length > 0 ? (
              paginatedBranches.map((branch) => (
                <TableRow key={branch.id}>
                  <TableCell>{branch.branch}</TableCell>
                  <TableCell>{branch.price} €</TableCell>
                  <TableCell>{branch.discount}</TableCell>
                  <TableCell>
                    {branch.status === 'active' ? (
                      <ActiveBadge>Active</ActiveBadge>
                    ) : (
                      <InactiveBadge>Inactive</InactiveBadge>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan="4" style={{ textAlign: 'center', padding: '40px' }}>
                  No branches found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        {filteredBranches.length > 0 && (
          <Pagination>
            <PaginationInfo>
              Showing {(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, filteredBranches.length)} of {filteredBranches.length} Items
            </PaginationInfo>
            <PaginationControls>
              <PageButton
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                <FiChevronLeft />
              </PageButton>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                return (
                  <PageButton
                    key={pageNum}
                    className={currentPage === pageNum ? 'active' : ''}
                    onClick={() => setCurrentPage(pageNum)}
                  >
                    {pageNum}
                  </PageButton>
                );
              })}
              <PageButton
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                <FiChevronRight />
              </PageButton>
            </PaginationControls>
          </Pagination>
        )}
      </BranchPricingSection>

      <ActionButtons>
        <DeleteButton onClick={handleDelete}>
          <FiTrash2 />
          Delete
        </DeleteButton>
        <EditButton onClick={handleEdit}>
          <FiEdit />
          Edit
        </EditButton>
      </ActionButtons>
    </Container>
  );
};

export default ProductDetail;

