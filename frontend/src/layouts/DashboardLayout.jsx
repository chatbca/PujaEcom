import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  Badge,
  Tooltip,
  Breadcrumbs,
  useMediaQuery,
} from '@mui/material';
import {
  Menu as MenuIcon,
  ChevronLeft as ChevronLeftIcon,
  Dashboard as DashboardIcon,
  Category as CategoryIcon,
  Inventory as ProductIcon,
  ShoppingBag as KitIcon,
  ShoppingCart as OrderIcon,
  People as CustomerIcon,
  AccountBalanceWallet as PaymentIcon,
  Notifications as BellIcon,
  Settings as SettingsIcon,
  PermMedia as MediaIcon,
  Warning as StockAlertIcon,
  AccountCircle as ProfileIcon,
  ExitToApp as LogoutIcon,
  Brightness4 as MoonIcon,
  Brightness7 as SunIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../store/authStore';
import { useUiStore } from '../store/uiStore';

const drawerWidth = 260;

const DashboardLayout = () => {
  const { user, logout } = useAuthStore();
  const { mode, toggleTheme, sidebarOpen, toggleSidebar } = useUiStore();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down('md'));

  const [anchorEl, setAnchorEl] = useState(null);
  const [notifyAnchor, setNotifyAnchor] = useState(null);

  const handleProfileMenu = (event) => setAnchorEl(event.currentTarget);
  const handleProfileClose = () => setAnchorEl(null);

  const handleNotificationMenu = (event) => setNotifyAnchor(event.currentTarget);
  const handleNotificationClose = () => setNotifyAnchor(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Sidebar items mapped with path, label and icons
  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
    { text: 'Categories', icon: <CategoryIcon />, path: '/categories' },
    { text: 'Products', icon: <ProductIcon />, path: '/products' },
    { text: 'Puja Kits (Buckets)', icon: <KitIcon />, path: '/puja-kits' },
    { text: 'Orders', icon: <OrderIcon />, path: '/orders', badge: 3 },
    { text: 'Customers', icon: <CustomerIcon />, path: '/customers' },
    { text: 'Payments', icon: <PaymentIcon />, path: '/payments' },
    { text: 'Inventory', icon: <StockAlertIcon />, path: '/inventory', badge: 2 },
    { text: 'Media Library', icon: <MediaIcon />, path: '/media' },
    { text: 'Settings', icon: <SettingsIcon />, path: '/settings' },
  ];

  // Helper to split pathname into breadcrumbs
  const getBreadcrumbs = () => {
    const paths = location.pathname.split('/').filter(x => x);
    return (
      <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 2 }}>
        <Link to="/" style={{ textDecoration: 'none', color: '#6B7280' }}>Admin</Link>
        {paths.map((p, idx) => {
          const to = `/${paths.slice(0, idx + 1).join('/')}`;
          const isLast = idx === paths.length - 1;
          const label = p.charAt(0).toUpperCase() + p.slice(1).replace('-', ' ');
          return isLast ? (
            <Typography key={to} color="text.primary" fontWeight={500}>
              {label}
            </Typography>
          ) : (
            <Link key={to} to={to} style={{ textDecoration: 'none', color: '#6B7280' }}>
              {label}
            </Link>
          );
        })}
      </Breadcrumbs>
    );
  };

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: [2] }}>
        <Typography variant="h5" color="primary" fontWeight="800" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          🕉️ PujaEcom <span style={{ fontSize: '0.65rem', padding: '2px 6px', background: '#E67E22', color: '#fff', borderRadius: '4px' }}>ADMIN</span>
        </Typography>
        <IconButton onClick={toggleSidebar}>
          <ChevronLeftIcon />
        </IconButton>
      </Toolbar>
      <Divider />
      <List sx={{ flexGrow: 1, px: 1.5, py: 2 }}>
        {menuItems.map((item) => {
          const isSelected = location.pathname === item.path || 
            (item.path !== '/' && location.pathname.startsWith(item.path));
          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                component={Link}
                to={item.path}
                selected={isSelected}
                onClick={isMobile ? toggleSidebar : undefined}
                sx={{
                  borderRadius: 2,
                  py: 1.25,
                  '&.Mui-selected': {
                    backgroundColor: 'primary.main',
                    color: 'primary.contrastText',
                    '&:hover': {
                      backgroundColor: 'primary.dark',
                    },
                    '& .MuiListItemIcon-root': {
                      color: 'primary.contrastText',
                    },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 42, color: isSelected ? 'inherit' : 'text.secondary' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText>
                  <Typography sx={{ fontWeight: isSelected ? 600 : 500, fontSize: '0.9rem' }}>
                    {item.text}
                  </Typography>
                </ListItemText>
                {item.badge && (
                  <Badge badgeContent={item.badge} color="error" sx={{ mr: 1.5 }} />
                )}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
      <Divider />
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar sx={{ bgcolor: 'secondary.main', width: 40, height: 40 }}>
          {user?.name?.charAt(0).toUpperCase() || 'A'}
        </Avatar>
        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Typography variant="body2" fontWeight="600" noWrap>
            {user?.name || 'Administrator'}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
            {user?.email || 'admin@pujaapp.com'}
          </Typography>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Top Header AppBar */}
      <AppBar
        position="fixed"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          width: '100%',
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={toggleSidebar}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
          
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1, fontWeight: 700 }}>
            Management Portal
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Theme Toggle */}
            <Tooltip title={mode === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}>
              <IconButton color="inherit" onClick={toggleTheme}>
                {mode === 'light' ? <MoonIcon /> : <SunIcon />}
              </IconButton>
            </Tooltip>

            {/* Notification Menu */}
            <Tooltip title="Notifications">
              <IconButton color="inherit" onClick={handleNotificationMenu}>
                <Badge badgeContent={5} color="error">
                  <BellIcon />
                </Badge>
              </IconButton>
            </Tooltip>
            
            <Menu
              anchorEl={notifyAnchor}
              open={Boolean(notifyAnchor)}
              onClose={handleNotificationClose}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              PaperProps={{ sx: { width: 320, mt: 1.5, borderRadius: 2 } }}
            >
              <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6" fontWeight="700">Notifications</Typography>
                <Typography variant="caption" color="primary" sx={{ cursor: 'pointer' }}>Mark all read</Typography>
              </Box>
              <Divider />
              <MenuItem onClick={handleNotificationClose}>
                <Box sx={{ py: 0.5 }}>
                  <Typography variant="body2" fontWeight="600">🚨 Low Stock Warning</Typography>
                  <Typography variant="caption" color="text.secondary">Sandalwood incense stock dropped below 10 sticks.</Typography>
                </Box>
              </MenuItem>
              <MenuItem onClick={handleNotificationClose}>
                <Box sx={{ py: 0.5 }}>
                  <Typography variant="body2" fontWeight="600">🛒 New Order Received</Typography>
                  <Typography variant="caption" color="text.secondary">Order #3981 placed by Rohan Sharma (Rs. 1,200).</Typography>
                </Box>
              </MenuItem>
              <MenuItem onClick={handleNotificationClose}>
                <Box sx={{ py: 0.5 }}>
                  <Typography variant="body2" fontWeight="600">💳 Payment Failure Alert</Typography>
                  <Typography variant="caption" color="text.secondary">Transaction txn_9812739 failed for Satish Kumar.</Typography>
                </Box>
              </MenuItem>
            </Menu>

            {/* Profile Dropdown */}
            <Tooltip title="Account profile">
              <IconButton onClick={handleProfileMenu} sx={{ p: 0, ml: 1 }}>
                <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36 }}>
                  {user?.name?.charAt(0).toUpperCase() || 'A'}
                </Avatar>
              </IconButton>
            </Tooltip>
            
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleProfileClose}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              PaperProps={{ sx: { width: 220, mt: 1.5, borderRadius: 2 } }}
            >
              <MenuItem component={Link} to="/profile" onClick={handleProfileClose}>
                <ListItemIcon><ProfileIcon fontSize="small" /></ListItemIcon>
                <ListItemText primary="My Profile" />
              </MenuItem>
              <MenuItem component={Link} to="/settings" onClick={handleProfileClose}>
                <ListItemIcon><SettingsIcon fontSize="small" /></ListItemIcon>
                <ListItemText primary="Platform Settings" />
              </MenuItem>
              <Divider />
              <MenuItem onClick={handleLogout}>
                <ListItemIcon><LogoutIcon fontSize="small" color="error" /></ListItemIcon>
                <ListItemText>
                  <Typography sx={{ color: 'error.main' }}>Logout</Typography>
                </ListItemText>
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Navigation Sidebar Drawer */}
      <Drawer
        variant={isMobile ? 'temporary' : sidebarOpen ? 'permanent' : 'none'}
        open={isMobile ? sidebarOpen : undefined}
        onClose={isMobile ? toggleSidebar : undefined}
        sx={{
          width: sidebarOpen ? drawerWidth : 0,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            mt: '64px',
            height: 'calc(100% - 64px)',
            transition: 'width 0.2s ease',
            ...( !sidebarOpen && {
              width: 0,
              overflowX: 'hidden',
              display: 'none'
            })
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Main Content Workspace */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          mt: '64px',
          width: { md: `calc(100% - ${sidebarOpen ? drawerWidth : 0}px)` },
          transition: 'width 0.2s ease',
          overflowX: 'hidden',
        }}
      >
        {/* Navigation Breadcrumbs */}
        {getBreadcrumbs()}

        {/* Modular Child Route Page Output */}
        <Outlet />
      </Box>
    </Box>
  );
};

export default DashboardLayout;
