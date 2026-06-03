import React from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  TrendingUp as RevenueIcon,
  ShoppingBag as OrdersIcon,
  HourglassEmpty as PendingIcon,
  People as ActiveUsersIcon,
} from '@mui/icons-material';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const revenueData = [
  { month: 'Jan', revenue: 45000, orders: 120 },
  { month: 'Feb', revenue: 52000, orders: 140 },
  { month: 'Mar', revenue: 49000, orders: 130 },
  { month: 'Apr', revenue: 63000, orders: 180 },
  { month: 'May', revenue: 78000, orders: 210 },
  { month: 'Jun', revenue: 95000, orders: 250 },
];

const categoryPerformance = [
  { name: 'Incense & Dhoop', value: 35 },
  { name: 'Puja Utensils', value: 45 },
  { name: 'Puja Kits (Buckets)', value: 20 },
];

const COLORS = ['#2E3A87', '#D4AF37', '#E67E22'];

const topProducts = [
  { name: 'Handcrafted Brass Puja Thali', sales: 450, stock: 45, progress: 85 },
  { name: 'Natural Sandalwood Sticks', sales: 380, stock: 100, progress: 75 },
  { name: 'Daily Worship Kit', sales: 240, stock: 15, progress: 60 },
  { name: 'Vedic Organic Ghee', sales: 180, stock: 4, progress: 40 },
];

const recentOrders = [
  { id: 'ORD-9821', customer: 'Rohan Sharma', date: 'June 03, 2026', total: 720, status: 'DELIVERED' },
  { id: 'ORD-9820', customer: 'Deepak Patel', date: 'June 03, 2026', total: 1300, status: 'CONFIRMED' },
  { id: 'ORD-9819', customer: 'Sita Ram', date: 'June 02, 2026', total: 500, status: 'PENDING' },
  { id: 'ORD-9818', customer: 'Anil Kumar', date: 'June 02, 2026', total: 650, status: 'CANCELLED' },
];

const Dashboard = () => {
  const stats = [
    { title: 'Total Revenue', value: 'Rs. 3,82,000', icon: <RevenueIcon fontSize="large" />, color: '#2E3A87' },
    { title: 'Total Orders', value: '1,030', icon: <OrdersIcon fontSize="large" />, color: '#D4AF37' },
    { title: 'Pending Orders', value: '85', icon: <PendingIcon fontSize="large" />, color: '#E67E22' },
    { title: 'Active Customers', value: '640', icon: <ActiveUsersIcon fontSize="large" />, color: '#7B1E3A' },
  ];

  return (
    <Box>
      <Typography variant="h3" sx={{ mb: 4, fontWeight: 800 }}>
        Dashboard Analytics
      </Typography>

      {/* Grid of Key Stats Widgets */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid xs={12} sm={6} md={3} key={index}>
            <Card sx={{ position: 'relative', overflow: 'hidden', borderRadius: 3 }}>
              <Box 
                sx={{ 
                  position: 'absolute', 
                  top: 0, 
                  left: 0, 
                  height: '100%', 
                  width: 6, 
                  backgroundColor: stat.color 
                }} 
              />
              <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3 }}>
                <Box>
                  <Typography variant="body2" color="text.secondary" fontWeight="600">
                    {stat.title}
                  </Typography>
                  <Typography variant="h4" fontWeight="800" sx={{ mt: 1 }}>
                    {stat.value}
                  </Typography>
                </Box>
                <Box sx={{ color: stat.color, opacity: 0.8 }}>
                  {stat.icon}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Charts Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Revenue Area Chart */}
        <Grid xs={12} lg={8}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
              Revenue & Order Trends
            </Typography>
            <Box sx={{ width: '100%', height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2E3A87" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#2E3A87" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`Rs. ${value}`, 'Revenue']} />
                  <Area type="monotone" dataKey="revenue" stroke="#2E3A87" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Category breakdown Pie Chart */}
        <Grid xs={12} lg={4}>
          <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
            <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
              Category Share
            </Typography>
            <Box sx={{ width: '100%', height: 220, display: 'flex', justifyContent: 'center' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryPerformance}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryPerformance.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Lists Grid */}
      <Grid container spacing={3}>
        {/* Top Selling Products */}
        <Grid xs={12} lg={6}>
          <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
            <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
              Top Selling Products
            </Typography>
            <Box>
              {topProducts.map((p, index) => (
                <Box key={index} sx={{ mb: 3.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" fontWeight="600">{p.name}</Typography>
                    <Typography variant="body2" color="primary" fontWeight="600">{p.sales} Sales</Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={p.progress} 
                    sx={{ height: 8, borderRadius: 4 }} 
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                    Stock remaining: {p.stock} units
                  </Typography>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* Recent Orders Table */}
        <Grid xs={12} lg={6}>
          <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
            <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
              Recent Orders
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Order ID</TableCell>
                    <TableCell>Customer</TableCell>
                    <TableCell>Total</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentOrders.map((o) => (
                    <TableRow key={o.id} hover>
                      <TableCell><Typography variant="body2" fontWeight="600">{o.id}</Typography></TableCell>
                      <TableCell>{o.customer}</TableCell>
                      <TableCell>Rs. {o.total}</TableCell>
                      <TableCell>
                        <Chip
                          label={o.status}
                          size="small"
                          color={
                            o.status === 'DELIVERED' ? 'success' :
                            o.status === 'CONFIRMED' ? 'primary' :
                            o.status === 'PENDING' ? 'warning' : 'error'
                          }
                          sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
