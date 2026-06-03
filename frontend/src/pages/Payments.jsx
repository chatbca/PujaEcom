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
  Chip,
  Button,
} from '@mui/material';
import api from '../services/api';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/payments', {
        params: { page: page + 1, limit: rowsPerPage },
      });
      setPayments(res.data.data.payments);
      setTotal(res.data.total);
    } catch (e) {
      console.warn('API error, using mock transaction list');
      const mockTx = [
        { id: 'pay_1', orderId: 'ORD-9821', transactionId: 'pay_H20a1J98s', amount: 720, method: 'COD', status: 'PENDING', date: 'June 03, 2026' },
        { id: 'pay_2', orderId: 'ORD-9820', transactionId: 'pay_G983kJs7', amount: 1300, method: 'UPI', status: 'COMPLETED', date: 'June 03, 2026' },
        { id: 'pay_3', orderId: 'ORD-9818', transactionId: 'pay_F018dKg3', amount: 650, method: 'RAZORPAY', status: 'FAILED', date: 'June 02, 2026' },
      ];
      setPayments(mockTx);
      setTotal(mockTx.length);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [page, rowsPerPage]);

  const handleRefund = async (id) => {
    if (window.confirm('Trigger a refund for this transaction?')) {
      try {
        await api.post(`/payments/${id}/refund`);
        fetchPayments();
      } catch (err) {
        // Toggle locally for demo
        setPayments(
          payments.map((p) => (p.id === id ? { ...p, status: 'REFUNDED' } : p))
        );
      }
    }
  };

  return (
    <Box>
      <Typography variant="h3" fontWeight="800" sx={{ mb: 4 }}>
        Transactions Ledger
      </Typography>

      <TableContainer component={Paper} sx={{ borderRadius: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Payment ID</TableCell>
              <TableCell>Order Reference</TableCell>
              <TableCell>Razorpay Transaction ID</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Method</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                  Loading...
                </TableCell>
              </TableRow>
            ) : (
              payments.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell><Typography variant="body2" fontWeight="600">{row.id}</Typography></TableCell>
                  <TableCell>{row.orderId}</TableCell>
                  <TableCell>{row.transactionId || 'COD (Cash on Delivery)'}</TableCell>
                  <TableCell>Rs. {row.amount}</TableCell>
                  <TableCell><Chip label={row.method} size="small" /></TableCell>
                  <TableCell>{row.date}</TableCell>
                  <TableCell>
                    <Chip
                      label={row.status}
                      color={
                        row.status === 'COMPLETED' || row.status === 'SUCCESS' ? 'success' :
                        row.status === 'PENDING' ? 'warning' : 'error'
                      }
                      size="small"
                      sx={{ fontWeight: 600 }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    {(row.status === 'COMPLETED' || row.status === 'SUCCESS') && (
                      <Button
                        size="small"
                        variant="outlined"
                        color="secondary"
                        onClick={() => handleRefund(row.id)}
                      >
                        Refund
                      </Button>
                    )}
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
    </Box>
  );
};

export default Payments;
