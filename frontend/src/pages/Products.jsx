import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Button, TextField, InputAdornment, Chip, IconButton,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TablePagination, MenuItem, Skeleton, Alert, Snackbar, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions, Checkbox, Toolbar
} from '@mui/material';
import {
  Add, Search, Edit, Delete, Archive, GridView, TableRows,
  Image as ImageIcon, CheckCircle, Block, FileDownload, Update
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import ClayCard from '../components/ClayCard';
import { CLAY } from '../theme/theme';

const StockBadge = ({ stock }) => {
  if (stock === 0)   return <Chip label="Out of Stock" size="small" sx={{ bgcolor: '#FFEBEE', color: '#C62828', fontWeight: 700, fontSize: '0.7rem', borderRadius: 0 }} />;
  if (stock <= 10)   return <Chip label={`Low · ${stock}`} size="small" sx={{ bgcolor: '#FFF3E0', color: '#E65100', fontWeight: 700, fontSize: '0.7rem', borderRadius: 0 }} />;
  return <Chip label={`${stock} units`} size="small" sx={{ bgcolor: '#E8F5E9', color: '#2E7D32', fontWeight: 700, fontSize: '0.7rem', borderRadius: 0 }} />;
};

const Products = () => {
  const navigate = useNavigate();
  const { t }    = useTranslation();
  const [products, setProducts]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [view, setView]             = useState('table');
  const [search, setSearch]         = useState('');
  const [catFilter, setCatFilter]   = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [page, setPage]             = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal]           = useState(0);
  const [deleting, setDeleting]     = useState(null);
  const [snack, setSnack]           = useState({ open: false, msg: '', severity: 'success' });

  // Bulk action states
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkStockDialogOpen, setBulkStockDialogOpen] = useState(false);
  const [bulkStockValue, setBulkStockValue] = useState(10);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page + 1,
        limit: rowsPerPage,
        ...(search && { search }),
        ...(catFilter && { categoryId: catFilter }),
      });
      const res = await api.get(`/products?${params}`);
      setProducts(res.data.data?.products || []);
      setTotal(res.data.total || 0);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, search, catFilter]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data.data?.categories || [])).catch(() => {});
  }, []);

  const handleDelete = async () => {
    try {
      await api.delete(`/products/${deleting.id}`);
      setSnack({ open: true, msg: 'Product deleted successfully', severity: 'success' });
      setDeleting(null);
      setSelectedIds(prev => prev.filter(id => id !== deleting.id));
      fetchProducts();
    } catch (e) {
      setSnack({ open: true, msg: e.response?.data?.message || 'Error', severity: 'error' });
    }
  };

  // --- Bulk Action Handlers ---
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(products.map(p => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = async () => {
    try {
      for (const id of selectedIds) {
        await api.delete(`/products/${id}`);
      }
      setSnack({ open: true, msg: `Deleted ${selectedIds.length} products successfully`, severity: 'success' });
      setSelectedIds([]);
      fetchProducts();
    } catch {
      setSnack({ open: true, msg: 'Error performing bulk deletion', severity: 'error' });
    }
  };

  const handleBulkActivate = async (active) => {
    try {
      for (const id of selectedIds) {
        await api.put(`/products/${id}`, { isAvailable: active });
      }
      setSnack({ open: true, msg: `Updated ${selectedIds.length} products to ${active ? 'Active' : 'Inactive'}`, severity: 'success' });
      setSelectedIds([]);
      fetchProducts();
    } catch {
      setSnack({ open: true, msg: 'Error updating status', severity: 'error' });
    }
  };

  const handleBulkStockUpdate = async () => {
    try {
      for (const id of selectedIds) {
        await api.put(`/products/${id}`, { stock: Number(bulkStockValue) });
      }
      setSnack({ open: true, msg: `Updated stock for ${selectedIds.length} products`, severity: 'success' });
      setBulkStockDialogOpen(false);
      setSelectedIds([]);
      fetchProducts();
    } catch {
      setSnack({ open: true, msg: 'Error updating stock', severity: 'error' });
    }
  };

  const handleBulkExport = () => {
    const selectedProducts = products.filter(p => selectedIds.includes(p.id));
    const csvContent = "data:text/csv;charset=utf-8,SKU,Name,Category,Price,Stock\n"
      + selectedProducts.map(p => `"${p.sku || ''}","${p.name}","${p.category?.name || ''}",${p.price},${p.stock}`).join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "exported_products.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setSnack({ open: true, msg: `Exported ${selectedIds.length} products to CSV`, severity: 'success' });
  };

  const primaryImage = (p) => p.images?.find(i => i.isPrimary)?.url || p.images?.[0]?.url;

  return (
    <Box>
      <PageHeader
        title={t('products.title')}
        subtitle={t('products.subtitle')}
        icon="📦"
        actions={
          <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/products/new')}>
            {t('products.newProduct')}
          </Button>
        }
      />

      {/* Filter Bar */}
      <ClayCard sx={{ p: 2, mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }} variant="flat">
        <TextField
          size="small"
          placeholder={t('products.search')}
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 18, color: CLAY.warmGrey }} /></InputAdornment> }}
          sx={{ minWidth: 240, '& .MuiOutlinedInput-root': { borderRadius: 0 } }}
        />
        <TextField
          size="small" select value={catFilter}
          onChange={(e) => { setCatFilter(e.target.value); setPage(0); }}
          sx={{ minWidth: 180, '& .MuiOutlinedInput-root': { borderRadius: 0 } }}
          label={t('products.filterCategory')}
        >
          <MenuItem value="">{t('common.all')}</MenuItem>
          {categories.map(c => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
        </TextField>
        <TextField
          size="small" select value={stockFilter}
          onChange={(e) => { setStockFilter(e.target.value); setPage(0); }}
          sx={{ minWidth: 160, '& .MuiOutlinedInput-root': { borderRadius: 0 } }}
          label={t('products.filterStock')}
        >
          <MenuItem value="">{t('common.all')}</MenuItem>
          <MenuItem value="low">Low Stock (≤10)</MenuItem>
          <MenuItem value="out">Out of Stock</MenuItem>
          <MenuItem value="ok">In Stock</MenuItem>
        </TextField>
        <Box sx={{ ml: 'auto', display: 'flex', gap: 1 }}>
          <Tooltip title="Table View">
            <IconButton onClick={() => setView('table')} sx={{ borderRadius: 0, bgcolor: view === 'table' ? `${CLAY.gold}20` : 'transparent', color: view === 'table' ? CLAY.maroon : CLAY.warmGrey }}>
              <TableRows fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Card View">
            <IconButton onClick={() => setView('grid')} sx={{ borderRadius: 0, bgcolor: view === 'grid' ? `${CLAY.gold}20` : 'transparent', color: view === 'grid' ? CLAY.maroon : CLAY.warmGrey }}>
              <GridView fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </ClayCard>

      {/* Bulk Action Toolbar */}
      {selectedIds.length > 0 && (
        <Toolbar sx={{ bgcolor: `${CLAY.gold}10`, mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap', border: `1px solid ${CLAY.gold}` }}>
          <Typography variant="body2" fontWeight={700} sx={{ flex: '1 1 100%' }}>
            {selectedIds.length} products selected
          </Typography>
          <Button size="small" variant="outlined" startIcon={<CheckCircle />} onClick={() => handleBulkActivate(true)}>Activate</Button>
          <Button size="small" variant="outlined" startIcon={<Block />} onClick={() => handleBulkActivate(false)}>Deactivate</Button>
          <Button size="small" variant="outlined" startIcon={<Update />} onClick={() => setBulkStockDialogOpen(true)}>Update Stock</Button>
          <Button size="small" variant="outlined" startIcon={<FileDownload />} onClick={handleBulkExport}>Export CSV</Button>
          <Button size="small" variant="contained" color="error" startIcon={<Delete />} onClick={handleBulkDelete}>Delete Selected</Button>
        </Toolbar>
      )}

      {/* Table View */}
      {view === 'table' && (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    indeterminate={selectedIds.length > 0 && selectedIds.length < products.length}
                    checked={products.length > 0 && selectedIds.length === products.length}
                    onChange={handleSelectAll}
                  />
                </TableCell>
                <TableCell>Image</TableCell>
                <TableCell>{t('products.name')}</TableCell>
                <TableCell>{t('products.category')}</TableCell>
                <TableCell>{t('products.sku')}</TableCell>
                <TableCell align="right">{t('products.mrp')}</TableCell>
                <TableCell align="right">{t('products.sellingPrice')}</TableCell>
                <TableCell>Stock</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">{t('common.actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading
                ? Array(6).fill(0).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell padding="checkbox"><Skeleton height={20} width={20} /></TableCell>
                      {Array(9).fill(0).map((_, j) => <TableCell key={j}><Skeleton height={36} /></TableCell>)}
                    </TableRow>
                  ))
                : products.map((p) => {
                    const isSelected = selectedIds.includes(p.id);
                    return (
                      <TableRow key={p.id} hover selected={isSelected}>
                        <TableCell padding="checkbox">
                          <Checkbox checked={isSelected} onChange={() => handleSelectOne(p.id)} />
                        </TableCell>
                        <TableCell>
                          <Box sx={{
                            width: 44, height: 44, borderRadius: 0,
                            overflow: 'hidden', bgcolor: `${CLAY.gold}10`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}>
                            {primaryImage(p)
                              ? <img src={primaryImage(p)} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                              : <ImageIcon sx={{ fontSize: 22, color: CLAY.warmGrey }} />}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight={700} noWrap sx={{ maxWidth: 180 }}>{p.name}</Typography>
                          {p.brand && <Typography variant="caption" sx={{ color: CLAY.warmGrey }}>{p.brand}</Typography>}
                        </TableCell>
                        <TableCell>
                          <Chip label={p.category?.name || '—'} size="small" sx={{ bgcolor: `${CLAY.gold}15`, color: CLAY.maroon, fontWeight: 600, fontSize: '0.72rem', borderRadius: 0 }} />
                        </TableCell>
                        <TableCell>
                          <Typography variant="caption" sx={{ fontFamily: 'monospace', color: CLAY.warmGrey }}>{p.sku || '—'}</Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ color: CLAY.warmGrey, textDecoration: p.sellingPrice ? 'line-through' : 'none' }}>
                            ₹{Number(p.mrp || p.price).toLocaleString('en-IN')}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" fontWeight={700} sx={{ color: CLAY.maroon }}>
                            ₹{Number(p.sellingPrice || p.price).toLocaleString('en-IN')}
                          </Typography>
                        </TableCell>
                        <TableCell><StockBadge stock={p.stock} /></TableCell>
                        <TableCell>
                          <Chip
                            label={p.isAvailable ? 'Active' : 'Inactive'}
                            size="small"
                            sx={{ bgcolor: p.isAvailable ? '#E8F5E9' : '#FFEBEE', color: p.isAvailable ? '#2E7D32' : '#C62828', fontWeight: 700, fontSize: '0.7rem', borderRadius: 0 }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                            <Tooltip title="Edit">
                              <IconButton size="small" onClick={() => navigate(`/products/${p.id}/edit`)} sx={{ borderRadius: 0, bgcolor: `${CLAY.gold}15`, color: CLAY.maroon }}>
                                <Edit fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton size="small" onClick={() => setDeleting(p)} sx={{ borderRadius: 0, bgcolor: '#FFEBEE', color: '#C62828' }}>
                                <Delete fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={total}
            page={page}
            onPageChange={(_, p) => setPage(p)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value)); setPage(0); }}
          />
        </TableContainer>
      )}

      {/* Grid View */}
      {view === 'grid' && !loading && (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 2.5 }}>
          {products.map((p) => {
            const isSelected = selectedIds.includes(p.id);
            return (
              <ClayCard key={p.id} sx={{ overflow: 'hidden', border: isSelected ? `2px solid ${CLAY.gold}` : 'none' }}>
                <Box sx={{ position: 'relative', height: 150, bgcolor: `${CLAY.gold}08`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Checkbox
                    checked={isSelected}
                    onChange={() => handleSelectOne(p.id)}
                    sx={{ position: 'absolute', top: 4, left: 4, bgcolor: 'rgba(255,255,255,0.7)', borderRadius: 0 }}
                  />
                  {primaryImage(p)
                    ? <img src={primaryImage(p)} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <Box sx={{ fontSize: 48 }}>📦</Box>}
                </Box>
                <Box sx={{ p: 2 }}>
                  <Typography variant="body2" fontWeight={700} noWrap sx={{ color: CLAY.maroon }}>{p.name}</Typography>
                  <Typography variant="caption" sx={{ color: CLAY.warmGrey, display: 'block', mb: 1 }}>{p.category?.name}</Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" fontWeight={800} sx={{ color: CLAY.maroon }}>
                      ₹{Number(p.sellingPrice || p.price).toLocaleString('en-IN')}
                    </Typography>
                    <StockBadge stock={p.stock} />
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, mt: 1.5 }}>
                    <Button size="small" variant="outlined" onClick={() => navigate(`/products/${p.id}/edit`)} sx={{ flex: 1, borderRadius: 0, fontSize: '0.75rem' }}>Edit</Button>
                    <IconButton size="small" onClick={() => setDeleting(p)} sx={{ borderRadius: 0, bgcolor: '#FFEBEE', color: '#C62828' }}>
                      <Delete fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              </ClayCard>
            );
          })}
        </Box>
      )}

      {/* Bulk Stock Dialog */}
      <Dialog open={bulkStockDialogOpen} onClose={() => setBulkStockDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Update Inventory in Bulk</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <TextField
            label="Set Stock Quantity"
            type="number"
            fullWidth
            value={bulkStockValue}
            onChange={(e) => setBulkStockValue(Number(e.target.value))}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setBulkStockDialogOpen(false)} variant="outlined">Cancel</Button>
          <Button onClick={handleBulkStockUpdate} variant="contained">Update Stock</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={!!deleting} onClose={() => setDeleting(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ color: '#C62828' }}>Delete Product?</DialogTitle>
        <DialogContent>
          <Typography>Delete <strong>{deleting?.name}</strong>? This cannot be undone.</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button onClick={() => setDeleting(null)} variant="outlined">{t('common.cancel')}</Button>
          <Button onClick={handleDelete} variant="contained" color="error">{t('common.delete')}</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={snack.severity} variant="filled" sx={{ borderRadius: 0 }}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
};

export default Products;
