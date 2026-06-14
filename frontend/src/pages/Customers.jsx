import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Grid, Chip, Button, InputAdornment, TextField,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TablePagination, Avatar, Skeleton, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, Alert, Snackbar, Tooltip, Drawer,
} from '@mui/material';
import { Search, Block, CheckCircle, ChevronRight } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import ClayCard from '../components/ClayCard';
import { CLAY } from '../theme/theme';

const Customers = () => {
  const { t }               = useTranslation();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [page, setPage]           = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal]         = useState(0);
  const [blockDialog, setBlockDialog] = useState(null);
  const [snack, setSnack]         = useState({ open: false, msg: '', severity: 'success' });

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: page + 1, limit: rowsPerPage, ...(search && { search }) });
      const res = await api.get(`/users/customers?${params}`);
      setCustomers(res.data.data?.customers || []);
      setTotal(res.data.total || 0);
    } catch {
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, search]);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  const handleToggleBlock = async () => {
    try {
      await api.patch(`/users/customers/${blockDialog.id}/block`, { isBlocked: !blockDialog.isBlocked });
      setSnack({ open: true, msg: blockDialog.isBlocked ? 'Customer unblocked!' : 'Customer blocked!', severity: 'success' });
      setBlockDialog(null);
      fetchCustomers();
    } catch (e) {
      setSnack({ open: true, msg: e.response?.data?.message || 'Error', severity: 'error' });
    }
  };

  return (
    <Box>
      <PageHeader title={t('customers.title')} subtitle={t('customers.subtitle')} icon="👤" />

      <ClayCard sx={{ p: 2, mb: 3 }} variant="flat">
        <TextField
          size="small"
          placeholder={t('customers.search')}
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 18, color: CLAY.warmGrey }} /></InputAdornment> }}
          sx={{ minWidth: 280, '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
        />
      </ClayCard>

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>{t('customers.name')}</TableCell>
              <TableCell>{t('customers.phone')}</TableCell>
              <TableCell>{t('customers.joined')}</TableCell>
              <TableCell align="right">{t('customers.totalOrders')}</TableCell>
              <TableCell align="right">{t('customers.totalSpent')}</TableCell>
              <TableCell>{t('common.status')}</TableCell>
              <TableCell align="center">{t('common.actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading
              ? Array(8).fill(0).map((_, i) => (
                  <TableRow key={i}>
                    {Array(7).fill(0).map((_, j) => <TableCell key={j}><Skeleton height={36} /></TableCell>)}
                  </TableRow>
                ))
              : customers.map((c) => (
                  <TableRow key={c.id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar sx={{ width: 36, height: 36, bgcolor: `${CLAY.gold}20`, color: CLAY.maroon, fontWeight: 700 }}>
                          {c.name?.charAt(0) || '?'}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight={700}>{c.name}</Typography>
                          <Typography variant="caption" sx={{ color: CLAY.warmGrey }}>{c.email}</Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace', color: CLAY.warmGrey }}>{c.phone || '—'}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: CLAY.warmGrey }}>
                        {new Date(c.registeredAt).toLocaleDateString('en-IN')}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Chip label={c.totalOrders} size="small" sx={{ bgcolor: `${CLAY.gold}12`, color: CLAY.maroon, fontWeight: 700 }} />
                    </TableCell>
                    <TableCell align="right">
                      <Typography fontWeight={700} sx={{ color: CLAY.maroon }}>
                        ₹{Number(c.totalSpent || 0).toLocaleString('en-IN')}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={c.isBlocked ? t('customers.blocked') : t('customers.active')}
                        size="small"
                        sx={{
                          bgcolor: c.isBlocked ? '#FFEBEE' : '#E8F5E9',
                          color: c.isBlocked ? '#C62828' : '#2E7D32',
                          fontWeight: 700, fontSize: '0.7rem',
                        }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title={c.isBlocked ? t('customers.unblockCustomer') : t('customers.blockCustomer')}>
                        <IconButton
                          size="small"
                          onClick={() => setBlockDialog(c)}
                          sx={{ borderRadius: '8px', bgcolor: c.isBlocked ? '#E8F5E9' : '#FFEBEE', color: c.isBlocked ? '#27AE60' : '#C62828' }}
                        >
                          {c.isBlocked ? <CheckCircle fontSize="small" /> : <Block fontSize="small" />}
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
        <TablePagination
          component="div" count={total} page={page}
          onPageChange={(_, p) => setPage(p)} rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value)); setPage(0); }}
        />
      </TableContainer>

      {/* Block/Unblock Dialog */}
      <Dialog open={!!blockDialog} onClose={() => setBlockDialog(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ color: blockDialog?.isBlocked ? '#27AE60' : '#C62828' }}>
          {blockDialog?.isBlocked ? t('customers.unblockCustomer') : t('customers.blockCustomer')}
        </DialogTitle>
        <DialogContent>
          <Typography>
            {blockDialog?.isBlocked
              ? `Unblock ${blockDialog?.name} and restore their access?`
              : `Block ${blockDialog?.name} from placing new orders?`}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button onClick={() => setBlockDialog(null)} variant="outlined">{t('common.cancel')}</Button>
          <Button onClick={handleToggleBlock} variant="contained" color={blockDialog?.isBlocked ? 'success' : 'error'}>
            {blockDialog?.isBlocked ? t('customers.unblockCustomer') : t('customers.blockCustomer')}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={snack.severity} variant="filled" sx={{ borderRadius: '16px' }}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
};

export default Customers;
