import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Grid, Button, Chip, Divider, Avatar,
  Step, Stepper, StepLabel, StepConnector, MenuItem, TextField,
  Dialog, DialogTitle, DialogContent, DialogActions, Alert, Snackbar,
  Skeleton, IconButton,
} from '@mui/material';
import {
  ArrowBack, Print, WhatsApp, Edit, LocationOn,
  Payment, Person, ShoppingBag, Notes,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import ClayCard from '../components/ClayCard';
import { CLAY } from '../theme/theme';

const STATUS_FLOW = ['PENDING', 'CONFIRMED', 'PACKED', 'DISPATCHED', 'DELIVERED'];
const STATUS_STYLES = {
  PENDING:    { bg: '#FFF3E0', color: '#E65100' },
  CONFIRMED:  { bg: '#E3F2FD', color: '#1565C0' },
  PACKED:     { bg: '#EDE7F6', color: '#4527A0' },
  DISPATCHED: { bg: '#F3E5F5', color: '#7B1FA2' },
  DELIVERED:  { bg: '#E8F5E9', color: '#2E7D32' },
  CANCELLED:  { bg: '#FFEBEE', color: '#C62828' },
  RETURNED:   { bg: '#FFF8E1', color: '#F57F17' },
  REFUNDED:   { bg: '#FCE4EC', color: '#880E4F' },
};

const InfoSection = ({ icon, title, children }) => (
  <ClayCard sx={{ p: 2.5, height: '100%' }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
      <Box sx={{ width: 36, height: 36, borderRadius: '12px', bgcolor: `${CLAY.gold}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: CLAY.maroon }}>
        {icon}
      </Box>
      <Typography variant="h5" fontWeight={700} sx={{ color: CLAY.maroon }}>{title}</Typography>
    </Box>
    {children}
  </ClayCard>
);

const OrderDetail = () => {
  const { id }   = useParams();
  const navigate = useNavigate();
  const { t }    = useTranslation();
  const [order, setOrder]         = useState(null);
  const [loading, setLoading]     = useState(true);
  const [statusDialog, setStatusDialog] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [updating, setUpdating]   = useState(false);
  const [snack, setSnack]         = useState({ open: false, msg: '', severity: 'success' });

  useEffect(() => {
    api.get(`/orders/${id}`)
      .then(r => setOrder(r.data.data?.order || r.data.data))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleStatusUpdate = async () => {
    setUpdating(true);
    try {
      await api.patch(`/orders/${id}/status`, { status: newStatus });
      setSnack({ open: true, msg: 'Order status updated!', severity: 'success' });
      setStatusDialog(false);
      setOrder(o => ({ ...o, status: newStatus }));
    } catch (e) {
      setSnack({ open: true, msg: e.response?.data?.message || 'Error updating status', severity: 'error' });
    } finally {
      setUpdating(false);
    }
  };

  const activeStep = STATUS_FLOW.indexOf(order?.status);

  if (loading) {
    return (
      <Box>
        <Skeleton height={60} sx={{ borderRadius: 2, mb: 2 }} />
        <Grid container spacing={2.5}>
          {Array(4).fill(0).map((_, i) => <Grid key={i} size={{ xs: 12, md: 6 }}><Skeleton height={200} sx={{ borderRadius: '24px' }} /></Grid>)}
        </Grid>
      </Box>
    );
  }

  if (!order) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography variant="h4" sx={{ color: CLAY.warmGrey }}>Order not found</Typography>
        <Button onClick={() => navigate('/orders')} sx={{ mt: 2 }} variant="outlined">Back to Orders</Button>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title={`Order #${order.id?.slice(0, 8).toUpperCase()}`}
        subtitle={`Placed on ${new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'long' })}`}
        icon="🛒"
        actions={
          <>
            <Button variant="outlined" startIcon={<ArrowBack />} onClick={() => navigate('/orders')}>
              {t('common.back')}
            </Button>
            <Button variant="outlined" startIcon={<Print />} onClick={() => window.print()} className="no-print">
              {t('orders.printInvoice')}
            </Button>
            <Button variant="outlined" startIcon={<WhatsApp />} sx={{ borderColor: '#25D366', color: '#25D366' }}>
              {t('orders.whatsapp')}
            </Button>
            <Button variant="contained" startIcon={<Edit />} onClick={() => { setNewStatus(order.status); setStatusDialog(true); }}>
              {t('orders.updateStatus')}
            </Button>
          </>
        }
      />

      {/* Status Timeline */}
      {!['CANCELLED', 'RETURNED', 'REFUNDED'].includes(order.status) && (
        <ClayCard sx={{ p: 3, mb: 3 }}>
          <Typography variant="h5" fontWeight={700} sx={{ color: CLAY.maroon, mb: 3 }}>{t('orders.timeline')}</Typography>
          <Stepper activeStep={activeStep} alternativeLabel>
            {STATUS_FLOW.map((label, i) => (
              <Step key={label} completed={i <= activeStep}>
                <StepLabel
                  StepIconProps={{
                    sx: {
                      '&.Mui-completed': { color: CLAY.gold },
                      '&.Mui-active': { color: CLAY.maroon },
                    },
                  }}
                >
                  <Typography variant="caption" fontWeight={i <= activeStep ? 700 : 400} sx={{ color: i <= activeStep ? CLAY.maroon : CLAY.warmGrey }}>
                    {t(`orders.statusLabels.${label}`)}
                  </Typography>
                </StepLabel>
              </Step>
            ))}
          </Stepper>
        </ClayCard>
      )}

      {/* Cancelled/Returned Status Banner */}
      {['CANCELLED', 'RETURNED', 'REFUNDED'].includes(order.status) && (
        <Alert
          severity={order.status === 'REFUNDED' ? 'info' : 'error'}
          sx={{ mb: 3, borderRadius: '16px', fontWeight: 600 }}
        >
          This order is <strong>{order.status}</strong>.
        </Alert>
      )}

      <Grid container spacing={2.5}>
        {/* Customer Info */}
        <Grid size={{ xs: 12, md: 6 }}>
          <InfoSection icon={<Person fontSize="small" />} title={t('orders.customer')}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Avatar sx={{ width: 44, height: 44, bgcolor: `${CLAY.gold}20`, color: CLAY.maroon, fontWeight: 700, fontSize: '1.1rem' }}>
                {order.user?.name?.charAt(0)}
              </Avatar>
              <Box>
                <Typography fontWeight={700}>{order.user?.name}</Typography>
                <Typography variant="body2" sx={{ color: CLAY.warmGrey }}>{order.user?.email}</Typography>
                <Typography variant="body2" sx={{ color: CLAY.warmGrey }}>{order.user?.phone}</Typography>
              </Box>
            </Box>
          </InfoSection>
        </Grid>

        {/* Payment Info */}
        <Grid size={{ xs: 12, md: 6 }}>
          <InfoSection icon={<Payment fontSize="small" />} title={t('payments.title')}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" sx={{ color: CLAY.warmGrey }}>Method</Typography>
                <Chip label={order.payment?.method || 'COD'} size="small" sx={{ bgcolor: `${CLAY.indigo}12`, color: CLAY.indigo, fontWeight: 700, fontSize: '0.72rem' }} />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" sx={{ color: CLAY.warmGrey }}>Status</Typography>
                <Chip label={order.payment?.status || 'PENDING'} size="small"
                  sx={{
                    bgcolor: order.payment?.status === 'COMPLETED' ? '#E8F5E9' : '#FFF3E0',
                    color: order.payment?.status === 'COMPLETED' ? '#2E7D32' : '#E65100',
                    fontWeight: 700, fontSize: '0.72rem',
                  }}
                />
              </Box>
              {order.payment?.transactionId && (
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: CLAY.warmGrey }}>Transaction ID</Typography>
                  <Typography variant="body2" fontWeight={600} sx={{ fontFamily: 'monospace' }}>{order.payment.transactionId}</Typography>
                </Box>
              )}
              <Divider />
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography fontWeight={700}>Total Amount</Typography>
                <Typography variant="h5" fontWeight={800} sx={{ color: CLAY.maroon }}>₹{Number(order.totalAmount).toLocaleString('en-IN')}</Typography>
              </Box>
            </Box>
          </InfoSection>
        </Grid>

        {/* Products Ordered */}
        <Grid size={{ xs: 12, md: 8 }}>
          <InfoSection icon={<ShoppingBag fontSize="small" />} title="Products Ordered">
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {(order.orderItems || []).map((item, i) => (
                <Box key={i} sx={{
                  display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5,
                  borderRadius: '14px', bgcolor: `${CLAY.gold}05`,
                  border: `1px solid ${CLAY.divider}`,
                }}>
                  <Box sx={{ width: 48, height: 48, borderRadius: '12px', overflow: 'hidden', bgcolor: `${CLAY.gold}10`, flexShrink: 0 }}>
                    {item.product?.images?.[0]?.url
                      ? <img src={item.product.images[0].url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <Box sx={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>📦</Box>}
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={700} noWrap>
                      {item.product?.name || item.pujaBucket?.name || `Item ${i + 1}`}
                    </Typography>
                    <Typography variant="caption" sx={{ color: CLAY.warmGrey }}>
                      Qty: {item.quantity} × ₹{Number(item.price).toLocaleString('en-IN')}
                    </Typography>
                  </Box>
                  <Typography variant="body2" fontWeight={800} sx={{ color: CLAY.maroon, flexShrink: 0 }}>
                    ₹{(item.quantity * Number(item.price)).toLocaleString('en-IN')}
                  </Typography>
                </Box>
              ))}
              <Divider />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Typography variant="h5" fontWeight={800} sx={{ color: CLAY.maroon }}>
                  Total: ₹{Number(order.totalAmount).toLocaleString('en-IN')}
                </Typography>
              </Box>
            </Box>
          </InfoSection>
        </Grid>

        {/* Shipping Address */}
        <Grid size={{ xs: 12, md: 4 }}>
          <InfoSection icon={<LocationOn fontSize="small" />} title={t('orders.address')}>
            {order.address ? (
              <Box sx={{ lineHeight: 1.8 }}>
                <Typography fontWeight={700}>{order.address.name}</Typography>
                <Typography variant="body2" sx={{ color: CLAY.warmGrey }}>{order.address.phone}</Typography>
                <Typography variant="body2" sx={{ color: CLAY.warmGrey }}>{order.address.line1}</Typography>
                {order.address.line2 && <Typography variant="body2" sx={{ color: CLAY.warmGrey }}>{order.address.line2}</Typography>}
                <Typography variant="body2" sx={{ color: CLAY.warmGrey }}>{order.address.city}, {order.address.state} — {order.address.pincode}</Typography>
              </Box>
            ) : (
              <Typography variant="body2" sx={{ color: CLAY.warmGrey }}>No address on record</Typography>
            )}
          </InfoSection>
        </Grid>
      </Grid>

      {/* Update Status Dialog */}
      <Dialog open={statusDialog} onClose={() => setStatusDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontFamily: '"Cinzel", serif', color: CLAY.maroon }}>
          {t('orders.updateStatus')}
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <TextField
            select fullWidth label="New Status" value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
          >
            {['PENDING','CONFIRMED','PACKED','DISPATCHED','DELIVERED','CANCELLED','RETURNED','REFUNDED'].map(s => (
              <MenuItem key={s} value={s}>
                <Chip
                  label={t(`orders.statusLabels.${s}`)}
                  size="small"
                  sx={{
                    bgcolor: STATUS_STYLES[s]?.bg,
                    color: STATUS_STYLES[s]?.color,
                    fontWeight: 700, fontSize: '0.72rem',
                  }}
                />
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button onClick={() => setStatusDialog(false)} variant="outlined">{t('common.cancel')}</Button>
          <Button onClick={handleStatusUpdate} variant="contained" disabled={updating}>
            {updating ? t('common.loading') : t('common.update')}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={snack.severity} variant="filled" sx={{ borderRadius: '16px' }}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
};

export default OrderDetail;
