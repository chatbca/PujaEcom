import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Divider,
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, HighlightOff as RemoveIcon } from '@mui/icons-material';
import api from '../services/api';

const PujaKits = () => {
  const [kits, setKits] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Dialog state
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedKit, setSelectedKit] = useState(null);

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [discountPercentage, setDiscountPercentage] = useState(10);
  const [image, setImage] = useState('');
  const [selectedItems, setSelectedItems] = useState([]); // [{ productId, quantity, price, name }]

  // Add Item to Kit state stubs
  const [currentProductId, setCurrentProductId] = useState('');
  const [currentQuantity, setCurrentQuantity] = useState(1);

  const fetchKitsAndProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const prodRes = await api.get('/products?limit=100').catch(() => ({
        data: { data: { products: [
          { id: '1', name: 'Handcrafted Brass Puja Thali', price: 650.00 },
          { id: '2', name: 'Natural Sandalwood Sticks', price: 150.00 },
        ] } }
      }));
      setProducts(prodRes.data.data.products);

      const bucketRes = await api.get('/puja-buckets');
      setKits(bucketRes.data.data.pujaBuckets);
    } catch (err) {
      console.warn('API error, using mock kits', err);
      const mockKits = [
        {
          id: '1',
          name: 'Daily Worship Kit',
          description: 'Essential items for everyday worship rituals',
          price: 720.00,
          originalPrice: 800.00,
          savings: 80.00,
          image: 'https://images.unsplash.com/photo-1561571994-3c61c554181a?w=400',
          items: [
            { id: 'item1', quantity: 1, product: { name: 'Handcrafted Brass Puja Thali', price: 650.00 } },
            { id: 'item2', quantity: 1, product: { name: 'Natural Sandalwood Sticks', price: 150.00 } },
          ],
        },
      ];
      setKits(mockKits);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKitsAndProducts();
  }, []);

  const handleOpenCreate = () => {
    setSelectedKit(null);
    setName('');
    setDescription('');
    setDiscountPercentage(10);
    setImage('');
    setSelectedItems([]);
    setOpenDialog(true);
  };

  const handleOpenEdit = (kit) => {
    setSelectedKit(kit);
    setName(kit.name);
    setDescription(kit.description);
    // Stored price in DB, reconstruct discount from originalPrice
    const orig = kit.originalPrice || 800;
    const finalPrice = kit.price || 720;
    const disc = Math.round(((orig - finalPrice) / orig) * 100);
    setDiscountPercentage(disc || 10);
    setImage(kit.image || '');
    
    // Map items from database format
    const itemsMapped = kit.items.map((i) => ({
      productId: i.productId || i.product.id || '1',
      name: i.product.name,
      price: parseFloat(i.product.price),
      quantity: i.quantity,
    }));
    setSelectedItems(itemsMapped);
    setOpenDialog(true);
  };

  const handleAddItem = () => {
    if (!currentProductId) return;
    const productObj = products.find((p) => p.id === currentProductId);
    if (!productObj) return;

    // Check if already selected
    const existing = selectedItems.find((item) => item.productId === currentProductId);
    if (existing) {
      setSelectedItems(
        selectedItems.map((item) =>
          item.productId === currentProductId
            ? { ...item, quantity: item.quantity + parseInt(currentQuantity, 10) }
            : item
        )
      );
    } else {
      setSelectedItems([
        ...selectedItems,
        {
          productId: currentProductId,
          name: productObj.name,
          price: parseFloat(productObj.price),
          quantity: parseInt(currentQuantity, 10),
        },
      ]);
    }

    setCurrentProductId('');
    setCurrentQuantity(1);
  };

  const handleRemoveItem = (productId) => {
    setSelectedItems(selectedItems.filter((item) => item.productId !== productId));
  };

  // Dynamic pricing calculation helper
  const calculateTotals = () => {
    const originalPrice = selectedItems.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
    const discountAmount = originalPrice * (discountPercentage / 100);
    const finalPrice = originalPrice - discountAmount;
    const savings = originalPrice - finalPrice;

    return {
      originalPrice: originalPrice.toFixed(2),
      finalPrice: finalPrice.toFixed(2),
      savings: savings.toFixed(2),
    };
  };

  const totals = calculateTotals();

  const handleSaveKit = async () => {
    setError('');
    if (selectedItems.length === 0) {
      setError('A kit must contain at least 1 product');
      return;
    }

    const payload = {
      name,
      description,
      discountPercentage,
      image: image || undefined,
      items: selectedItems.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
    };

    try {
      if (selectedKit) {
        await api.put(`/puja-buckets/${selectedKit.id}`, payload);
      } else {
        await api.post('/puja-buckets', payload);
      }
      fetchKitsAndProducts();
      setOpenDialog(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save kit.');
    }
  };

  const handleDeleteKit = async (id) => {
    if (window.confirm('Are you sure you want to delete this Puja Kit?')) {
      try {
        await api.delete(`/puja-buckets/${id}`);
        fetchKitsAndProducts();
      } catch (err) {
        alert('Failed to delete Puja Kit.');
      }
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h3" fontWeight="800">
          Puja Kit (Bucket) Customizer
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleOpenCreate}
          sx={{ fontWeight: 600 }}
        >
          Customize Kit
        </Button>
      </Box>

      {/* Grid of kits */}
      <Grid container spacing={3}>
        {kits.map((kit) => (
          <Grid xs={12} md={6} lg={4} key={kit.id}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 3 }}>
              <CardMedia
                component="img"
                height="160"
                image={kit.image || 'https://images.unsplash.com/photo-1561571994-3c61c554181a?w=400'}
                alt={kit.name}
              />
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography gutterBottom variant="h4" fontWeight="700">
                  {kit.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                  {kit.description}
                </Typography>
                <Divider sx={{ my: 1.5 }} />
                
                {/* Product breakdown list */}
                <Typography variant="subtitle2" color="primary" sx={{ mb: 1, fontWeight: 700 }}>
                  Included Items:
                </Typography>
                <List dense>
                  {kit.items.map((i, idx) => (
                    <ListItem key={idx} sx={{ p: 0 }}>
                      <ListItemText>
                        <Typography sx={{ fontSize: '0.8rem' }}>
                          • {i.product.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                          Qty: {i.quantity} x Rs. {i.product.price}
                        </Typography>
                      </ListItemText>
                    </ListItem>
                  ))}
                </List>
                
                <Divider sx={{ my: 1.5 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="caption" sx={{ textDecoration: 'line-through', color: 'text.secondary' }}>
                    MRP: Rs. {kit.originalPrice || kit.price}
                  </Typography>
                  <Typography variant="h5" color="secondary.main" fontWeight="800">
                    Selling: Rs. {kit.price}
                  </Typography>
                </Box>
              </CardContent>
              <CardActions sx={{ justifyContent: 'flex-end', px: 2, pb: 2 }}>
                <IconButton onClick={() => handleOpenEdit(kit)} color="primary"><EditIcon fontSize="small" /></IconButton>
                <IconButton onClick={() => handleDeleteKit(kit.id)} color="error"><DeleteIcon fontSize="small" /></IconButton>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Puja Kit Creator dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {selectedKit ? 'Edit Custom Puja Kit' : 'Design Custom Puja Kit'}
        </DialogTitle>
        <DialogContent dividers>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Grid container spacing={3}>
            {/* Left Inputs */}
            <Grid xs={12} md={6}>
              <TextField
                label="Kit Name"
                fullWidth
                value={name}
                onChange={(e) => setName(e.target.value)}
                margin="normal"
              />
              <TextField
                label="Description"
                fullWidth
                multiline
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                margin="normal"
              />
              <TextField
                label="Banner Image URL"
                fullWidth
                value={image}
                onChange={(e) => setImage(e.target.value)}
                margin="normal"
              />
              
              <TextField
                label="Bundle Discount Percentage"
                type="number"
                fullWidth
                value={discountPercentage}
                onChange={(e) => setDiscountPercentage(e.target.value)}
                margin="normal"
                slotProps={{
                  input: {
                    endAdornment: <Typography>% Off</Typography>,
                  }
                }}
              />
            </Grid>

            {/* Right Items Selector */}
            <Grid xs={12} md={6}>
              <Typography variant="h5" sx={{ mb: 2, fontWeight: 700 }}>Select Kit Items</Typography>
              <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', mb: 2 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Product</InputLabel>
                  <Select
                    value={currentProductId}
                    onChange={(e) => setCurrentProductId(e.target.value)}
                    label="Product"
                  >
                    {products.map((p) => (
                      <MenuItem key={p.id} value={p.id}>
                        {p.name} (Rs. {p.price})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                
                <TextField
                  type="number"
                  label="Qty"
                  value={currentQuantity}
                  onChange={(e) => setCurrentQuantity(e.target.value)}
                  sx={{ width: 80 }}
                  size="small"
                />

                <Button variant="outlined" onClick={handleAddItem} sx={{ fontWeight: 600 }}>
                  Add
                </Button>
              </Box>

              {/* Added Items List */}
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>Selected Products:</Typography>
              <Paper variant="outlined" sx={{ p: 1.5, maxHeight: 180, overflowY: 'auto', borderRadius: 2 }}>
                {selectedItems.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                    No items selected yet.
                  </Typography>
                ) : (
                  selectedItems.map((item) => (
                    <Box key={item.productId} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="body2">{item.name} (x{item.quantity})</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2" fontWeight="600">Rs. {item.price * item.quantity}</Typography>
                        <IconButton onClick={() => handleRemoveItem(item.productId)} size="small" color="error">
                          <RemoveIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>
                  ))
                )}
              </Paper>

              <Divider sx={{ my: 2 }} />

              {/* Live Calculator displays */}
              <Box sx={{ p: 2, bgcolor: 'background.neutral', borderRadius: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Calculated Base MRP:</Typography>
                  <Typography variant="body2" fontWeight="600">Rs. {totals.originalPrice}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" color="success.main">Bundle Savings ({discountPercentage}%):</Typography>
                  <Typography variant="body2" color="success.main" fontWeight="600">- Rs. {totals.savings}</Typography>
                </Box>
                <Divider sx={{ my: 1 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="subtitle1" fontWeight="700">Final Selling Price:</Typography>
                  <Typography variant="subtitle1" color="secondary.main" fontWeight="800">Rs. {totals.finalPrice}</Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setOpenDialog(false)} color="inherit">Cancel</Button>
          <Button onClick={handleSaveKit} variant="contained">
            Save Kit
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PujaKits;
