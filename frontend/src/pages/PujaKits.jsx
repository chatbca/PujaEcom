import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Button, Grid, TextField, InputAdornment,
  IconButton, Chip, Divider, Alert, Snackbar, Dialog,
  DialogTitle, DialogContent, DialogActions, Slider, CircularProgress,
  List, ListItem, ListItemText, MenuItem,
} from '@mui/material';
import {
  Add, Delete, Search, Save, ShoppingBag, Spa as SpaIcon, Edit as EditIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import ClayCard from '../components/ClayCard';
import { CLAY } from '../theme/theme';

const PujaKits = () => {
  const { t } = useTranslation();
  const [kits, setKits]         = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing]   = useState(null);
  const [saving, setSaving]     = useState(false);
  const [snack, setSnack]       = useState({ open: false, msg: '', severity: 'success' });

  // Kit form state
  const [kitName, setKitName]       = useState('');
  const [kitDesc, setKitDesc]       = useState('');
  const [kitImage, setKitImage]     = useState('');
  const [discount, setDiscount]     = useState(10);
  const [items, setItems]           = useState([]);
  const [productSearch, setProductSearch] = useState('');
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      const term = productSearch.trim();
      try {
        const url = term 
          ? `/products?search=${encodeURIComponent(term)}&limit=20` 
          : `/products?limit=20`;
        const res = await api.get(url);
        setFilteredProducts(res.data.data?.products || []);
      } catch (err) {
        console.error('Error searching products:', err);
        setFilteredProducts([]);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [productSearch]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await api.post('/media/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data?.data?.url) {
        setKitImage(res.data.data.url);
        setSnack({ open: true, msg: 'Image uploaded to Cloudinary!', severity: 'success' });
      } else {
        throw new Error('Failed to get URL');
      }
    } catch (err) {
      console.error('Image upload failed:', err);
      setSnack({ open: true, msg: err.response?.data?.message || 'Error uploading image', severity: 'error' });
    } finally {
      setUploadingImage(false);
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [kitRes, prodRes] = await Promise.all([
        api.get('/puja-buckets').catch(() => ({ data: { data: { pujaBuckets: [] } } })),
        api.get('/products?limit=100').catch(() => ({ data: { data: { products: [] } } })),
      ]);
      setKits(kitRes.data.data?.pujaBuckets || []);
      setProducts(prodRes.data.data?.products || []);
    } finally {
      setLoading(false);
    }
  };

  const calcTotals = () => {
    const orig = items.reduce((s, i) => s + Number(i.price) * i.qty, 0);
    const savings = orig * (discount / 100);
    return { orig: orig.toFixed(2), savings: savings.toFixed(2), final: (orig - savings).toFixed(2) };
  };
  const totals = calcTotals();

  const openCreate = () => {
    setEditing(null); setKitName(''); setKitDesc(''); setKitImage(''); setDiscount(10); setItems([]);
    setDialogOpen(true);
  };

  const openEdit = (kit) => {
    setEditing(kit);
    setKitName(kit.name); setKitDesc(kit.description || ''); setKitImage(kit.image || '');
    const orig = kit.originalPrice || kit.price || 0;
    const final = kit.price || 0;
    setDiscount(orig > 0 ? Math.round(((orig - final) / orig) * 100) : 10);
    setItems((kit.items || []).map(i => ({ productId: i.productId || i.product?.id, name: i.product?.name, price: Number(i.product?.price || 0), qty: i.quantity })));
    setDialogOpen(true);
  };

  const addProduct = (p) => {
    const existing = items.find(i => i.productId === p.id);
    if (existing) {
      setItems(items.map(i => i.productId === p.id ? { ...i, qty: i.qty + 1 } : i));
    } else {
      setItems([...items, { productId: p.id, name: p.name, price: Number(p.sellingPrice || p.price), qty: 1 }]);
    }
    setProductSearch('');
    setFilteredProducts([]);
  };

  const updateQty = (productId, qty) => {
    if (qty < 1) return;
    setItems(items.map(i => i.productId === productId ? { ...i, qty } : i));
  };

  const removeItem = (productId) => setItems(items.filter(i => i.productId !== productId));

  const saveKit = async () => {
    if (!kitName || kitName.trim().length < 2) {
      setSnack({ open: true, msg: 'Kit name must be at least 2 characters', severity: 'error' });
      return;
    }
    if (!kitDesc || kitDesc.trim().length < 10) {
      setSnack({ open: true, msg: 'Description must be at least 10 characters', severity: 'error' });
      return;
    }
    if (items.length === 0) {
      setSnack({ open: true, msg: 'At least 1 item is required in the kit', severity: 'error' });
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: kitName, description: kitDesc, discountPercentage: discount,
        image: kitImage || undefined,
        items: items.map(i => ({ productId: i.productId, quantity: i.qty })),
      };
      if (editing) {
        await api.put(`/puja-buckets/${editing.id}`, payload);
      } else {
        await api.post('/puja-buckets', payload);
      }
      setSnack({ open: true, msg: editing ? 'Kit updated!' : 'Kit created!', severity: 'success' });
      setDialogOpen(false);
      loadData();
    } catch (e) {
      setSnack({ open: true, msg: e.response?.data?.message || 'Error saving kit', severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const deleteKit = async (id) => {
    if (!window.confirm('Delete this kit?')) return;
    await api.delete(`/puja-buckets/${id}`).catch(() => {});
    loadData();
  };

  return (
    <Box>
      <PageHeader
        title={t('pujaKits.subtitle')}
        subtitle={t('pujaKits.title')}
        icon={<SpaIcon />}
        actions={
          <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
            {t('pujaKits.newKit')}
          </Button>
        }
      />

      <Grid container spacing={2.5}>
        {loading
          ? Array(3).fill(0).map((_, i) => (
              <Grid key={i} size={{ xs: 12, md: 6, lg: 4 }}>
                <ClayCard sx={{ p: 0, height: 380 }}>
                  <Box sx={{ height: 160, bgcolor: `${CLAY.gold}10` }} />
                  <Box sx={{ p: 2.5 }}>
                    {Array(3).fill(0).map((_, j) => (
                      <Box key={j} sx={{ height: 16, bgcolor: `${CLAY.gold}15`, borderRadius: 1, mb: 1 }} />
                    ))}
                  </Box>
                </ClayCard>
              </Grid>
            ))
          : kits.map((kit) => {
              const orig = Number(kit.originalPrice || kit.price || 0);
              const final = Number(kit.price || 0);
              const pct = orig > 0 ? Math.round(((orig - final) / orig) * 100) : 0;
              return (
                <Grid key={kit.id} size={{ xs: 12, md: 6, lg: 4 }}>
                  <ClayCard sx={{ overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <Box sx={{ height: 160, bgcolor: `${CLAY.gold}08`, position: 'relative', overflow: 'hidden' }}>
                      {kit.image
                        ? <img src={kit.image} alt={kit.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}><SpaIcon sx={{ fontSize: 56, color: CLAY.gold }} /></Box>}
                      {pct > 0 && (
                        <Chip label={`${pct}% OFF`} size="small" sx={{
                          position: 'absolute', top: 12, right: 12,
                          bgcolor: '#27AE60', color: '#fff', fontWeight: 800, borderRadius: '8px',
                        }} />
                      )}
                    </Box>
                    <Box sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <Typography variant="h5" fontWeight={700} sx={{ color: CLAY.maroon, mb: 0.5 }}>{kit.name}</Typography>
                      {kit.description && (
                        <Typography variant="caption" sx={{ color: CLAY.warmGrey, display: 'block', mb: 1.5 }} noWrap>{kit.description}</Typography>
                      )}

                      {/* Items list */}
                      <Box sx={{ flex: 1, mb: 1.5 }}>
                        {(kit.items || []).slice(0, 4).map((item, i) => (
                          <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5, borderBottom: `1px solid ${CLAY.divider}` }}>
                            <Typography variant="caption" sx={{ color: CLAY.charcoal || '#231F20', fontWeight: 500 }} noWrap>{item.product?.name}</Typography>
                            <Typography variant="caption" sx={{ color: CLAY.warmGrey, flexShrink: 0, ml: 1 }}>×{item.quantity}</Typography>
                          </Box>
                        ))}
                        {kit.items?.length > 4 && (
                          <Typography variant="caption" sx={{ color: CLAY.gold, fontWeight: 600 }}>+{kit.items.length - 4} more items</Typography>
                        )}
                      </Box>

                      <Divider sx={{ mb: 1.5 }} />
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                        {orig > final && (
                          <Typography variant="caption" sx={{ textDecoration: 'line-through', color: CLAY.warmGrey }}>
                            ₹{orig.toLocaleString('en-IN')}
                          </Typography>
                        )}
                        <Typography variant="h5" fontWeight={800} sx={{ color: CLAY.maroon }}>
                          ₹{final.toLocaleString('en-IN')}
                        </Typography>
                        {kit.savings > 0 && (
                          <Chip label={`Save ₹${Number(kit.savings).toFixed(0)}`} size="small" sx={{ bgcolor: '#E8F5E9', color: '#2E7D32', fontWeight: 700, fontSize: '0.7rem' }} />
                        )}
                      </Box>

                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button size="small" variant="outlined" onClick={() => openEdit(kit)} sx={{ flex: 1, borderRadius: '10px' }}>Edit</Button>
                        <IconButton size="small" onClick={() => deleteKit(kit.id)} sx={{ borderRadius: '10px', bgcolor: '#FFEBEE', color: '#C62828' }}>
                          <Delete fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>
                  </ClayCard>
                </Grid>
              );
            })}
      </Grid>

      {/* Kit Composer Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontFamily: '"Cinzel", serif', color: CLAY.maroon, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: 1 }}>
          {editing ? <EditIcon /> : <SpaIcon />}
          {editing ? 'Edit Puja Kit' : 'Sacred Kit Composer'}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={3}>
            {/* Left: Kit Details */}
            <Grid size={{ xs: 12, md: 5 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField label={t('pujaKits.name')} fullWidth value={kitName} onChange={e => setKitName(e.target.value)} />
                <TextField label={t('pujaKits.description')} fullWidth multiline rows={2} value={kitDesc} onChange={e => setKitDesc(e.target.value)} />
                <Box>
                  <TextField 
                    label="Banner Image URL" 
                    fullWidth 
                    value={kitImage} 
                    onChange={e => setKitImage(e.target.value)} 
                    placeholder="https://..." 
                    sx={{ mb: 1.5 }}
                  />
                  <Button
                    variant="outlined"
                    component="label"
                    disabled={uploadingImage}
                    fullWidth
                    sx={{ textTransform: 'none', borderStyle: 'dashed', borderRadius: '8px' }}
                  >
                    {uploadingImage ? 'Uploading to Cloudinary...' : 'Or Upload Local Image File'}
                    <input
                      type="file"
                      hidden
                      accept="image/*"
                      onChange={handleImageUpload}
                    />
                  </Button>
                </Box>

                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" fontWeight={700}>{t('pujaKits.discount')}</Typography>
                    <Chip label={`${discount}%`} size="small" sx={{ bgcolor: CLAY.goldPale || '#FBF2D0', color: CLAY.maroon, fontWeight: 800 }} />
                  </Box>
                  <Slider
                    value={discount} onChange={(_, v) => setDiscount(v)}
                    min={0} max={50} step={1}
                    sx={{ color: CLAY.gold, '& .MuiSlider-thumb': { bgcolor: CLAY.maroon } }}
                  />
                </Box>

                {/* Price Summary */}
                <ClayCard sx={{ p: 2 }} variant="pressed">
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="caption" sx={{ color: CLAY.warmGrey }}>Original Price</Typography>
                    <Typography variant="body2" fontWeight={600}>₹{Number(totals.orig).toLocaleString('en-IN')}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="caption" sx={{ color: '#27AE60' }}>Bundle Savings</Typography>
                    <Typography variant="body2" fontWeight={600} sx={{ color: '#27AE60' }}>−₹{Number(totals.savings).toLocaleString('en-IN')}</Typography>
                  </Box>
                  <Divider sx={{ my: 1 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" fontWeight={700}>Final Price</Typography>
                    <Typography variant="h5" fontWeight={800} sx={{ color: CLAY.maroon }}>₹{Number(totals.final).toLocaleString('en-IN')}</Typography>
                  </Box>
                </ClayCard>
              </Box>
            </Grid>

            {/* Right: Product Selector + Kit Preview */}
            <Grid size={{ xs: 12, md: 7 }}>
              <Typography variant="h5" fontWeight={700} sx={{ color: CLAY.maroon, mb: 1.5 }}>
                {t('pujaKits.searchProduct')}
              </Typography>

              {/* Product Search */}
              <Box sx={{ mb: 2.5 }}>
                <TextField
                  fullWidth size="small"
                  placeholder={t('pujaKits.searchProduct')}
                  value={productSearch}
                  onChange={e => setProductSearch(e.target.value)}
                  InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 18, color: CLAY.warmGrey }} /></InputAdornment> }}
                  sx={{ mb: 1.5 }}
                />
                <Box sx={{ border: `1.5px solid ${CLAY.gold}30`, borderRadius: '12px', maxHeight: 150, overflowY: 'auto', bgcolor: '#fff' }}>
                  {filteredProducts.length === 0 ? (
                    <Box sx={{ p: 2, textAlign: 'center', color: CLAY.warmGrey }}>
                      <Typography variant="body2">No products found</Typography>
                    </Box>
                  ) : (
                    filteredProducts.map(p => (
                      <Box
                        key={p.id}
                        onClick={() => addProduct(p)}
                        sx={{ 
                          px: 2, py: 1.25, cursor: 'pointer', borderBottom: `1px solid ${CLAY.divider}`, 
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          transition: 'background-color 0.2s',
                          '&:hover': { bgcolor: CLAY.goldPale || '#FBF2D0' }, 
                          '&:last-child': { borderBottom: 'none' } 
                        }}
                      >
                        <Box sx={{ minWidth: 0, flex: 1, mr: 1.5 }}>
                          <Typography variant="body2" fontWeight={600} noWrap>{p.name}</Typography>
                          <Typography variant="caption" sx={{ color: CLAY.warmGrey }}>SKU: {p.sku}</Typography>
                        </Box>
                        <Typography variant="body2" fontWeight={700} sx={{ color: CLAY.maroon, flexShrink: 0 }}>
                          ₹{Number(p.sellingPrice || p.price).toLocaleString('en-IN')}
                        </Typography>
                      </Box>
                    ))
                  )}
                </Box>
              </Box>

              {/* Kit Items Preview */}
              <Typography variant="overline" sx={{ color: CLAY.warmGrey, display: 'block', mb: 1 }}>
                {t('pujaKits.kitPreview')} ({items.length} items)
              </Typography>
              <Box sx={{ minHeight: 180, maxHeight: 280, overflowY: 'auto', border: `1.5px dashed ${CLAY.gold}`, borderRadius: '16px', p: 1.5 }}>
                {items.length === 0 ? (
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 160, gap: 1 }}>
                    <ShoppingBag sx={{ fontSize: 32, color: CLAY.warmGrey }} />
                    <Typography variant="body2" sx={{ color: CLAY.warmGrey }}>{t('pujaKits.noItems')}</Typography>
                  </Box>
                ) : items.map(item => (
                  <Box key={item.productId} sx={{
                    display: 'flex', alignItems: 'center', gap: 1.5, py: 1,
                    borderBottom: `1px solid ${CLAY.divider}`, '&:last-child': { borderBottom: 'none' },
                  }}>
                    <Box sx={{
                      width: 32, height: 32, borderRadius: '10px', flexShrink: 0,
                      bgcolor: `${CLAY.gold}15`, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}><SpaIcon sx={{ color: CLAY.gold, fontSize: 16 }} /></Box>
                    <Typography variant="body2" fontWeight={600} sx={{ flex: 1, minWidth: 0 }} noWrap>{item.name}</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <IconButton size="small" onClick={() => updateQty(item.productId, item.qty - 1)} sx={{ width: 24, height: 24, borderRadius: '8px', bgcolor: CLAY.divider }}>
                        <Typography variant="caption" fontWeight={800}>−</Typography>
                      </IconButton>
                      <Typography variant="body2" fontWeight={700} sx={{ width: 24, textAlign: 'center' }}>{item.qty}</Typography>
                      <IconButton size="small" onClick={() => updateQty(item.productId, item.qty + 1)} sx={{ width: 24, height: 24, borderRadius: '8px', bgcolor: CLAY.divider }}>
                        <Typography variant="caption" fontWeight={800}>+</Typography>
                      </IconButton>
                    </Box>
                    <Typography variant="body2" fontWeight={700} sx={{ color: CLAY.maroon, minWidth: 60, textAlign: 'right' }}>
                      ₹{(item.price * item.qty).toLocaleString('en-IN')}
                    </Typography>
                    <IconButton size="small" onClick={() => removeItem(item.productId)} sx={{ color: '#C62828' }}>
                      <Delete fontSize="small" />
                    </IconButton>
                  </Box>
                ))}
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button onClick={() => setDialogOpen(false)} variant="outlined">{t('common.cancel')}</Button>
          <Button onClick={saveKit} variant="contained" disabled={saving} startIcon={saving ? <CircularProgress size={16} /> : <Save />}>
            {saving ? t('common.loading') : (editing ? t('common.update') : t('pujaKits.newKit'))}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={snack.severity} variant="filled" sx={{ borderRadius: '16px' }}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
};

export default PujaKits;
