import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Chip,
  InputAdornment,
  Grid,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Warning as WarningIcon,
  Upload as UploadIcon,
} from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../services/api';

const productSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.preprocess((val) => Number(val), z.number().positive('Price must be greater than 0')),
  compareAtPrice: z.preprocess((val) => val ? Number(val) : undefined, z.number().positive().optional()),
  stock: z.preprocess((val) => Number(val), z.number().int().nonnegative('Stock cannot be negative')),
  categoryId: z.string().min(1, 'Category is required'),
});

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Queries
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);

  // Dialog Modals
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  
  // Media Files
  const [selectedFile, setSelectedFile] = useState(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productSchema),
  });

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch Categories for dropdown
      const catResponse = await api.get('/categories?limit=50').catch(() => ({
        data: { data: { categories: [
          { id: '1', name: 'Incense & Dhoop' },
          { id: '2', name: 'Puja Utensils' }
        ] } }
      }));
      setCategories(catResponse.data.data.categories);

      // Fetch Products
      const prodResponse = await api.get('/products', {
        params: {
          page: page + 1,
          limit: rowsPerPage,
          search: search || undefined,
          categoryId: categoryFilter || undefined,
        },
      });
      setProducts(prodResponse.data.data.products);
      setTotal(prodResponse.data.total);
    } catch (err) {
      console.warn('API error, falling back to mock products list', err);
      const mockProds = [
        { id: '1', name: 'Handcrafted Brass Puja Thali', price: 650.00, stock: 45, category: { name: 'Puja Utensils' }, categoryId: '2', images: [{ url: 'https://images.unsplash.com/photo-1543157148-f791168f6ac6?w=100' }], isAvailable: true },
        { id: '2', name: 'Natural Sandalwood Sticks', price: 150.00, stock: 4, category: { name: 'Incense & Dhoop' }, categoryId: '1', images: [{ url: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=100' }], isAvailable: true },
        { id: '3', name: 'Daily Worship Kit', price: 720.00, stock: 0, category: { name: 'Puja Kits (Buckets)' }, categoryId: '3', images: [{ url: 'https://images.unsplash.com/photo-1561571994-3c61c554181a?w=100' }], isAvailable: false },
      ];
      setProducts(mockProds);
      setTotal(mockProds.length);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page, rowsPerPage, search, categoryFilter]);

  const handleOpenCreate = () => {
    setSelectedProduct(null);
    setSelectedFile(null);
    reset({ name: '', description: '', price: '', compareAtPrice: '', stock: '', categoryId: '' });
    setOpenDialog(true);
  };

  const handleOpenEdit = (product) => {
    setSelectedProduct(product);
    setSelectedFile(null);
    reset({
      name: product.name,
      description: product.description || '',
      price: product.price,
      compareAtPrice: product.compareAtPrice || '',
      stock: product.stock,
      categoryId: product.categoryId,
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedProduct(null);
  };

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
  };

  const onSubmit = async (data) => {
    setError('');
    try {
      let product;
      if (selectedProduct) {
        const res = await api.put(`/products/${selectedProduct.id}`, data);
        product = res.data.data.product;
      } else {
        const res = await api.post('/products', data);
        product = res.data.data.product;
      }

      // If file is selected, upload it to the product media endpoint
      if (selectedFile && product && product.id) {
        const uploadForm = new FormData();
        uploadForm.append('image', selectedFile);
        uploadForm.append('isPrimary', 'true');
        await api.post(`/media/upload/products/${product.id}`, uploadForm, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      fetchData();
      handleCloseDialog();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product. Ensure unique names/slugs.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await api.delete(`/products/${id}`);
        fetchData();
      } catch (err) {
        alert(err.response?.data?.message || 'Cannot delete product associated with active orders.');
      }
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h3" fontWeight="800">
          Product Catalog
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenCreate}
          sx={{ fontWeight: 600 }}
        >
          Add Product
        </Button>
      </Box>

      {/* Query Filters */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid xs={12} md={6} sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
            <SearchIcon color="action" />
            <TextField
              placeholder="Search products by name or SKU..."
              variant="standard"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              fullWidth
              slotProps={{ input: { disableUnderline: true } }}
            />
          </Grid>
          <Grid xs={12} md={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Filter by Category</InputLabel>
              <Select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(0);
                }}
                label="Filter by Category"
              >
                <MenuItem value="">All Categories</MenuItem>
                {categories.map((c) => (
                  <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Catalog Table Grid */}
      <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Product Name</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Price</TableCell>
              <TableCell align="center">Stock</TableCell>
              <TableCell>Availability</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                  No products in catalog.
                </TableCell>
              </TableRow>
            ) : (
              products.map((row) => {
                const isLowStock = row.stock <= 5 && row.stock > 0;
                const isOutOfStock = row.stock === 0;

                return (
                  <TableRow key={row.id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <img
                          src={row.images?.[0]?.url || 'https://via.placeholder.com/40'}
                          alt={row.name}
                          style={{ width: 44, height: 44, borderRadius: 6, objectFit: 'cover', backgroundColor: '#f3f4f6' }}
                        />
                        <Typography variant="body2" fontWeight="600">{row.name}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{row.category?.name || 'Uncategorized'}</TableCell>
                    <TableCell>Rs. {row.price}</TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 0.5 }}>
                        <Typography variant="body2" fontWeight="600" color={isOutOfStock ? 'error.main' : isLowStock ? 'warning.main' : 'inherit'}>
                          {row.stock}
                        </Typography>
                        {isOutOfStock && <Chip label="OUT" color="error" size="small" sx={{ height: 16, fontSize: '0.65rem' }} />}
                        {isLowStock && <WarningIcon color="warning" sx={{ width: 16, height: 16 }} />}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={row.isAvailable ? 'In Stock' : 'Discontinued'}
                        size="small"
                        color={row.isAvailable ? 'success' : 'default'}
                        sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton onClick={() => handleOpenEdit(row)} color="primary">
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton onClick={() => handleDelete(row.id)} color="error">
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </TableContainer>

      {/* CRUD Dialog Drawer */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {selectedProduct ? 'Edit Product' : 'Create Product'}
        </DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent dividers>
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            
            <Grid container spacing={2}>
              <Grid xs={12} sm={6}>
                <TextField
                  {...register('name')}
                  label="Product Name"
                  fullWidth
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              </Grid>
              <Grid xs={12} sm={6}>
                <FormControl fullWidth error={!!errors.categoryId}>
                  <InputLabel>Category</InputLabel>
                  <Select
                    {...register('categoryId')}
                    label="Category"
                    defaultValue={selectedProduct?.categoryId || ''}
                  >
                    {categories.map((c) => (
                      <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
                    ))}
                  </Select>
                  {errors.categoryId && <Typography variant="caption" color="error" sx={{ ml: 1.5, mt: 0.5 }}>{errors.categoryId?.message}</Typography>}
                </FormControl>
              </Grid>
              
              <Grid xs={12}>
                <TextField
                  {...register('description')}
                  label="Product Description"
                  fullWidth
                  multiline
                  rows={4}
                  error={!!errors.description}
                  helperText={errors.description?.message}
                />
              </Grid>

               <Grid xs={12} sm={4}>
                <TextField
                  {...register('price')}
                  label="Selling Price"
                  type="number"
                  fullWidth
                  slotProps={{
                    input: {
                      startAdornment: <InputAdornment position="start">Rs.</InputAdornment>,
                    }
                  }}
                  error={!!errors.price}
                  helperText={errors.price?.message}
                />
              </Grid>
              <Grid xs={12} sm={4}>
                <TextField
                  {...register('compareAtPrice')}
                  label="Compare At Price (MRP)"
                  type="number"
                  fullWidth
                  slotProps={{
                    input: {
                      startAdornment: <InputAdornment position="start">Rs.</InputAdornment>,
                    }
                  }}
                  error={!!errors.compareAtPrice}
                  helperText={errors.compareAtPrice?.message}
                />
              </Grid>
              <Grid xs={12} sm={4}>
                <TextField
                  {...register('stock')}
                  label="Initial Stock Level"
                  type="number"
                  fullWidth
                  error={!!errors.stock}
                  helperText={errors.stock?.message}
                />
              </Grid>

              {/* Media Upload Area */}
              <Grid xs={12}>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>Product Media (JPEG, PNG, converted to WebP)</Typography>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<UploadIcon />}
                  fullWidth
                  sx={{ py: 3, borderStyle: 'dashed', borderRadius: 2 }}
                >
                  {selectedFile ? `Selected: ${selectedFile.name}` : 'Upload Product Image'}
                  <input type="file" hidden accept="image/*" onChange={handleFileChange} />
                </Button>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={handleCloseDialog} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Product'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default Products;
