import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, TextField, InputAdornment, Chip, MenuItem,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TablePagination, Skeleton, Tooltip, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, Button, Alert, Snackbar, Avatar,
} from '@mui/material';
import { Search, Visibility, FilterList, ShoppingCart } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import ClayCard from '../components/ClayCard';
import { CLAY } from '../theme/theme';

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

const StatusChip = ({ status }) => {
  const s = STATUS_STYLES[status] || { bg: '#F5F5F5', color: '#555' };
  return <Chip label={status} size="small" sx={{ bgcolor: s.bg, color: s.color, fontWeight: 700, fontSize: '0.72rem', borderRadius: 0 }} />;
};

const Orders = () => {
  const navigate = useNavigate();
  const { t }    = useTranslation();
  const [orders, setOrders]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage]         = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal]       = useState(0);
  const [snack, setSnack]       = useState({ open: false, msg: '', severity: 'success' });

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page + 1, limit: rowsPerPage,
        ...(statusFilter && { status: statusFilter }),
      });
      const res = await api.get(`/orders?${params}`);
      setOrders(res.data.data?.orders || []);
      setTotal(res.data.total || 0);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, statusFilter]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const STATUS_OPTIONS = ['PENDING', 'CONFIRMED', 'PACKED', 'DISPATCHED', 'DELIVERED', 'CANCELLED', 'RETURNED', 'REFUNDED'];

  return (
    <Box>
      <PageHeader title={t('orders.title')} subtitle={t('orders.subtitle')} icon={<ShoppingCart />} />

      {/* Filter Bar */}
      <ClayCard sx={{ p: 2, mb: 3, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }} variant="flat">
        <TextField
          size="small"
          placeholder="Search by Order ID or customer..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 18, color: CLAY.warmGrey }} /></InputAdornment> }}
          sx={{ minWidth: 260, '& .MuiOutlinedInput-root': { borderRadius: 0 } }}
        />
        <TextField
          size="small" select value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}
          sx={{ minWidth: 200, '& .MuiOutlinedInput-root': { borderRadius: 0 } }}
          label="Filter by Status"
        >
          <MenuItem value="">All Statuses</MenuItem>
          {STATUS_OPTIONS.map(s => <MenuItem key={s} value={s}><StatusChip status={s} /></MenuItem>)}
        </TextField>
      </ClayCard>

      {/* Status Summary Chips */}
      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mb: 3 }}>
        {['PENDING', 'CONFIRMED', 'DISPATCHED', 'DELIVERED'].map(s => (
          <Chip
            key={s}
            label={`${s}`}
            onClick={() => setStatusFilter(statusFilter === s ? '' : s)}
            sx={{
              bgcolor: statusFilter === s ? STATUS_STYLES[s]?.bg : 'transparent',
              color: statusFilter === s ? STATUS_STYLES[s]?.color : CLAY.warmGrey,
              border: `1.5px solid ${STATUS_STYLES[s]?.color || CLAY.divider}`,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          />
        ))}
      </Box>

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>{t('orders.orderId')}</TableCell>
              <TableCell>{t('orders.customer')}</TableCell>
              <TableCell>{t('orders.date')}</TableCell>
              <TableCell>Items</TableCell>
              <TableCell align="right">{t('orders.amount')}</TableCell>
              <TableCell>{t('orders.paymentMethod')}</TableCell>
              <TableCell>{t('orders.status')}</TableCell>
              <TableCell align="center">{t('common.actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading
              ? Array(8).fill(0).map((_, i) => (
                  <TableRow key={i}>
                    {Array(8).fill(0).map((_, j) => <TableCell key={j}><Skeleton height={36} /></TableCell>)}
                  </TableRow>
                ))
              : orders.map((order) => (
                  <TableRow key={order.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/orders/${order.id}`)}>
                    <TableCell>
                      <Typography variant="body2" fontWeight={700} sx={{ fontFamily: 'monospace', color: CLAY.maroon }}>
                        #{order.id?.slice(0, 8).toUpperCase()}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar sx={{ width: 32, height: 32, fontSize: '0.8rem', bgcolor: `${CLAY.gold}20`, color: CLAY.maroon, fontWeight: 700 }}>
                          {order.user?.name?.charAt(0) || '?'}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight={600} noWrap>{order.user?.name || '—'}</Typography>
                          <Typography variant="caption" sx={{ color: CLAY.warmGrey }}>{order.user?.phone || order.user?.email || ''}</Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: CLAY.warmGrey }}>
                        {new Date(order.createdAt).toLocaleDateString('en-IN')}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={`${order.orderItems?.length || 0} items`} size="small" sx={{ bgcolor: `${CLAY.gold}12`, color: CLAY.maroon, fontWeight: 600, fontSize: '0.72rem' }} />
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight={800} sx={{ color: CLAY.maroon }}>
                        ₹{Number(order.totalAmount).toLocaleString('en-IN')}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label={order.payment?.method || 'COD'} size="small" sx={{ bgcolor: `${CLAY.indigo}12`, color: CLAY.indigo, fontWeight: 700, fontSize: '0.7rem', borderRadius: 0 }} />
                    </TableCell>
                    <TableCell><StatusChip status={order.status} /></TableCell>
                    <TableCell align="center" onClick={(e) => e.stopPropagation()}>
                      <Tooltip title="View Order">
                        <IconButton size="small" onClick={() => navigate(`/orders/${order.id}`)} sx={{ borderRadius: 0, bgcolor: `${CLAY.gold}15`, color: CLAY.maroon }}>
                          <Visibility fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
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

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={snack.severity} variant="filled" sx={{ borderRadius: 0 }}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
};

export default Orders;
