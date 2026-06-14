import React, { useEffect, useState } from 'react';
import {
  Grid, Box, Typography, Paper, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow,
  Chip, LinearProgress, Skeleton, Avatar,
} from '@mui/material';
import {
  TrendingUp, ShoppingBag, HourglassEmpty, People,
  Warning, LocalOffer, BarChart as BarChartIcon, Spa as SpaIcon,
} from '@mui/icons-material';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend, BarChart, Bar,
} from 'recharts';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import StatCard from '../components/StatCard';
import PageHeader from '../components/PageHeader';
import { CLAY } from '../theme/theme';

const ORDER_STATUS_COLORS = {
  PENDING:    '#E67E22', CONFIRMED: '#2E86C1', PACKED: '#8E44AD',
  DISPATCHED: '#16A085', DELIVERED: '#27AE60', CANCELLED: '#C0392B',
  RETURNED:   '#F39C12', REFUNDED:  '#7B1E3A',
};

const PIE_COLORS = [CLAY.gold, CLAY.maroon, CLAY.saffron, CLAY.indigo, '#27AE60', '#8E44AD'];

const StatusChip = ({ status }) => {
  const colors = {
    PENDING:    { bg: '#FFF3E0', color: '#E65100' },
    CONFIRMED:  { bg: '#E3F2FD', color: '#1565C0' },
    PACKED:     { bg: '#EDE7F6', color: '#4527A0' },
    DISPATCHED: { bg: '#F3E5F5', color: '#7B1FA2' },
    DELIVERED:  { bg: '#E8F5E9', color: '#2E7D32' },
    CANCELLED:  { bg: '#FFEBEE', color: '#C62828' },
    RETURNED:   { bg: '#FFF8E1', color: '#F57F17' },
    REFUNDED:   { bg: '#FCE4EC', color: '#880E4F' },
  };
  const c = colors[status] || { bg: '#F5F5F5', color: '#555' };
  return (
    <Chip
      label={status}
      size="small"
      sx={{ background: c.bg, color: c.color, fontWeight: 700, fontSize: '0.72rem', borderRadius: 0 }}
    />
  );
};

const Dashboard = () => {
  const { t } = useTranslation();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/admin/dashboard');
        setData(res.data.data.overview);
      } catch {
        // Fallback to mock data
        setData({
          revenueToday:     38200,
          revenueThisMonth: 382000,
          ordersToday:      28,
          pendingOrders:    85,
          deliveredOrders:  640,
          activeCustomers:  640,
          inventoryAlerts:  12,
          topSellingProducts: [
            { name: 'Brass Puja Thali', sold: 450, stock: 45 },
            { name: 'Sandalwood Sticks', sold: 380, stock: 100 },
            { name: 'Daily Worship Kit', sold: 240, stock: 15 },
            { name: 'Vedic Organic Ghee', sold: 180, stock: 4 },
            { name: 'Camphor Tablets', sold: 140, stock: 80 },
          ],
          topSellingKits: [
            { name: 'Ganesh Puja Kit', sold: 220, price: 799 },
            { name: 'Lakshmi Pooja Kit', sold: 185, price: 1299 },
            { name: 'Navratri Special', sold: 160, price: 1599 },
          ],
          monthlyRevenue: [
            { label: 'Jan', revenue: 45000 }, { label: 'Feb', revenue: 52000 },
            { label: 'Mar', revenue: 49000 }, { label: 'Apr', revenue: 63000 },
            { label: 'May', revenue: 78000 }, { label: 'Jun', revenue: 95000 },
          ],
          statusBreakdown: [
            { status: 'PENDING', count: 85 }, { status: 'CONFIRMED', count: 120 },
            { status: 'DELIVERED', count: 640 }, { status: 'CANCELLED', count: 34 },
          ],
          conversionMetrics: { deliveredOrders: 640, totalOrders: 879, conversionRate: 72.81 },
        });
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

  const kpiCards = data ? [
    { title: t('dashboard.revenueToday'),    value: fmt(data.revenueToday),     growth: 12,  icon: <TrendingUp />,     iconColor: CLAY.gold },
    { title: t('dashboard.ordersToday'),     value: data.ordersToday,           growth: 5,   icon: <ShoppingBag />,    iconColor: CLAY.saffron },
    { title: t('dashboard.pendingOrders'),   value: data.pendingOrders,         growth: -3,  icon: <HourglassEmpty />, iconColor: CLAY.maroon },
    { title: t('dashboard.activeCustomers'), value: data.activeCustomers,       growth: 8,   icon: <People />,         iconColor: CLAY.indigo },
    { title: t('dashboard.lowStock'),        value: data.inventoryAlerts,       growth: null, icon: <Warning />,       iconColor: '#E67E22' },
    { title: t('dashboard.activeOffers'),    value: 6,                          growth: null, icon: <LocalOffer />,    iconColor: '#27AE60' },
  ] : [];

  return (
    <Box>
      <PageHeader
        title={t('dashboard.title')}
        subtitle={t('dashboard.subtitle')}
        icon={<BarChartIcon />}
      />

      {/* ── KPI Cards ─────────────────────────────────────────────────────── */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        {loading
          ? Array(6).fill(0).map((_, i) => (
              <Grid key={i} size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
                <StatCard loading />
              </Grid>
            ))
          : kpiCards.map((card, i) => (
              <Grid key={i} size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
                <StatCard {...card} />
              </Grid>
            ))}
      </Grid>

      {/* ── Charts Row ────────────────────────────────────────────────────── */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        {/* Revenue Area Chart */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Box sx={{
            p: 3, borderRadius: '28px',
            boxShadow: CLAY.shadowCard,
            border: `1px solid rgba(212,175,55,0.12)`,
            bgcolor: 'background.paper',
          }}>
            <Typography variant="h5" fontWeight={700} sx={{ mb: 3, color: CLAY.maroon }}>
              {t('dashboard.revenueChart')}
            </Typography>
            {loading ? (
              <Skeleton variant="rectangular" height={260} sx={{ borderRadius: 3 }} />
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={data?.monthlyRevenue || []}>
                  <defs>
                    <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={CLAY.gold}   stopOpacity={0.35} />
                      <stop offset="95%" stopColor={CLAY.gold}   stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="maroonGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={CLAY.maroon} stopOpacity={0.2} />
                      <stop offset="95%" stopColor={CLAY.maroon} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={CLAY.divider} vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: CLAY.warmGrey }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: CLAY.warmGrey }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                  <Tooltip
                    formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Revenue']}
                    contentStyle={{ borderRadius: 16, border: `1px solid ${CLAY.divider}`, boxShadow: CLAY.shadowLight }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke={CLAY.gold} strokeWidth={3} fill="url(#goldGrad)" dot={{ fill: CLAY.gold, r: 4 }} activeDot={{ r: 6 }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </Box>
        </Grid>

        {/* Status Donut */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Box sx={{
            p: 3, borderRadius: '28px', height: '100%',
            boxShadow: CLAY.shadowCard,
            border: `1px solid rgba(212,175,55,0.12)`,
            bgcolor: 'background.paper',
          }}>
            <Typography variant="h5" fontWeight={700} sx={{ mb: 2, color: CLAY.maroon }}>
              {t('dashboard.categoryShare')}
            </Typography>
            {loading ? (
              <Skeleton variant="circular" width={200} height={200} sx={{ mx: 'auto' }} />
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={data?.statusBreakdown || []}
                    dataKey="count"
                    nameKey="status"
                    cx="50%" cy="50%"
                    innerRadius={60} outerRadius={90}
                    paddingAngle={4}
                  >
                    {(data?.statusBreakdown || []).map((entry, i) => (
                      <Cell key={i} fill={ORDER_STATUS_COLORS[entry.status] || PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v, n) => [v, n]} />
                  <Legend iconType="circle" iconSize={10} formatter={(val) => <span style={{ fontSize: 11, color: CLAY.warmGrey }}>{val}</span>} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Box>
        </Grid>
      </Grid>

      {/* ── Bottom Row ────────────────────────────────────────────────────── */}
      <Grid container spacing={2.5}>
        {/* Top Selling Products */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Box sx={{
            p: 3, borderRadius: '28px', height: '100%',
            boxShadow: CLAY.shadowCard,
            border: `1px solid rgba(212,175,55,0.12)`,
            bgcolor: 'background.paper',
          }}>
            <Typography variant="h5" fontWeight={700} sx={{ mb: 3, color: CLAY.maroon }}>
              {t('dashboard.topProducts')}
            </Typography>
            {loading
              ? Array(5).fill(0).map((_, i) => <Skeleton key={i} height={48} sx={{ mb: 1, borderRadius: 2 }} />)
              : (data?.topSellingProducts || []).map((p, i) => (
                  <Box key={i} sx={{ mb: 2.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box sx={{
                          width: 24, height: 24, borderRadius: '8px',
                          background: CLAY.gold,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '0.65rem', fontWeight: 800, color: '#fff',
                        }}>
                          {i + 1}
                        </Box>
                        <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 150 }}>
                          {p.name}
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ color: CLAY.gold, fontWeight: 700 }}>
                        {p.sold} sold
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min((p.sold / 500) * 100, 100)}
                      sx={{
                        height: 6, borderRadius: 3,
                        bgcolor: `${CLAY.gold}20`,
                        '& .MuiLinearProgress-bar': {
                          background: CLAY.gold,
                          borderRadius: 3,
                        },
                      }}
                    />
                    <Typography variant="caption" sx={{ color: CLAY.warmGrey, mt: 0.3, display: 'block' }}>
                      Stock: {p.stock} units
                    </Typography>
                  </Box>
                ))}
          </Box>
        </Grid>

        {/* Top Selling Kits */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Box sx={{
            p: 3, borderRadius: '28px', height: '100%',
            boxShadow: CLAY.shadowCard,
            border: `1px solid rgba(212,175,55,0.12)`,
            bgcolor: 'background.paper',
          }}>
            <Typography variant="h5" fontWeight={700} sx={{ mb: 3, color: CLAY.maroon }}>
              {t('dashboard.topKits')}
            </Typography>
            {loading
              ? Array(3).fill(0).map((_, i) => <Skeleton key={i} height={80} sx={{ mb: 1.5, borderRadius: 3 }} />)
              : (data?.topSellingKits || []).map((kit, i) => (
                  <Box key={i} sx={{
                    display: 'flex', alignItems: 'center', gap: 1.5,
                    p: 1.5, mb: 1.5, borderRadius: '16px',
                    border: `1px solid rgba(212,175,55,0.12)`,
                    boxShadow: `4px 4px 10px rgba(0,0,0,0.04), -4px -4px 10px rgba(255,255,255,0.7)`,
                  }}>
                    <Box sx={{
                      width: 44, height: 44, borderRadius: '12px',
                      background: CLAY.goldLight || '#F0D060',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                    }}><SpaIcon sx={{ fontSize: 20, color: CLAY.maroon }} /></Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={700} noWrap>{kit.name}</Typography>
                      <Typography variant="caption" sx={{ color: CLAY.warmGrey }}>
                        {kit.sold} sold · ₹{Number(kit.price).toLocaleString('en-IN')}
                      </Typography>
                    </Box>
                    <Chip label={`#${i + 1}`} size="small" sx={{
                      background: CLAY.gold,
                      color: '#fff', fontWeight: 800, fontSize: '0.7rem',
                    }} />
                  </Box>
                ))}
          </Box>
        </Grid>

        {/* Recent Orders */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Box sx={{
            p: 3, borderRadius: '28px', height: '100%',
            boxShadow: CLAY.shadowCard,
            border: `1px solid rgba(212,175,55,0.12)`,
            bgcolor: 'background.paper',
          }}>
            <Typography variant="h5" fontWeight={700} sx={{ mb: 3, color: CLAY.maroon }}>
              {t('dashboard.recentOrders')}
            </Typography>
            {loading
              ? Array(5).fill(0).map((_, i) => <Skeleton key={i} height={52} sx={{ mb: 1, borderRadius: 2 }} />)
              : [
                  { id: 'ORD-4201', customer: 'Rohan Sharma',  total: 1840, status: 'CONFIRMED' },
                  { id: 'ORD-4200', customer: 'Priya Menon',   total: 720,  status: 'DELIVERED' },
                  { id: 'ORD-4199', customer: 'Satish Kumar',  total: 500,  status: 'PENDING' },
                  { id: 'ORD-4198', customer: 'Ananya Iyer',   total: 2350, status: 'PACKED' },
                  { id: 'ORD-4197', customer: 'Deepak Reddy',  total: 980,  status: 'CANCELLED' },
                ].map((order) => (
                  <Box key={order.id} sx={{
                    display: 'flex', alignItems: 'center', gap: 1.5,
                    py: 1.25, borderBottom: `1px solid ${CLAY.divider}`,
                    '&:last-child': { borderBottom: 'none' },
                  }}>
                    <Avatar sx={{ width: 32, height: 32, fontSize: '0.8rem', bgcolor: `${CLAY.gold}20`, color: CLAY.maroon, fontWeight: 700 }}>
                      {order.customer.charAt(0)}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={600} noWrap>{order.id}</Typography>
                      <Typography variant="caption" sx={{ color: CLAY.warmGrey }} noWrap>{order.customer}</Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography variant="body2" fontWeight={700} sx={{ color: CLAY.maroon }}>
                        ₹{order.total.toLocaleString('en-IN')}
                      </Typography>
                      <StatusChip status={order.status} />
                    </Box>
                  </Box>
                ))}
          </Box>
        </Grid>
      </Grid>

      {/* ── Conversion Metric Banner ─────────────────────────────────────── */}
      {data?.conversionMetrics && !loading && (
        <Box sx={{
          mt: 3, p: 3, borderRadius: '28px',
          background: CLAY.maroon,
          boxShadow: `0 8px 32px rgba(38,50,56,0.15)`,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexWrap: 'wrap', gap: 2,
        }}>
          <Box>
            <Typography variant="overline" sx={{ color: `${CLAY.gold}`, letterSpacing: '0.15em' }}>
              {t('dashboard.conversionRate')}
            </Typography>
            <Typography variant="h2" sx={{ color: '#fff', fontFamily: '"Cinzel", serif', fontWeight: 800 }}>
              {data.conversionMetrics.conversionRate}%
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)' }}>
              {data.conversionMetrics.deliveredOrders} delivered of {data.conversionMetrics.totalOrders} orders
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 3 }}>
            {[
              { label: 'Delivered', value: data.conversionMetrics.deliveredOrders, color: '#27AE60' },
              { label: 'Total', value: data.conversionMetrics.totalOrders, color: CLAY.gold },
            ].map((item) => (
              <Box key={item.label} sx={{ textAlign: 'center' }}>
                <Typography variant="h3" sx={{ color: item.color, fontFamily: '"Cinzel", serif', fontWeight: 700 }}>
                  {item.value}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>{item.label}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default Dashboard;
