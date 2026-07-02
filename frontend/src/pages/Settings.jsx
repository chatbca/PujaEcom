import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Paper, TextField, Button, Grid, Divider,
  InputAdornment, Alert, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TablePagination, Chip, Autocomplete,
} from '@mui/material';
import api from '../services/api';

const Settings = () => {
  const [companyName, setCompanyName] = useState('Puja E-Commerce Pvt Ltd');
  const [gstDetails, setGstDetails] = useState('09AAACP1209A1ZH');
  const [supportEmail, setSupportEmail] = useState('support@pujaapp.com');
  const [codLimit, setCodLimit] = useState(5000);
  const [deliveryCharges, setDeliveryCharges] = useState(50);
  const [taxPercentage, setTaxPercentage] = useState(18);
  const [saved, setSaved] = useState(false);

  // Audit Logs State
  const [logs, setLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalLogs, setTotalLogs] = useState(0);

  // Filters
  const [actionFilter, setActionFilter] = useState('');
  const [actorSearch, setActorSearch] = useState('');

  const fetchAuditLogs = useCallback(async () => {
    setLoadingLogs(true);
    try {
      const res = await api.get('/admin/audit-logs', {
        params: { page: page + 1, limit: rowsPerPage }
      });
      setLogs(res.data.data?.logs || []);
      setTotalLogs(res.data.total || 0);
    } catch (e) {
      console.error('Failed to fetch audit logs:', e);
    } finally {
      setLoadingLogs(false);
    }
  }, [page, rowsPerPage]);

  useEffect(() => {
    fetchAuditLogs();
  }, [fetchAuditLogs]);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const getActionColor = (action) => {
    if (action.includes('CREATE')) return 'success';
    if (action.includes('UPDATE') || action.includes('TOGGLE')) return 'info';
    if (action.includes('DELETE')) return 'error';
    return 'default';
  };

  // Filter logs locally for search/action filters
  const filteredLogs = logs.filter(log => {
    const matchesAction = actionFilter ? log.action === actionFilter : true;
    const matchesActor = actorSearch ? (
      (log.actor?.name || '').toLowerCase().includes(actorSearch.toLowerCase()) ||
      (log.actor?.email || '').toLowerCase().includes(actorSearch.toLowerCase())
    ) : true;
    return matchesAction && matchesActor;
  });

  const uniqueActions = Array.from(new Set(logs.map(l => l.action)));

  return (
    <Box>
      <Typography variant="h3" fontWeight="800" sx={{ mb: 4 }}>
        Platform Settings
      </Typography>

      {saved && <Alert severity="success" sx={{ mb: 3 }}>Settings saved successfully!</Alert>}

      <Grid container spacing={3}>
        {/* Company Settings */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h5" fontWeight="700" sx={{ mb: 2 }}>Company Profile</Typography>
            <TextField
              label="Company Name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              fullWidth
              margin="normal"
            />
            <TextField
              label="GST Number"
              value={gstDetails}
              onChange={(e) => setGstDetails(e.target.value)}
              fullWidth
              margin="normal"
            />
            <TextField
              label="Customer Support Email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              fullWidth
              margin="normal"
            />
          </Paper>
        </Grid>

        {/* Transaction Fees & Cap Limits */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
            <Typography variant="h5" fontWeight="700" sx={{ mb: 2 }}>Fees & Limits</Typography>
            <TextField
              label="Cash On Delivery (COD) Limit"
              type="number"
              value={codLimit}
              onChange={(e) => setCodLimit(e.target.value)}
              fullWidth
              margin="normal"
              InputProps={{
                startAdornment: <InputAdornment position="start">Rs.</InputAdornment>,
              }}
            />
            <TextField
              label="Standard Delivery Charges"
              type="number"
              value={deliveryCharges}
              onChange={(e) => setDeliveryCharges(e.target.value)}
              fullWidth
              margin="normal"
              InputProps={{
                startAdornment: <InputAdornment position="start">Rs.</InputAdornment>,
              }}
            />
            <TextField
              label="GST Tax Percentage"
              type="number"
              value={taxPercentage}
              onChange={(e) => setTaxPercentage(e.target.value)}
              fullWidth
              margin="normal"
              InputProps={{
                endAdornment: <InputAdornment position="end">%</InputAdornment>,
              }}
            />
          </Paper>
        </Grid>

        <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="contained" size="large" onClick={handleSave} sx={{ px: 4, py: 1.25, fontWeight: 700 }}>
            Save Platform Settings
          </Button>
        </Grid>

        {/* Audit Log Panel */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3, mt: 2, borderRadius: 3 }}>
            <Typography variant="h5" fontWeight="700" sx={{ mb: 3 }}>System Audit Log</Typography>
            
            {/* Filters */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  size="small"
                  label="Search Actor (Name/Email)"
                  value={actorSearch}
                  onChange={(e) => setActorSearch(e.target.value)}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Autocomplete
                  size="small"
                  options={uniqueActions}
                  value={actionFilter || null}
                  onChange={(_, val) => setActionFilter(val || '')}
                  renderInput={(params) => <TextField {...params} label="Filter by Action" />}
                  fullWidth
                />
              </Grid>
              <Grid item xs={12} sm={12} md={4} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button variant="outlined" onClick={fetchAuditLogs}>Refresh logs</Button>
              </Grid>
            </Grid>

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Timestamp</TableCell>
                    <TableCell>Actor</TableCell>
                    <TableCell>Action</TableCell>
                    <TableCell>Entity Type</TableCell>
                    <TableCell>Entity Reference ID</TableCell>
                    <TableCell>Change Details</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loadingLogs ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 4 }}>Loading audit logs...</TableCell>
                    </TableRow>
                  ) : filteredLogs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 4 }}>No audit logs recorded.</TableCell>
                    </TableRow>
                  ) : (
                    filteredLogs.map((log) => (
                      <TableRow key={log.id} hover>
                        <TableCell>{new Date(log.createdAt).toLocaleString('en-IN')}</TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight="600">{log.actor?.name || 'System'}</Typography>
                          <Typography variant="caption" color="textSecondary">{log.actor?.email || ''}</Typography>
                        </TableCell>
                        <TableCell>
                          <Chip label={log.action} size="small" color={getActionColor(log.action)} sx={{ fontWeight: 700 }} />
                        </TableCell>
                        <TableCell>{log.entityType || '—'}</TableCell>
                        <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{log.entityId || '—'}</TableCell>
                        <TableCell>
                          <Typography variant="caption" sx={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace' }}>
                            {JSON.stringify(log.payload)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
              <TablePagination
                component="div"
                count={totalLogs}
                page={page}
                onPageChange={(_, newPage) => setPage(newPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(e) => {
                  setRowsPerPage(parseInt(e.target.value, 10));
                  setPage(0);
                }}
              />
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Settings;
