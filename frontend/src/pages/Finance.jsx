import React, { useState, useEffect } from 'react';
import {
  Box, Typography, Grid, Button, Chip, Tab, Tabs,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Skeleton,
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

const MONTHLY_DATA = [
  { month: 'Jan', revenue: 45000, refunds: 2000 },
  { month: 'Feb', revenue: 52000, refunds: 1500 },
  { month: 'Mar', revenue: 49000, refunds: 3000 },
  { month: 'Apr', revenue: 63000, refunds: 1000 },
  { month: 'May', revenue: 78000, refunds: 2500 },
  { month: 'Jun', revenue: 95000, refunds: 4000 },
];

const METHOD_DATA = [
  { name: 'UPI',      value: 45, color: CLAY.gold },
  { name: 'Razorpay', value: 28, color: CLAY.maroon },
  { name: 'COD',      value: 18, color: CLAY.saffron },
  { name: 'Card',     value: 9,  color: CLAY.indigo },
];

const Finance = () => {
  const { t } = useTranslation();
  const [tab, setTab]         = useState(0);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);

  const totalRevenue  = MONTHLY_DATA.reduce((s, m) => s + m.revenue, 0);
  const totalRefunds  = MONTHLY_DATA.reduce((s, m) => s + m.refunds, 0);
  const gstCollected  = Math.round(totalRevenue * 0.05);
  const netRevenue    = totalRevenue - totalRefunds - gstCollected;

  const kpis = [
    { title: t('finance.totalRevenue'), value: `₹${(totalRevenue/1000).toFixed(0)}K`, growth: 22,  icon: <TrendingUp />,      iconColor: CLAY.gold },
    { title: t('finance.netRevenue'),   value: `₹${(netRevenue/1000).toFixed(0)}K`,  growth: 18,  icon: <AccountBalance />,  iconColor: '#27AE60' },
    { title: t('finance.gstCollected'), value: `₹${(gstCollected/1000).toFixed(0)}K`, growth: 22, icon: <Receipt />,         iconColor: CLAY.indigo },
    { title: t('finance.refundsIssued'),value: `₹${(totalRefunds/1000).toFixed(0)}K`, growth: -5, icon: <Undo />,            iconColor: '#C0392B' },
  ];

  return (
    <Box>
      <PageHeader
        title={t('finance.title')}
        subtitle={t('finance.subtitle')}
        icon="💰"
        actions={
          <Button variant="outlined" startIcon={<Download />}>
            {t('finance.exportReport')}
          </Button>
        }
      />

      {/* KPI Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        {kpis.map((kpi, i) => (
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
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={MONTHLY_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke={CLAY.divider} vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: CLAY.warmGrey }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: CLAY.warmGrey }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(v, n) => [`₹${Number(v).toLocaleString('en-IN')}`, n === 'revenue' ? 'Revenue' : 'Refunds']} />
                <Bar dataKey="revenue" fill={CLAY.gold} radius={[6, 6, 0, 0]} />
                <Bar dataKey="refunds" fill="#FFCDD2" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ClayCard>
        </Grid>

        {/* Payment Method Breakdown */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <ClayCard sx={{ p: 3, height: '100%' }}>
            <Typography variant="h5" fontWeight={700} sx={{ color: CLAY.maroon, mb: 2 }}>{t('finance.paymentMethods')}</Typography>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={METHOD_DATA} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} paddingAngle={4}>
                  {METHOD_DATA.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => [`${v}%`]} />
                <Legend iconType="circle" iconSize={10} formatter={(val) => <span style={{ fontSize: 12, color: CLAY.warmGrey }}>{val}</span>} />
              </PieChart>
            </ResponsiveContainer>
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
            {MONTHLY_DATA.map((row) => {
              const gst = Math.round(row.revenue * 0.05);
              const net = row.revenue - row.refunds - gst;
              return (
                <TableRow key={row.month}>
                  <TableCell><Typography fontWeight={600}>{row.month} 2025</Typography></TableCell>
                  <TableCell align="right"><Typography fontWeight={700} sx={{ color: CLAY.maroon }}>₹{row.revenue.toLocaleString('en-IN')}</Typography></TableCell>
                  <TableCell align="right"><Typography sx={{ color: '#C0392B' }}>₹{row.refunds.toLocaleString('en-IN')}</Typography></TableCell>
                  <TableCell align="right"><Typography sx={{ color: CLAY.indigo }}>₹{gst.toLocaleString('en-IN')}</Typography></TableCell>
                  <TableCell align="right"><Typography fontWeight={800} sx={{ color: '#27AE60' }}>₹{net.toLocaleString('en-IN')}</Typography></TableCell>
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
