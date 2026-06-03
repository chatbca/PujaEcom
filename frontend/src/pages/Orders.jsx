import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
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
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Grid,
  Divider,
  Stepper,
  Step,
  StepLabel,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import {
  Visibility as ViewIcon,
  Search as SearchIcon,
  Print as PrintIcon,
} from '@mui/icons-material';
import api from '../services/api';

const orderStatuses = [
  'PENDING',
  'CONFIRMED',
  'PACKED',
  'DISPATCHED',
  'DELIVERED',
  'CANCELLED',
  'REFUNDED',
];

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);

  // Detail Modal state
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [internalNotes, setInternalNotes] = useState('');
  const [orderStatus, setOrderStatus] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await api.get('/orders', {
        params: {
          page: page + 1,
          limit: rowsPerPage,
          status: statusFilter || undefined,
        },
      });
      setOrders(response.data.data.orders);
      setTotal(response.data.total);
    } catch (err) {
      console.warn('API error, using mock orders', err);
      const mockOrders = [
        {
          id: '5c9f7801-941f-4244-8375-c8ce1f8aaf2b',
          userId: 'user1',
          user: { name: 'Rohan Sharma', email: 'rohan@sharma.com', phone: '9876543210' },
          address: { streetAddress: 'Flat 402, Sai Residency', city: 'Varanasi', state: 'Uttar Pradesh', postalCode: '221001' },
          totalAmount: 720.00,
          status: 'PENDING',
          createdAt: new Date().toISOString(),
          payment: { method: 'COD', status: 'PENDING' },
          items: [
            { id: '1', quantity: 1, price: 720.00, product: { name: 'Daily Worship Kit' } },
          ],
        },
      ];
      setOrders(mockOrders);
      setTotal(mockOrders.length);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page, rowsPerPage, statusFilter]);

  const handleOpenDetail = (order) => {
    setSelectedOrder(order);
    setOrderStatus(order.status);
    setInternalNotes(order.internalNotes || '');
    setOpenDialog(true);
  };

  const handleUpdateStatus = async () => {
    if (!selectedOrder) return;
    try {
      await api.patch(`/orders/${selectedOrder.id}/status`, { status: orderStatus });
      fetchOrders();
      setOpenDialog(false);
    } catch (err) {
      alert('Failed to update status.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const getStepActive = (status) => {
    switch (status) {
      case 'PENDING': return 0;
      case 'CONFIRMED': return 1;
      case 'PACKED': return 2;
      case 'DISPATCHED': return 3;
      case 'DELIVERED': return 4;
      default: return 0;
    }
  };

  return (
    <Box>
      <Typography variant="h3" fontWeight="800" sx={{ mb: 4 }}>
        Order Management
      </Typography>

      {/* Query Filters */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid xs={12} md={6} sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
            <SearchIcon color="action" />
            <TextField
              placeholder="Search orders by customer or ID..."
              variant="standard"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              fullWidth
              slotProps={{ input: { disableUnderline: true } }}
            />
          </Grid>
          <Grid xs={12} md={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Filter by Status</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(0);
                }}
                label="Filter by Status"
              >
                <MenuItem value="">All Statuses</MenuItem>
                {orderStatuses.map((s) => (
                  <MenuItem key={s} value={s}>{s}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {/* Orders Table */}
      <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Order ID</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Total</TableCell>
              <TableCell>Payment Method</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                  No orders placed.
                </TableCell>
              </TableRow>
            ) : (
              orders.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight="600">{row.id.substring(0, 8).toUpperCase()}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="600">{row.user.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{row.user.email}</Typography>
                  </TableCell>
                  <TableCell>{new Date(row.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>Rs. {row.totalAmount}</TableCell>
                  <TableCell>
                    <Chip label={row.payment?.method || 'COD'} variant="outlined" size="small" />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={row.status}
                      size="small"
                      color={
                        row.status === 'DELIVERED' ? 'success' :
                        row.status === 'CANCELLED' ? 'error' :
                        row.status === 'PENDING' ? 'warning' : 'primary'
                      }
                      sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton onClick={() => handleOpenDetail(row)} color="primary">
                      <ViewIcon fontSize="small" />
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

      {/* Detailed Order view */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h5" fontWeight="700">
            Order Details ({selectedOrder?.id.substring(0, 8).toUpperCase()})
          </Typography>
          <Button startIcon={<PrintIcon />} onClick={handlePrint} variant="outlined" size="small">
            Print Invoice
          </Button>
        </DialogTitle>
        <DialogContent dividers>
          {selectedOrder && (
            <Grid container spacing={3}>
              {/* Stepper Timeline */}
              {selectedOrder.status !== 'CANCELLED' && selectedOrder.status !== 'REFUNDED' && (
                <Grid xs={12}>
                  <Stepper activeStep={getStepActive(selectedOrder.status)} alternativeLabel sx={{ py: 2 }}>
                    {['Pending', 'Confirmed', 'Packed', 'Dispatched', 'Delivered'].map((label) => (
                      <Step key={label}>
                        <StepLabel>{label}</StepLabel>
                      </Step>
                    ))}
                  </Stepper>
                  <Divider sx={{ my: 2 }} />
                </Grid>
              )}

              {/* Left Column: Customer details */}
              <Grid xs={12} md={6}>
                <Typography variant="subtitle1" fontWeight="700" color="primary" gutterBottom>Customer Details</Typography>
                <Typography variant="body2" fontWeight="600">{selectedOrder.user.name}</Typography>
                <Typography variant="body2">Email: {selectedOrder.user.email}</Typography>
                <Typography variant="body2">Phone: {selectedOrder.user.phone}</Typography>

                <Typography variant="subtitle1" fontWeight="700" color="primary" sx={{ mt: 3 }} gutterBottom>Shipping Address</Typography>
                <Typography variant="body2">{selectedOrder.address.streetAddress}</Typography>
                <Typography variant="body2">{selectedOrder.address.city}, {selectedOrder.address.state} - {selectedOrder.address.postalCode}</Typography>

                <Typography variant="subtitle1" fontWeight="700" color="primary" sx={{ mt: 3 }} gutterBottom>Payment Information</Typography>
                <Typography variant="body2">Method: {selectedOrder.payment?.method || 'COD'}</Typography>
                <Typography variant="body2">Status: {selectedOrder.payment?.status || 'PENDING'}</Typography>
              </Grid>

              {/* Right Column: Ordered Items List & Actions */}
              <Grid xs={12} md={6}>
                <Typography variant="subtitle1" fontWeight="700" color="primary" gutterBottom>Ordered Items</Typography>
                <List dense>
                  {selectedOrder.items.map((item, index) => (
                    <Box key={index}>
                      <ListItem sx={{ py: 1, px: 0 }}>
                        <ListItemText
                          primary={item.product?.name || item.pujaBucket?.name}
                          secondary={`Quantity: ${item.quantity} x Rs. ${item.price}`}
                        />
                        <Typography variant="body2" fontWeight="600">Rs. {item.price * item.quantity}</Typography>
                      </ListItem>
                      <Divider />
                    </Box>
                  ))}
                </List>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2, mb: 4 }}>
                  <Typography variant="subtitle1" fontWeight="700">Total Amount:</Typography>
                  <Typography variant="subtitle1" fontWeight="800" color="secondary.main">Rs. {selectedOrder.totalAmount}</Typography>
                </Box>

                {/* Status modifier */}
                <Typography variant="subtitle1" fontWeight="700" gutterBottom>Modify Order State</Typography>
                <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                  <FormControl fullWidth size="small">
                    <Select
                      value={orderStatus}
                      onChange={(e) => setOrderStatus(e.target.value)}
                    >
                      {orderStatuses.map((status) => (
                        <MenuItem key={status} value={status}>{status}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <Button variant="contained" onClick={handleUpdateStatus}>
                    Update
                  </Button>
                </Box>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)} color="inherit">Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Orders;
