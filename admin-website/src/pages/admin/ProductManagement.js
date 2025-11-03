import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate, useLocation } from 'react-router-dom';
import { FiPlus, FiEdit, FiTrash2, FiSearch, FiFilter, FiX, FiSave, FiUpload } from 'react-icons/fi';
import { productsAPI, uploadAPI, categoriesAPI } from '../../services/api';

const Container = styled.div`
  padding: 24px;
  background: transparent;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
`;

const Title = styled.h1`
  font-size: 28px;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
`;

const AddButton = styled.button`
  background: linear-gradient(135deg, #d97706 0%, #b45309 100%);
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(217, 119, 6, 0.3);
  }
`;

const FiltersSection = styled.div`
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  border: 1px solid #e2e8f0;
`;

const SearchInput = styled.input`
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  
  &:focus {
    outline: none;
    border-color: #d97706;
    box-shadow: 0 0 0 3px rgba(217, 119, 6, 0.1);
  }
`;

const FilterSelect = styled.select`
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  background: white;
  
  &:focus {
    outline: none;
    border-color: #d97706;
  }
`;

const ProductsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
`;

const ProductCard = styled.div`
  background: white;
  border-radius: 16px;
  padding: 0;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  border: 1px solid #e5e7eb;
  transition: all 0.3s ease;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 20px rgba(0,0,0,0.12);
  }
`;

const ProductImage = styled.div`
  width: 100%;
  height: 220px;
  overflow: hidden;
  background: #fefce8;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const ProductHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
`;

const ProductInfoSection = styled.div`
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const ProductName = styled.h3`
  font-size: 18px;
  font-weight: 700;
  color: #000000;
  margin: 0;
  line-height: 1.3;
`;

const ProductCategory = styled.div`
  font-size: 13px;
  color: #9ca3af;
  font-weight: 400;
  margin-top: 4px;
`;

const ProductTypeTag = styled.div`
  font-size: 11px;
  color: #6b7280;
  background: #f9fafb;
  padding: 4px 12px;
  border-radius: 16px;
  display: inline-block;
  font-weight: 400;
  border: 1px solid #e5e7eb;
  margin-left: 8px;
`;

const ProductNameRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
`;

const ProductPrice = styled.div`
  font-size: 18px;
  font-weight: 700;
  color: #d97706;
  margin-top: 8px;
`;

const ProductStock = styled.div`
  font-size: 14px;
  color: #64748b;
  margin-bottom: 8px;
`;

const ProductDescription = styled.div`
  font-size: 13px;
  color: #64748b;
  margin-bottom: 12px;
  text-align: center;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const ProductDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 12px;
  font-size: 12px;
  color: #64748b;
`;

const ProductDetailRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const ProductActions = styled.div`
  display: flex;
  gap: 8px;
`;

const ActionButton = styled.button`
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
  transition: all 0.2s ease;
  
  &:hover {
    background: #f8fafc;
  }
`;

const EditButton = styled(ActionButton)`
  color: #3b82f6;
  border-color: #3b82f6;
  
  &:hover {
    background: #eff6ff;
  }
`;

const DeleteButton = styled(ActionButton)`
  color: #dc2626;
  border-color: #dc2626;
  
  &:hover {
    background: #fef2f2;
  }
`;

const Modal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: white;
  padding: 32px;
  border-radius: 16px;
  width: 90%;
  max-width: 650px;
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const ModalTitle = styled.h3`
  font-size: 22px;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #64748b;
  
  &:hover {
    color: #1e293b;
  }
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 16px;
`;

const FormGroup = styled.div`
  margin-bottom: 16px;
`;

const Label = styled.label`
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 6px;
`;

const Input = styled.input`
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  
  &:focus {
    outline: none;
    border-color: #d97706;
    box-shadow: 0 0 0 3px rgba(217, 119, 6, 0.1);
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  background: white;
  
  &:focus {
    outline: none;
    border-color: #d97706;
  }
`;

const Textarea = styled.textarea`
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
  font-family: inherit;
  resize: vertical;
  min-height: 100px;
  
  &:focus {
    outline: none;
    border-color: #d97706;
    box-shadow: 0 0 0 3px rgba(217, 119, 6, 0.1);
  }
`;

const ImageUploadArea = styled.div`
  border: 2px dashed ${props => props.isDragging ? '#d97706' : '#d1d5db'};
  border-radius: 12px;
  padding: 40px 20px;
  text-align: center;
  background: ${props => props.isDragging ? '#fef3c7' : '#f9fafb'};
  transition: all 0.2s ease;
  cursor: pointer;
  margin-bottom: 24px;
  position: relative;
  
  &:hover {
    border-color: #d97706;
    background: #fef3c7;
  }
  
  input[type="file"] {
    display: none;
  }
`;

const UploadIcon = styled.div`
  font-size: 48px;
  color: #d97706;
  margin-bottom: 12px;
  display: flex;
  justify-content: center;
`;

const UploadText = styled.div`
  font-size: 14px;
  color: #374151;
  margin-bottom: 8px;
  font-weight: 500;
`;

const UploadSubtext = styled.div`
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 16px;
`;

const BrowseButton = styled.button`
  background: #d97706;
  color: white;
  border: none;
  padding: 8px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background: #b45309;
    transform: translateY(-1px);
  }
`;

const ImagePreview = styled.div`
  margin-top: 16px;
  
  img {
    width: 100%;
    max-height: 200px;
    object-fit: contain;
    border-radius: 8px;
    border: 2px solid #e5e7eb;
  }
`;

const SelectWrapper = styled.div`
  display: flex;
  gap: 8px;
  align-items: flex-start;
`;

const SelectWithAdd = styled(Select)`
  flex: 1;
`;

const AddCategoryButton = styled.button`
  background: #d97706;
  color: white;
  border: none;
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
  
  &:hover {
    background: #b45309;
    transform: translateY(-1px);
  }
`;

const FullWidthFormGroup = styled(FormGroup)`
  grid-column: 1 / -1;
`;

const SaveButtonFull = styled.button`
  background: linear-gradient(135deg, #d97706 0%, #b45309 100%);
  color: white;
  border: none;
  padding: 14px 24px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 16px;
  width: 100%;
  margin-top: 24px;
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(217, 119, 6, 0.3);
  }
`;

const ModalActions = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
`;

const CancelButton = styled.button`
  background: #f8fafc;
  color: #64748b;
  border: 1px solid #d1d5db;
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  
  &:hover {
    background: #f1f5f9;
  }
`;

const SaveButton = styled.button`
  background: linear-gradient(135deg, #d97706 0%, #b45309 100%);
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 6px;
  
  &:hover {
    transform: translateY(-1px);
  }
`;

const ProductManagement = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    ingredients: '',
    category: '',
    foodType: '',
    stock: '',
    image: '',
    imagePath: '',
    selectedFile: null
  });
  
  const [foodTypes, setFoodTypes] = useState(['Hot', 'Cold', 'Frozen', 'Room Temperature', 'Fresh', 'Veg', 'Non-Veg']);

  // Fetch products and categories from backend
  useEffect(() => {
    fetchProducts();
  }, []);

  // Fetch categories after products are loaded (so we can combine with product categories)
  useEffect(() => {
    if (products.length > 0) {
      fetchCategories();
    }
  }, [products.length]);

  // Auto-open edit modal if coming from detail page
  useEffect(() => {
    if (location.state?.editProductId) {
      const productToEdit = products.find(p => p.id === location.state.editProductId);
      if (productToEdit) {
        handleEditProduct(productToEdit);
        // Clear the state
        window.history.replaceState({}, document.title);
      }
    }
  }, [products, location.state]);

  // Listen for user login/logout changes
  useEffect(() => {
    const handleStorageChange = () => {
      fetchProducts();
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await categoriesAPI.getCategories();
      const cats = response.data.categories || response.data.data || [];
      console.log('📁 Categories fetched from API:', cats);
      
      // Also get unique categories from existing products
      const productCats = [...new Set(products.map(p => {
        const cat = p.category_name || p.category;
        if (typeof cat === 'object' && cat?.name) return cat.name;
        if (typeof cat === 'string') return cat;
        return null;
      }))].filter(Boolean);
      
      // Combine API categories and product categories, removing duplicates
      const allCategories = [...cats];
      productCats.forEach(pCat => {
        if (!allCategories.find(c => (c.name || c) === pCat)) {
          allCategories.push({ name: pCat, _id: pCat });
        }
      });
      
      setCategories(allCategories);
      console.log('📁 All categories (combined):', allCategories);
    } catch (error) {
      console.error('Error fetching categories:', error);
      // Fallback to default categories if API fails
      const fallbackCategories = [
        { name: 'Bread', _id: 'bread' },
        { name: 'Pastries', _id: 'pastries' },
        { name: 'Cakes', _id: 'cakes' },
        { name: 'Donuts', _id: 'donuts' },
        { name: 'Muffins', _id: 'muffins' },
        { name: 'Cookies', _id: 'cookies' },
        { name: 'Beverages', _id: 'beverages' }
      ];
      
      // Also add categories from products
      const productCats = [...new Set(products.map(p => {
        const cat = p.category_name || p.category;
        if (typeof cat === 'object' && cat?.name) return cat.name;
        if (typeof cat === 'string') return cat;
        return null;
      }))].filter(Boolean);
      
      productCats.forEach(pCat => {
        if (!fallbackCategories.find(c => c.name === pCat)) {
          fallbackCategories.push({ name: pCat, _id: pCat });
        }
      });
      
      setCategories(fallbackCategories);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      // Add cache-busting parameter to ensure fresh data
      const response = await productsAPI.getProducts({ _t: Date.now() });
      
      // Handle different response formats
      let productsList = [];
      
      if (response.data.data) {
        productsList = response.data.data;
      } else if (response.data.products) {
        productsList = response.data.products;
      } else if (Array.isArray(response.data)) {
        productsList = response.data;
      }
      
      // Normalize data structure - handle _id, nested category and productType objects
      productsList = productsList.map(product => ({
        ...product,
        id: product._id || product.id, // Use _id if id doesn't exist
        category_name: typeof product.category === 'object' ? product.category?.name : (product.category_name || product.category),
        category: typeof product.category === 'object' ? product.category?.name : product.category,
        productType_name: typeof product.productType === 'object' ? product.productType?.name : (product.productType || product.productType_name),
        productType: typeof product.productType === 'object' ? product.productType?.name : product.productType,
        image_path: product.image || product.image_path || product.image_url, // Handle different image field names
        // Ensure image is a full URL
        image: product.image?.startsWith('http') ? product.image : (product.image_path?.startsWith('http') ? product.image_path : product.image_url)
      }));
      
      // Extract unique food types from products
      const uniqueFoodTypes = [...new Set(productsList.map(p => {
        const pt = p.productType_name || p.productType;
        return pt ? pt : null;
      }))].filter(Boolean);
      
      // Combine with default food types (use current state or default array)
      const defaultFoodTypes = ['Hot', 'Cold', 'Frozen', 'Room Temperature', 'Fresh', 'Veg', 'Non-Veg'];
      setFoodTypes(prev => {
        const combined = [...new Set([...defaultFoodTypes, ...prev, ...uniqueFoodTypes])];
        console.log('🍔 Food types (combined):', combined);
        return combined;
      });
      
      setProducts(productsList);
      console.log('📦 Products fetched:', productsList.length);
      productsList.forEach(product => {
        console.log(`  - ${product.name}: ${product.image ? 'Has image' : 'No image'}`);
        console.log('  Product data:', product);
        if (product.image) {
          console.log(`    Image URL: ${product.image}`);
        }
      });
    } catch (error) {
      console.error('Error fetching products:', error);
      alert('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      await processImageFile(file);
    }
  };

  const processImageFile = async (file) => {
    // Check if file is an image
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }
    
    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('Image size should be less than 10MB');
      return;
    }
    
    // Clean up previous object URL to prevent memory leaks
    if (formData.image && formData.image.startsWith('blob:')) {
      URL.revokeObjectURL(formData.image);
    }
    
    // Create immediate preview URL
    const previewUrl = URL.createObjectURL(file);
    
    // Update form data immediately for preview
    setFormData(prev => ({
      ...prev, 
      image: previewUrl, 
      selectedFile: file,
      imagePath: '' // Clear previous image path
    }));
    
    try {
      // Create FormData for upload
      const uploadFormData = new FormData();
      uploadFormData.append('image', file);
      
      // Upload image to backend
      const response = await uploadAPI.uploadImage(uploadFormData);
      const imagePath = response.data.filePath;
      
      // Update with backend URL while keeping the preview
      setFormData(prev => ({
        ...prev, 
        image: imagePath.startsWith('http') ? imagePath : `http://localhost:5000${imagePath}`, 
        imagePath: imagePath
      }));
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image');
      // Keep the preview URL even if upload fails
    }
  };

  const handleImageSelect = async (e) => {
    const file = e.target.files[0];
    if (file) {
      await processImageFile(file);
    } else {
      // If no file selected, clear the image
      setFormData(prev => ({
        ...prev,
        image: '',
        imagePath: '',
        selectedFile: null
      }));
    }
  };

  const productCategories = [...new Set(products.map(p => {
    return p.category_name || p.category || '';
  }))].filter(Boolean);

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    const categoryName = product.category_name || product.category || '';
    const matchesCategory = !categoryFilter || categoryName === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleAddProduct = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      price: '',
      description: '',
      ingredients: '',
      category: '',
      foodType: '',
      stock: '',
      image: '',
      imagePath: '',
      selectedFile: null
    });
    setShowModal(true);
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    
    // Handle category - can be object or string
    let categoryValue = '';
    if (product.category_name) {
      categoryValue = product.category_name;
    } else if (typeof product.category === 'object' && product.category?.name) {
      categoryValue = product.category.name;
    } else if (typeof product.category === 'string') {
      categoryValue = product.category;
    }
    
    // Handle productType/foodType - can be object or string
    let foodTypeValue = '';
    if (product.productType_name) {
      foodTypeValue = product.productType_name;
    } else if (typeof product.productType === 'object' && product.productType?.name) {
      foodTypeValue = product.productType.name;
    } else if (typeof product.productType === 'string') {
      foodTypeValue = product.productType;
    }
    
    // Handle image URL - can be full URL or relative path
    let imageUrl = product.image || product.image_path || product.image_url || '';
    let displayImageUrl = '';
    let imagePath = '';
    
    if (imageUrl) {
      if (imageUrl.startsWith('http')) {
        // Already a full URL (S3 or external)
        displayImageUrl = imageUrl;
        imagePath = imageUrl;
      } else {
        // Relative path, construct full URL
        displayImageUrl = `http://localhost:5000${imageUrl}`;
        imagePath = imageUrl;
      }
    }
    
    // Set all form data
    setFormData({
      name: product.name || '',
      price: product.price ? product.price.toString() : '0',
      description: product.description || product.shortDescription || '',
      ingredients: product.ingIngredients || product.ingredients || '',
      category: categoryValue,
      foodType: foodTypeValue,
      stock: product.stock_quantity ? product.stock_quantity.toString() : (product.stock ? product.stock.toString() : ''),
      image: displayImageUrl,
      imagePath: imagePath,
      selectedFile: null // Reset selected file when editing
    });
    
    setShowModal(true);
  };

  const handleDeleteProduct = (product) => {
    setDeletingProduct(product);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (deletingProduct) {
      const confirmInput = document.getElementById('deleteConfirm');
      if (confirmInput && confirmInput.value === deletingProduct.name) {
        try {
          await productsAPI.deleteProduct(deletingProduct.id);
          alert('Product deleted successfully!');
          await fetchProducts(); // Refresh products list
          setShowDeleteModal(false);
          setDeletingProduct(null);
        } catch (error) {
          console.error('Error deleting product:', error);
          alert('Failed to delete product');
        }
      } else {
        alert('Please type the product name exactly to confirm deletion.');
      }
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setDeletingProduct(null);
  };

  const handleSaveProduct = async () => {
    if (!formData.name || !formData.price || !formData.category) {
      alert('Please fill in all required fields (Item name, Price, and Category)');
      return;
    }

    const productData = {
      name: formData.name,
      price: parseFloat(formData.price),
      description: formData.description || '',
      ingIngredients: formData.ingredients || '',
      category: formData.category,
      productType: formData.foodType || '',
      stock_quantity: parseInt(formData.stock) || 0,
      image_url: formData.imagePath || formData.image || null
    };

    try {
      if (editingProduct) {
        const response = await productsAPI.updateProduct(editingProduct.id, productData);
        alert('Product updated successfully!');
        
        // Update the product in the local state immediately using API response (ensures correct image_path)
        const updated = response.data.product;
        setProducts(prevProducts => prevProducts.map(p => p.id === updated.id ? updated : p));
      } else {
        const response = await productsAPI.createProduct(productData);
        alert('Product added successfully!');
        
        // Add the new product to the local state immediately
        setProducts(prevProducts => [...prevProducts, response.data.product]);
      }
      
      // Also refresh from server to ensure data consistency
      setTimeout(async () => {
        await fetchProducts();
      }, 100);
      
      setShowModal(false);
      setFormData({
        name: '',
        price: '',
        description: '',
        ingredients: '',
        category: '',
        foodType: '',
        stock: '',
        image: '',
        imagePath: '',
        selectedFile: null
      });
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Failed to save product');
    }
  };

  const handleCloseModal = () => {
    // Clean up object URL to prevent memory leaks
    if (formData.image && formData.image.startsWith('blob:')) {
      URL.revokeObjectURL(formData.image);
    }
    
    setShowModal(false);
    setEditingProduct(null);
    setIsDragging(false);
    setFormData({
      name: '',
      price: '',
      description: '',
      ingredients: '',
      category: '',
      foodType: '',
      stock: '',
      image: '',
      imagePath: '',
      selectedFile: null
    });
  };

  return (
    <Container>
      <Header>
        <Title>Product Management</Title>
        <AddButton onClick={handleAddProduct}>
          <FiPlus />
          Add Product
        </AddButton>
      </Header>

      <FiltersSection>
        <SearchInput
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <FilterSelect
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">Select Category</option>
          {productCategories.map(category => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </FilterSelect>
      </FiltersSection>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
          Loading products...
        </div>
      ) : (
        <ProductsGrid>
          {filteredProducts.map((product) => (
            <ProductCard 
              key={product.id}
              onClick={() => navigate(`/products/${product.id}`)}
              style={{ cursor: 'pointer' }}
            >
            <ProductImage>
              {product.image || product.image_path ? (
                <img 
                  src={(product.image || product.image_path).startsWith('http') 
                    ? (product.image || product.image_path) 
                    : `http://localhost:5000${product.image_path || product.image}?v=${Date.now()}&t=${Math.random()}`}
                  alt={product.name}
                  onError={(e) => {
                    console.log('❌ Image failed to load:', e.target.src);
                    e.target.style.display = 'none';
                  }}
                  onLoad={() => {
                    console.log('✅ Image loaded successfully:', product.name);
                  }}
                />
              ) : (
                <div style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#fefce8',
                  color: '#64748b',
                  fontSize: '48px'
                }}>
                  📷
                </div>
              )}
            </ProductImage>
            
            <ProductInfoSection>
              <ProductNameRow>
                <ProductName>{product.name}</ProductName>
                {(product.productType_name || product.productType) && (
                  <ProductTypeTag>
                    {product.productType_name || product.productType}
                  </ProductTypeTag>
                )}
              </ProductNameRow>
              
              {product.category_name || product.category ? (
                <ProductCategory>
                  {product.category_name || product.category}
                </ProductCategory>
              ) : null}
              
              <ProductPrice>${product.price?.toFixed(2) || '0.00'}</ProductPrice>
            </ProductInfoSection>
            
            <ProductActions style={{ padding: '12px 16px', borderTop: '1px solid #e5e7eb' }}>
              <EditButton 
                onClick={(e) => {
                  e.stopPropagation();
                  handleEditProduct(product);
                }}
              >
                <FiEdit size={14} />
                Edit
              </EditButton>
              <DeleteButton 
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteProduct(product);
                }}
              >
                <FiTrash2 size={14} />
                Delete
              </DeleteButton>
            </ProductActions>
          </ProductCard>
          ))}
        </ProductsGrid>
      )}

      {showModal && (
        <Modal onClick={(e) => e.target === e.currentTarget && handleCloseModal()}>
          <ModalContent>
            <ModalHeader>
              <ModalTitle>{editingProduct ? 'Edit Item' : 'Add Item'}</ModalTitle>
              <CloseButton onClick={handleCloseModal}>
                <FiX />
              </CloseButton>
            </ModalHeader>

            {/* Image Upload Area */}
            <ImageUploadArea
              isDragging={isDragging}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => document.getElementById('fileInput')?.click()}
            >
              {formData.image || formData.imagePath ? (
                <ImagePreview>
                  <img 
                    src={formData.image || (formData.imagePath?.startsWith('http') ? formData.imagePath : (formData.imagePath ? `http://localhost:5000${formData.imagePath}` : ''))} 
                    alt="Preview"
                    onError={(e) => {
                      console.log('Image load error:', e.target.src);
                      e.target.style.display = 'none';
                    }}
                  />
                </ImagePreview>
              ) : (
                <>
                  <UploadIcon>
                    <FiUpload />
                  </UploadIcon>
                  <UploadText>Choose a file or drag & drop it here</UploadText>
                  <UploadSubtext>JPEG, PNG formats up to 10mb</UploadSubtext>
                  <BrowseButton type="button">Browse file</BrowseButton>
                </>
              )}
              <input
                id="fileInput"
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                style={{ display: 'none' }}
              />
            </ImageUploadArea>

            {/* Item Name and Price */}
            <FormRow>
              <FormGroup>
                <Label>Item name</Label>
                <Input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Enter offer title"
                  required
                />
              </FormGroup>
              <FormGroup>
                <Label>Price *</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({...formData, price: e.target.value})}
                  placeholder="0.00"
                  required
                />
              </FormGroup>
            </FormRow>

            {/* Description */}
            <FullWidthFormGroup>
              <Label>Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Enter the description"
                rows="4"
              />
            </FullWidthFormGroup>

            {/* Ingredients */}
            <FullWidthFormGroup>
              <Label>Ingredients</Label>
              <Textarea
                value={formData.ingredients}
                onChange={(e) => setFormData({...formData, ingredients: e.target.value})}
                placeholder="Enter the description"
                rows="4"
              />
            </FullWidthFormGroup>

            {/* Category and Food Type */}
            <FormRow>
              <FormGroup>
                <Label>Category</Label>
                <SelectWrapper>
                  <SelectWithAdd
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                  >
                    <option value="">Select</option>
                    {categories.length > 0 ? categories.map(cat => {
                      const catName = typeof cat === 'string' ? cat : (cat.name || cat);
                      const catId = cat._id || cat.id || catName;
                      return (
                        <option key={catId} value={catName}>
                          {catName}
                        </option>
                      );
                    }) : (
                      <option disabled>Loading categories...</option>
                    )}
                  </SelectWithAdd>
                  <AddCategoryButton
                    type="button"
                    onClick={async () => {
                      const name = prompt('Enter new category name:');
                      if (name && name.trim()) {
                        try {
                          const response = await categoriesAPI.createCategory({ name: name.trim() });
                          setCategories([...categories, response.data.category]);
                          setFormData({...formData, category: name.trim()});
                          alert('Category added successfully!');
                        } catch (error) {
                          console.error('Error adding category:', error);
                          alert(error.response?.data?.error || 'Failed to add category');
                        }
                      }
                    }}
                  >
                    <FiPlus />
                  </AddCategoryButton>
                </SelectWrapper>
              </FormGroup>
              <FormGroup>
                <Label>Food type</Label>
                <SelectWrapper>
                  <SelectWithAdd
                    value={formData.foodType}
                    onChange={(e) => setFormData({...formData, foodType: e.target.value})}
                  >
                    <option value="">Select</option>
                    {foodTypes && foodTypes.length > 0 ? foodTypes.map(type => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    )) : (
                      <option disabled>Loading food types...</option>
                    )}
                  </SelectWithAdd>
                  <AddCategoryButton
                    type="button"
                    onClick={() => {
                      const type = prompt('Enter new food type:');
                      if (type && type.trim()) {
                        setFormData({...formData, foodType: type.trim()});
                        alert('Food type added!');
                      }
                    }}
                  >
                    <FiPlus />
                  </AddCategoryButton>
                </SelectWrapper>
              </FormGroup>
            </FormRow>


            {/* Save Button */}
            <SaveButtonFull onClick={handleSaveProduct}>
              Save
            </SaveButtonFull>
          </ModalContent>
        </Modal>
      )}

      {showDeleteModal && (
        <Modal>
          <ModalContent>
            <ModalHeader>
              <ModalTitle>Delete Product</ModalTitle>
              <CloseButton onClick={cancelDelete}>
                <FiX />
              </CloseButton>
            </ModalHeader>

            <div style={{ padding: '20px 0' }}>
              <div style={{ 
                background: '#fef2f2', 
                border: '1px solid #fecaca', 
                borderRadius: '8px', 
                padding: '16px', 
                marginBottom: '20px' 
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <span style={{ fontSize: '24px' }}>{deletingProduct?.emoji}</span>
                  <div>
                    <h4 style={{ margin: '0', color: '#dc2626', fontSize: '16px' }}>
                      {deletingProduct?.name}
                    </h4>
                    <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: '14px' }}>
                      {deletingProduct?.category} • ${deletingProduct?.price?.toFixed(2)}
                    </p>
                  </div>
                </div>
                <p style={{ margin: '0', color: '#dc2626', fontSize: '14px', fontWeight: '500' }}>
                  ⚠️ This product will be permanently deleted from your inventory.
                </p>
              </div>
              
              <FormGroup>
                <Label>Confirm Deletion</Label>
                <Input
                  type="text"
                  placeholder={`Type "${deletingProduct?.name}" to confirm`}
                  id="deleteConfirm"
                  style={{ marginBottom: '8px' }}
                />
                <small style={{ color: '#6b7280', fontSize: '12px' }}>
                  Type the product name exactly to confirm deletion
                </small>
              </FormGroup>
            </div>

            <ModalActions>
              <CancelButton onClick={cancelDelete}>
                Cancel
              </CancelButton>
              <DeleteButton 
                onClick={confirmDelete}
                style={{ 
                  background: '#dc2626', 
                  color: 'white', 
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                <FiTrash2 size={12} />
                Delete Product
              </DeleteButton>
            </ModalActions>
          </ModalContent>
        </Modal>
      )}
    </Container>
  );
};

export default ProductManagement;
