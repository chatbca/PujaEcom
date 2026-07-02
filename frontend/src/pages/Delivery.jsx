import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Grid, Button, Chip, IconButton, Tooltip, Alert,
  TextField, InputAdornment, MenuItem, Skeleton, Snackbar,
} from '@mui/material';
import { LocalShipping, QrCode, CheckCircle, Search, Edit } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import ClayCard from '../components/ClayCard';
import { CLAY } from '../theme/theme';

const COURIERS = ['Shiprocket', 'Delhivery', 'DTDC', 'Ecom Express', 'Manual'];

const Delivery = () => {
  const { t } = useTranslation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [snack, setSnack] = useState({ open: false, msg: '', severity: 'success' });
  const [editingData, setEditingData] = useState({}); // orderId -> { deliveryPartner, trackingNumber }

  const fetchDeliveries = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch PACKED and DISPATCHED orders
      const [resPacked, resDispatched] = await Promise.all([
        api.get('/orders?status=PACKED&limit=50'),
        api.get('/orders?status=DISPATCHED&limit=50')
      ]);

      const packed = resPacked.data.data?.orders || [];
      const dispatched = resDispatched.data.data?.orders || [];
      
      const allDeliveryOrders = [...packed, ...dispatched];
      setOrders(allDeliveryOrders);

      // Initialize editing data
      const initialEditing = {};
      allDeliveryOrders.forEach(o => {
        initialEditing[o.id] = {
          deliveryPartner: o.deliveryPartner || '',
          trackingNumber: o.trackingNumber || ''
        };
      });
      setEditingData(initialEditing);
    } catch (e) {
      setSnack({ open: true, msg: 'Failed to fetch delivery orders', severity: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDeliveries();
  }, [fetchDeliveries]);

  const handleFieldChange = (orderId, field, value) => {
    setEditingData(prev => ({
      ...prev,
      [orderId]: {
        ...prev[orderId],
        [field]: value
      }
    }));
  };

  const handleSaveAndDispatch = async (order, targetStatus) => {
    const edit = editingData[order.id] || {};
    if (!edit.deliveryPartner || !edit.trackingNumber) {
      setSnack({ open: true, msg: 'Courier and Tracking ID are required to dispatch', severity: 'warning' });
      return;
    }

    try {
      await api.patch(`/orders/${order.id}/status`, {
        status: targetStatus,
        deliveryPartner: edit.deliveryPartner,
        trackingNumber: edit.trackingNumber
      });
      setSnack({ open: true, msg: `Order successfully updated to ${targetStatus}!`, severity: 'success' });
      fetchDeliveries();
    } catch (err) {
      setSnack({ open: true, msg: err.response?.data?.message || 'Error updating order', severity: 'error' });
    }
  };

  const filtered = orders.filter(o =>
    o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
    (o.user?.name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box>
      <PageHeader title={t('delivery.title')} subtitle={t('delivery.subtitle')} icon={<LocalShipping />} />

      <Alert severity="info" sx={{ mb: 3, borderRadius: '16px' }}>
        Manage live courier shipments and tracking information. Changes sync immediately with the customer's mobile app.
      </Alert>

      <Box sx={{ mb: 3 }}>
        <TextField
          size="small"
          placeholder="Search by order ID or customer..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 18, color: CLAY.warmGrey }} /></InputAdornment> }}
          sx={{ minWidth: 320, '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
        />
      </Box>

      {loading ? (
        <Grid container spacing={2}>
          {Array(3).fill(0).map((_, i) => (
            <Grid item xs={12} key={i}>
              <Skeleton variant="rectangular" height={100} sx={{ borderRadius: '16px' }} />
            </Grid>
          ))}
        </Grid>
      ) : filtered.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <LocalShipping sx={{ fontSize: 48, color: CLAY.warmGrey }} />
          <Typography variant="h6" sx={{ color: CLAY.warmGrey, mt: 2 }}>No orders need dispatching at this moment.</Typography>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {filtered.map((order) => {
            const edit = editingData[order.id] || { deliveryPartner: '', trackingNumber: '' };
            const isDispatched = order.status === 'DISPATCHED';

            return (
              <ClayCard key={order.id} sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <Box sx={{
                      width: 48, height: 48, borderRadius: '14px', flexShrink: 0,
                      background: CLAY.goldPale || '#FBF2D0',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      border: `1.5px solid rgba(212,175,55,0.2)`, fontSize: 22,
                    }}>
                      <LocalShipping sx={{ color: CLAY.maroon }} />
                    </Box>
                    <Box>
                      <Typography fontWeight={700} sx={{ color: CLAY.maroon, fontFamily: 'monospace' }}>
                        #{order.orderNumber}
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>{order.user?.name || 'Customer'}</Typography>
                      <Typography variant="caption" sx={{ color: CLAY.warmGrey }}>
                        ₹{Number(order.totalAmount).toLocaleString('en-IN')} · {order.items?.length || 0} items
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                    {/* Courier Name Select */}
                    <TextField
                      size="small"
                      select
                      label="Courier"
                      value={edit.deliveryPartner}
                      onChange={(e) => handleFieldChange(order.id, 'deliveryPartner', e.target.value)}
                      sx={{ minWidth: 160, '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                    >
                      <MenuItem value=""><em>Not assigned</em></MenuItem>
                      {COURIERS.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                    </TextField>

                    {/* Tracking ID */}
                    <TextField
                      size="small"
                      label="Tracking ID"
                      value={edit.trackingNumber}
                      onChange={(e) => handleFieldChange(order.id, 'trackingNumber', e.target.value)}
                      placeholder="e.g. SR123456"
                      sx={{ minWidth: 180, '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                      InputProps={{
                        startAdornment: <InputAdornment position="start"><QrCode sx={{ fontSize: 16, color: CLAY.warmGrey }} /></InputAdornment>,
                      }}
                    />

                    {isDispatched ? (
                      <Chip 
                        label="Dispatched" 
                        size="small" 
                        icon={<CheckCircle sx={{ fontSize: '14px !important', color: '#27AE60 !important' }} />} 
                        sx={{ bgcolor: '#E8F5E9', color: '#2E7D32', fontWeight: 700 }} 
                      />
                    ) : (
                      <Chip 
                        label="Needs Dispatch" 
                        size="small" 
                        sx={{ bgcolor: '#FFF3E0', color: '#E65100', fontWeight: 700 }} 
                      />
                    )}

                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<LocalShipping />}
                      onClick={() => handleSaveAndDispatch(order, 'DISPATCHED')}
                      disabled={!edit.deliveryPartner || !edit.trackingNumber}
                      sx={{ borderRadius: '10px', height: 36 }}
                    >
                      {isDispatched ? 'Update Info' : 'Dispatch'}
                    </Button>
                  </Box>
                </Box>
              </ClayCard>
            );
          })}
        </Box>
      )}

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={snack.severity} variant="filled" sx={{ borderRadius: '16px' }}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
};

export default Delivery;
