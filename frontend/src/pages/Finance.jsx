import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Grid, Button, Chip, Tab, Tabs,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Skeleton, Alert,
} from '@mui/material';
import { Download, AccountBalance, TrendingUp, Receipt, Undo } from '@mui/icons-material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import ClayCard from '../components/ClayCard';
import { CLAY } from '../theme/theme';

const METHOD_COLORS = {
  UPI:       CLAY.gold,
  RAZORPAY:  CLAY.maroon,
  COD:       CLAY.saffron,
  CARD:      CLAY.indigo,
  STRIPE:    '#27AE60',
  OTHER:     '#7F8C8D',
};

const Finance = () => {
  const { t } = useTranslation();
  const [tab, setTab]               = useState(0);
  const [financeData, setFinance]   = useState(null);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);

  useEffect(() => {
    const fetchFinance = async () => {
      try {
        setLoading(true);
        const res = await api.get('/admin/finance');
        setFinance(res.data.data);
        setError(null);
      } catch (e) {
        setError('Failed to load finance data from server.');
        setFinance(null);
      } finally {
        setLoading(false);
      }
    };
    fetchFinance();
  }, []);

  const totalRevenue = financeData?.totalRevenue || 0;
  const netRevenue   = financeData?.netRevenue   || 0;
  const totalRefunds = financeData?.totalRefunds  || 0;
  const gstCollected = financeData?.gstCollected  || 0;
  const monthlyData  = financeData?.monthlyData   || [];
  const methodData   = (financeData?.methodBreakdown || []).map((m) => ({
    name:  m.method,
    value: m.amount,
    color: METHOD_COLORS[m.method?.toUpperCase()] || '#7F8C8D',
  }));

  const fmt = (n) => `â‚¹${(Number(n) / 1000).toFixed(0)}K`;

  const kpis = [
    { title: t('finance.totalRevenue'), value: fmt(totalRevenue), growth: null, icon: <TrendingUp />,     iconColor: CLAY.gold },
    { title: t('finance.netRevenue'),   value: fmt(netRevenue),   growth: null, icon: <AccountBalance />, iconColor: '#27AE60' },
    { title: t('finance.gstCollected'), value: fmt(gstCollected), growth: null, icon: <Receipt />,        iconColor: CLAY.indigo },
    { title: t('finance.refundsIssued'),value: fmt(totalRefunds), growth: null, icon: <Undo />,           iconColor: '#C0392B' },
  ];

  return (
    <Box>
      <PageHeader
        title={t('finance.title')}
        subtitle={t('finance.subtitle')}
        icon="ðŸ’°"
        actions={
          <Button variant="outlined" startIcon={<Download />}>
            {t('finance.exportReport')}
          </Button>
        }
      />

      {error && <Alert severity="warning" sx={{ mb: 3 }}>{error}</Alert>}

      {/* KPI Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        {loading
          ? Array(4).fill(0).map((_, i) => (
              <Grid key={i} size={{ xs: 12, sm: 6, md: 3 }}>
                <Skeleton variant="rectangular" height={100} sx={{ borderRadius: '20px' }} />
              </Grid>
            ))
          : kpis.map((kpi, i) => (
              <Grid key={i} size={{ xs: 12, sm: 6, md: 3 }}>
                <StatCard {...kpi} />
              </Grid>
            ))}
      </Grid>

      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        {/* Revenue Bar Chart */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <ClayCard sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h5" fontWeight={700} sx={{ color: CLAY.maroon }}>{t('finance.monthlyRevenue')}</Typography>
              <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ '& .MuiTab-root': { minHeight: 32, py: 0.5 } }}>
                <Tab label={t('finance.monthly')} />
                <Tab label={t('finance.yearly')} />
              </Tabs>
            </Box>
            {loading ? (
              <Skeleton variant="rectangular" height={260} sx={{ borderRadius: 3 }} />
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CLAY.divider} vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: CLAY.warmGrey }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: CLAY.warmGrey }} axisLine={false} tickLine={false} tickFormatter={(v) => `â‚¹${(v/1000).toFixed(0)}k`} />
                  <Tooltip formatter={(v, n) => [`â‚¹${Number(v).toLocaleString('en-IN')}`, n === 'revenue' ? 'Revenue' : 'Refunds']} />
                  <Bar dataKey="revenue" fill={CLAY.gold} radius={[6, 6, 0, 0]} />
                  <Bar dataKey="refunds" fill="#FFCDD2" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ClayCard>
        </Grid>

        {/* Payment Method Breakdown */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <ClayCard sx={{ p: 3, height: '100%' }}>
            <Typography variant="h5" fontWeight={700} sx={{ color: CLAY.maroon, mb: 2 }}>{t('finance.paymentMethods')}</Typography>
            {loading ? (
              <Skeleton variant="circular" width={200} height={200} sx={{ mx: 'auto' }} />
            ) : methodData.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body2" sx={{ color: CLAY.warmGrey }}>No payment data yet</Typography>
              </Box>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={methodData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} paddingAngle={4}>
                    {methodData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => [`â‚¹${Number(v).toLocaleString('en-IN')}`]} />
                  <Legend iconType="circle" iconSize={10} formatter={(val) => <span style={{ fontSize: 12, color: CLAY.warmGrey }}>{val}</span>} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </ClayCard>
        </Grid>
      </Grid>

      {/* Summary Table */}
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Month</TableCell>
              <TableCell align="right">Revenue</TableCell>
              <TableCell align="right">Refunds</TableCell>
              <TableCell align="right">GST (5%)</TableCell>
              <TableCell align="right">Net Revenue</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading
              ? Array(6).fill(0).map((_, i) => (
                  <TableRow key={i}>
                    {Array(5).fill(0).map((__, j) => <TableCell key={j}><Skeleton /></TableCell>)}
                  </TableRow>
                ))
              : monthlyData.map((row) => {
                  const gst = Math.round(row.revenue * 0.05);
                  const net = row.revenue - (row.refunds || 0) - gst;
                  return (
                    <TableRow key={row.month}>
                      <TableCell><Typography fontWeight={600}>{row.month}</Typography></TableCell>
                      <TableCell align="right"><Typography fontWeight={700} sx={{ color: CLAY.maroon }}>â‚¹{Number(row.revenue).toLocaleString('en-IN')}</Typography></TableCell>
                      <TableCell align="right"><Typography sx={{ color: '#C0392B' }}>â‚¹{Number(row.refunds || 0).toLocaleString('en-IN')}</Typography></TableCell>
                      <TableCell align="right"><Typography sx={{ color: CLAY.indigo }}>â‚¹{gst.toLocaleString('en-IN')}</Typography></TableCell>
                      <TableCell align="right"><Typography fontWeight={800} sx={{ color: '#27AE60' }}>â‚¹{net.toLocaleString('en-IN')}</Typography></TableCell>
                    </TableRow>
                  );
                })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default Finance;

