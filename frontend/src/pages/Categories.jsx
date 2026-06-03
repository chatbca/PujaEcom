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
  FormControlLabel,
  Switch,
  Alert,
  CircularProgress,
  Avatar,
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, Search as SearchIcon } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../services/api';

const categoryFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().optional(),
  image: z.string().url('Image must be a valid URL').optional().or(z.literal('')),
});

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);

  // Modals state
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(categoryFormSchema),
  });

  const fetchCategories = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/categories', {
        params: {
          page: page + 1,
          limit: rowsPerPage,
          search: search || undefined,
        },
      });
      setCategories(response.data.data.categories);
      setTotal(response.data.total);
    } catch (err) {
      console.warn('API error, falling back to mock categories', err);
      // Fallback Mock data
      const mockCats = [
        { id: '1', name: 'Incense & Dhoop', slug: 'incense-dhoop', description: 'Fragrant natural elements', image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=100', products: 45 },
        { id: '2', name: 'Puja Utensils', slug: 'puja-utensils', description: 'Traditional brass and copper items', image: 'https://images.unsplash.com/photo-1543157148-f791168f6ac6?w=100', products: 22 },
        { id: '3', name: 'Puja Kits (Buckets)', slug: 'puja-kits', description: 'Complete bundles for worship ceremonies', image: 'https://images.unsplash.com/photo-1561571994-3c61c554181a?w=100', products: 8 },
      ];
      setCategories(mockCats);
      setTotal(mockCats.length);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [page, rowsPerPage, search]);

  const handleOpenCreate = () => {
    setSelectedCategory(null);
    reset({ name: '', description: '', image: '' });
    setOpenDialog(true);
  };

  const handleOpenEdit = (category) => {
    setSelectedCategory(category);
    reset({
      name: category.name,
      description: category.description || '',
      image: category.image || '',
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedCategory(null);
  };

  const onSubmit = async (data) => {
    setError('');
    try {
      if (selectedCategory) {
        // Edit Category
        await api.put(`/categories/${selectedCategory.id}`, data);
      } else {
        // Create Category
        await api.post('/categories', data);
      }
      fetchCategories();
      handleCloseDialog();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save category. Database constraints failed.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        await api.delete(`/categories/${id}`);
        fetchCategories();
      } catch (err) {
        alert(err.response?.data?.message || 'Cannot delete category containing active products.');
      }
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h3" fontWeight="800">
          Category Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenCreate}
          sx={{ fontWeight: 600 }}
        >
          Add Category
        </Button>
      </Box>

      {/* Search Filter Header */}
      <Paper sx={{ p: 2, mb: 3, display: 'flex', gap: 2, alignItems: 'center', borderRadius: 2 }}>
        <SearchIcon color="action" />
        <TextField
          placeholder="Search categories..."
          variant="standard"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          fullWidth
          slotProps={{ input: { disableUnderline: true } }}
        />
      </Paper>

      {/* Table Data list */}
      <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell width={80}>Image</TableCell>
              <TableCell>Category Name</TableCell>
              <TableCell>Slug</TableCell>
              <TableCell>Description</TableCell>
              <TableCell align="center">Products</TableCell>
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
            ) : categories.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                  No categories found.
                </TableCell>
              </TableRow>
            ) : (
              categories.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell>
                    <Avatar 
                      src={row.image} 
                      variant="rounded" 
                      sx={{ width: 44, height: 44, bgcolor: 'background.neutral' }}
                    >
                      {row.name.charAt(0)}
                    </Avatar>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="600">{row.name}</Typography>
                  </TableCell>
                  <TableCell>{row.slug}</TableCell>
                  <TableCell sx={{ maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {row.description || 'No description provided.'}
                  </TableCell>
                  <TableCell align="center">
                    {row._count?.products !== undefined ? row._count.products : row.products || 0}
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
              ))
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

      {/* CRUD Dialog Modal */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {selectedCategory ? 'Edit Category' : 'Create Category'}
        </DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent dividers>
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            
            <TextField
              {...register('name')}
              label="Category Name"
              fullWidth
              margin="normal"
              error={!!errors.name}
              helperText={errors.name?.message}
            />

            <TextField
              {...register('description')}
              label="Description"
              fullWidth
              multiline
              rows={3}
              margin="normal"
              error={!!errors.description}
              helperText={errors.description?.message}
            />

            <TextField
              {...register('image')}
              label="Thumbnail/Banner Image URL"
              fullWidth
              margin="normal"
              error={!!errors.image}
              helperText={errors.image?.message}
            />
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={handleCloseDialog} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Category'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default Categories;
