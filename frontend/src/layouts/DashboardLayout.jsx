import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Drawer, AppBar, Toolbar, List, Typography, IconButton,
  ListItem, ListItemButton, ListItemIcon, ListItemText, Avatar,
  Menu, MenuItem, Badge, Tooltip, Divider, Collapse, useMediaQuery,
  Chip, Button,
} from '@mui/material';
import {
  Menu as MenuIcon,
  ChevronLeft as CollapseIcon,
  Dashboard as DashboardIcon,
  Category as CategoryIcon,
  Inventory2 as ProductIcon,
  ShoppingBag as KitIcon,
  LocalOffer as OffersIcon,
  WebAsset as LandingIcon,
  ShoppingCart as OrderIcon,
  LocalShipping as DeliveryIcon,
  People as CustomerIcon,
  AccountBalance as FinanceIcon,
  AccountBalanceWallet as PaymentIcon,
  Warning as StockAlertIcon,
  PermMedia as MediaIcon,
  AdminPanelSettings as AdminIcon,
  Settings as SettingsIcon,
  Notifications as BellIcon,
  AccountCircle as ProfileIcon,
  ExitToApp as LogoutIcon,
  Brightness4 as MoonIcon,
  Brightness7 as SunIcon,
  ExpandMore as ExpandIcon,
  ExpandLess as CollapseNavIcon,
  Language as LangIcon,
  Spa as SpaIcon,
  Chat as ChatIcon,
} from '@mui/icons-material';
import { useAuthStore } from '../store/authStore';
import { useUiStore } from '../store/uiStore';
import { useTranslation } from 'react-i18next';
import { CLAY } from '../theme/theme';

const DRAWER_WIDTH = 272;

// ─── Sidebar Navigation Config ───────────────────────────────────────────────
const NAV_GROUPS = [
  {
    groupKey: 'operations',
    label: 'OPERATIONS',
    items: [
      { key: 'dashboard', icon: <DashboardIcon />, path: '/', exact: true },
    ],
  },
  {
    groupKey: 'commerce',
    label: 'COMMERCE',
    items: [
      { key: 'categories',  icon: <CategoryIcon />,  path: '/categories' },
      { key: 'products',    icon: <ProductIcon />,   path: '/products' },
      { key: 'pujaKits',   icon: <KitIcon />,       path: '/puja-kits' },
      { key: 'offers',      icon: <OffersIcon />,    path: '/offers' },
      { key: 'landingPage', icon: <LandingIcon />,   path: '/landing-page' },
    ],
  },
  {
    groupKey: 'orderGroup',
    label: 'ORDER CENTER',
    items: [
      { key: 'orders',   icon: <OrderIcon />,    path: '/orders',   badge: true },
      { key: 'delivery', icon: <DeliveryIcon />, path: '/delivery' },
    ],
  },
  {
    groupKey: 'customers',
    label: 'CUSTOMERS',
    items: [
      { key: 'customers', icon: <CustomerIcon />, path: '/customers' },
      { key: 'liveChat', icon: <ChatIcon />, path: '/live-chat' },
    ],
  },
  {
    groupKey: 'finance',
    label: 'FINANCE',
    items: [
      { key: 'finance',  icon: <FinanceIcon />,  path: '/finance' },
      { key: 'payments', icon: <PaymentIcon />,  path: '/payments' },
    ],
  },
  {
    groupKey: 'system',
    label: 'SYSTEM',
    items: [
      { key: 'inventory',  icon: <StockAlertIcon />, path: '/inventory',  badge: true },
      { key: 'media',      icon: <MediaIcon />,      path: '/media' },
      { key: 'adminUsers', icon: <AdminIcon />,      path: '/admin-users' },
      { key: 'settings',   icon: <SettingsIcon />,   path: '/settings' },
    ],
  },
];

// ─── Sidebar Item ─────────────────────────────────────────────────────────────
const SidebarItem = ({ item, isSelected, isMobile, onClose, t }) => (
  <ListItem disablePadding sx={{ mb: 0.25 }}>
    <ListItemButton
      component={Link}
      to={item.path}
      selected={isSelected}
      onClick={isMobile ? onClose : undefined}
      sx={{
        borderRadius: '14px',
        mx: 0.5,
        py: 1,
        px: 1.5,
        position: 'relative',
        transition: 'all 0.2s ease',
        '&.Mui-selected': {
          background: CLAY.goldLight || '#FFF59D',
          '&::before': {
            content: '""',
            position: 'absolute',
            left: 0,
            top: '25%',
            bottom: '25%',
            width: 3,
            borderRadius: '0 2px 2px 0',
            background: CLAY.gold,
          },
          '& .MuiListItemIcon-root': { color: CLAY.maroon },
          '& .MuiListItemText-primary': { color: CLAY.maroon, fontWeight: 700 },
        },
        '&:hover': {
          background: `rgba(212,175,55,0.08)`,
        },
      }}
    >
      <ListItemIcon
        sx={{
          minWidth: 38,
          color: isSelected ? CLAY.maroon : CLAY.warmGrey,
          transition: 'color 0.2s',
          '& svg': { fontSize: 20 },
        }}
      >
        {item.badge ? (
          <Badge
            variant="dot"
            color="error"
            sx={{ '& .MuiBadge-badge': { top: 2, right: 2 } }}
          >
            {item.icon}
          </Badge>
        ) : item.icon}
      </ListItemIcon>
      <ListItemText
        primary={t(`nav.${item.key}`)}
        primaryTypographyProps={{
          fontSize: '0.875rem',
          fontWeight: isSelected ? 700 : 500,
          color: isSelected ? CLAY.maroon : 'text.primary',
          noWrap: true,
        }}
      />
    </ListItemButton>
  </ListItem>
);

// ─── Main Layout ──────────────────────────────────────────────────────────────
const DashboardLayout = () => {
  const { user, logout } = useAuthStore();
  const { mode, toggleTheme, sidebarOpen, toggleSidebar, language, toggleLanguage } = useUiStore();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down('md'));
  const { t, i18n } = useTranslation();

  const [anchorEl, setAnchorEl]         = useState(null);
  const [notifyAnchor, setNotifyAnchor] = useState(null);
  const [langAnchor, setLangAnchor]     = useState(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleLanguageSwitch = (lang) => {
    i18n.changeLanguage(lang);
    toggleLanguage(lang);
    setLangAnchor(null);
  };

  const isItemSelected = (item) => {
    if (item.exact) return location.pathname === item.path;
    return location.pathname.startsWith(item.path);
  };

  // ── Drawer Content ──────────────────────────────────────────────────────────
  const drawerContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Brand Header */}
      <Box
        sx={{
          px: 2.5,
          py: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1px solid ${CLAY.divider}`,
          minHeight: 68,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: 0,
              background: CLAY.gold,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
              flexShrink: 0,
            }}
          >
            <SpaIcon sx={{ color: '#FFF', fontSize: 20 }} />
          </Box>
          <Box>
            <Typography
              sx={{
                fontFamily: '"Cinzel", serif',
                fontWeight: 700,
                fontSize: '1rem',
                color: CLAY.maroon,
                lineHeight: 1.2,
              }}
            >
              PujaEcom
            </Typography>
            <Typography
              variant="caption"
              sx={{
                fontSize: '0.65rem',
                color: CLAY.warmGrey,
                fontWeight: 600,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              Command Center
            </Typography>
          </Box>
        </Box>
        {!isMobile && (
          <IconButton
            onClick={toggleSidebar}
            size="small"
            sx={{ borderRadius: '10px', color: CLAY.warmGrey }}
          >
            <CollapseIcon fontSize="small" />
          </IconButton>
        )}
      </Box>

      {/* Navigation */}
      <Box sx={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', py: 1.5 }}>
        <List disablePadding>
          {NAV_GROUPS.map((group) => (
            <Box key={group.groupKey} sx={{ mb: 0.5 }}>
              <Typography
                sx={{
                  px: 2.5,
                  py: 0.75,
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  color: CLAY.warmGrey,
                  textTransform: 'uppercase',
                }}
              >
                {group.label}
              </Typography>
              {group.items.map((item) => (
                <SidebarItem
                  key={item.key}
                  item={item}
                  isSelected={isItemSelected(item)}
                  isMobile={isMobile}
                  onClose={toggleSidebar}
                  t={t}
                />
              ))}
              <Box sx={{ height: 4 }} />
            </Box>
          ))}
        </List>
      </Box>

      {/* User Profile Footer */}
      <Box
        sx={{
          p: 2,
          borderTop: `1px solid ${CLAY.divider}`,
          background: `rgba(212,175,55,0.04)`,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar
            sx={{
              width: 38,
              height: 38,
              background: CLAY.gold,
              fontSize: '0.95rem',
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {user?.name?.charAt(0).toUpperCase() || 'A'}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography
              variant="body2"
              fontWeight="700"
              noWrap
              sx={{ color: CLAY.maroon, fontSize: '0.85rem' }}
            >
              {user?.name || 'Administrator'}
            </Typography>
            <Typography
              variant="caption"
              noWrap
              sx={{ display: 'block', color: CLAY.warmGrey, fontSize: '0.72rem' }}
            >
              {user?.email || 'admin@pujaapp.com'}
            </Typography>
          </Box>
          <Chip
            label="ADMIN"
            size="small"
            sx={{
              background: CLAY.gold,
              color: CLAY.charcoal || '#231F20',
              fontSize: '0.6rem',
              fontWeight: 800,
              height: 20,
              borderRadius: '6px',
              letterSpacing: '0.05em',
            }}
          />
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* ── Top AppBar ───────────────────────────────────────────────────────── */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          width: '100%',
        }}
      >
        <Toolbar sx={{ minHeight: '64px !important', gap: 1 }}>
          <IconButton
            onClick={toggleSidebar}
            sx={{ borderRadius: '12px', color: CLAY.maroon }}
          >
            <MenuIcon />
          </IconButton>

          {/* App title (shown on mobile) */}
          <Box sx={{ flex: 1, display: { xs: 'flex', md: 'none' }, alignItems: 'center', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <SpaIcon sx={{ color: CLAY.gold }} />
              <Typography
                sx={{
                  fontFamily: '"Cinzel", serif',
                  fontWeight: 700,
                  fontSize: '1.05rem',
                  color: CLAY.maroon,
                }}
              >
                PujaEcom
              </Typography>
            </Box>
          </Box>

          <Box sx={{ flex: { md: 1 } }} />

          {/* Right-side controls */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            {/* Language Toggle */}
            <Tooltip title="Switch Language / ಭಾಷೆ ಬದಲಿಸಿ">
              <IconButton
                onClick={(e) => setLangAnchor(e.currentTarget)}
                sx={{ borderRadius: '12px', color: CLAY.warmGrey }}
              >
                <LangIcon />
              </IconButton>
            </Tooltip>
            <Menu
              anchorEl={langAnchor}
              open={Boolean(langAnchor)}
              onClose={() => setLangAnchor(null)}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              PaperProps={{ sx: { minWidth: 160, mt: 1 } }}
            >
              <MenuItem
                onClick={() => handleLanguageSwitch('en')}
                selected={i18n.language === 'en'}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <span style={{ fontSize: 18 }}>🇺🇸</span>
                  <Typography variant="body2" fontWeight={600}>
                    {t('common.english')}
                  </Typography>
                </Box>
              </MenuItem>
              <MenuItem
                onClick={() => handleLanguageSwitch('kn')}
                selected={i18n.language === 'kn'}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <span style={{ fontSize: 18 }}>🇮🇳</span>
                  <Typography variant="body2" fontWeight={600}>
                    {t('common.kannada')}
                  </Typography>
                </Box>
              </MenuItem>
            </Menu>

            {/* Theme Toggle */}
            <Tooltip title={mode === 'light' ? 'Dark Mode' : 'Light Mode'}>
              <IconButton
                onClick={toggleTheme}
                sx={{ borderRadius: '12px', color: CLAY.warmGrey }}
              >
                {mode === 'light' ? <MoonIcon /> : <SunIcon />}
              </IconButton>
            </Tooltip>

            {/* Notifications */}
            <Tooltip title="Notifications">
              <IconButton
                onClick={(e) => setNotifyAnchor(e.currentTarget)}
                sx={{ borderRadius: '12px', color: CLAY.warmGrey }}
              >
                <Badge badgeContent={3} color="error">
                  <BellIcon />
                </Badge>
              </IconButton>
            </Tooltip>
            <Menu
              anchorEl={notifyAnchor}
              open={Boolean(notifyAnchor)}
              onClose={() => setNotifyAnchor(null)}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              PaperProps={{ sx: { width: 340, mt: 1 } }}
            >
              <Box sx={{ px: 2.5, py: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography fontWeight={700} fontSize="0.95rem">Notifications</Typography>
                <Typography variant="caption" sx={{ color: CLAY.gold, cursor: 'pointer', fontWeight: 600 }}>
                  Mark all read
                </Typography>
              </Box>
              <Divider />
              {[
                { icon: '🚨', title: 'Low Stock Warning', desc: 'Brass Kalash stock dropped below 5 units.', time: '2m ago' },
                { icon: '🛒', title: 'New Order', desc: 'Order #4201 placed — Rs. 1,840', time: '15m ago' },
                { icon: '💳', title: 'Payment Failed', desc: 'Transaction failed for Satish Kumar', time: '1h ago' },
              ].map((n, i) => (
                <MenuItem key={i} onClick={() => setNotifyAnchor(null)} sx={{ py: 1.5, alignItems: 'flex-start' }}>
                  <Box sx={{ fontSize: 20, mr: 1.5, mt: 0.25, flexShrink: 0 }}>{n.icon}</Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={700} noWrap>{n.title}</Typography>
                    <Typography variant="caption" sx={{ color: CLAY.warmGrey, display: 'block' }}>{n.desc}</Typography>
                    <Typography variant="caption" sx={{ color: CLAY.gold, fontWeight: 600 }}>{n.time}</Typography>
                  </Box>
                </MenuItem>
              ))}
            </Menu>

            {/* Profile */}
            <Tooltip title="Account">
              <IconButton
                onClick={(e) => setAnchorEl(e.currentTarget)}
                sx={{ p: 0.5, ml: 0.5 }}
              >
                <Avatar
                  sx={{
                    width: 36,
                    height: 36,
                    background: CLAY.gold,
                    fontSize: '0.9rem',
                    fontWeight: 700,
                  }}
                >
                  {user?.name?.charAt(0).toUpperCase() || 'A'}
                </Avatar>
              </IconButton>
            </Tooltip>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              PaperProps={{ sx: { width: 220, mt: 1 } }}
            >
              <Box sx={{ px: 2.5, py: 1.5 }}>
                <Typography fontWeight={700} fontSize="0.9rem" noWrap>{user?.name}</Typography>
                <Typography variant="caption" sx={{ color: CLAY.warmGrey }} noWrap display="block">{user?.email}</Typography>
              </Box>
              <Divider />
              <MenuItem component={Link} to="/profile" onClick={() => setAnchorEl(null)}>
                <ListItemIcon><ProfileIcon fontSize="small" sx={{ color: CLAY.warmGrey }} /></ListItemIcon>
                <ListItemText primaryTypographyProps={{ fontSize: '0.875rem' }}>{t('nav.profile')}</ListItemText>
              </MenuItem>
              <MenuItem component={Link} to="/settings" onClick={() => setAnchorEl(null)}>
                <ListItemIcon><SettingsIcon fontSize="small" sx={{ color: CLAY.warmGrey }} /></ListItemIcon>
                <ListItemText primaryTypographyProps={{ fontSize: '0.875rem' }}>{t('nav.settings')}</ListItemText>
              </MenuItem>
              <Divider />
              <MenuItem onClick={handleLogout}>
                <ListItemIcon><LogoutIcon fontSize="small" color="error" /></ListItemIcon>
                <ListItemText>
                  <Typography fontSize="0.875rem" color="error.main" fontWeight={600}>
                    {t('nav.logout')}
                  </Typography>
                </ListItemText>
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      {/* ── Sidebar Drawer ────────────────────────────────────────────────────── */}
      <Drawer
        variant={isMobile ? 'temporary' : 'persistent'}
        open={isMobile ? sidebarOpen : sidebarOpen}
        onClose={isMobile ? toggleSidebar : undefined}
        sx={{
          width: sidebarOpen ? DRAWER_WIDTH : 0,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            mt: isMobile ? 0 : '64px',
            height: isMobile ? '100%' : 'calc(100% - 64px)',
            overflowX: 'hidden',
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* ── Main Content ──────────────────────────────────────────────────────── */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, md: 3.5 },
          mt: '64px',
          width: {
            xs: '100%',
            md: sidebarOpen ? `calc(100% - ${DRAWER_WIDTH}px)` : '100%',
          },
          transition: 'width 0.25s ease',
          minHeight: 'calc(100vh - 64px)',
          bgcolor: 'background.default',
          overflowX: 'hidden',
        }}
      >
        <Box className="page-wrapper">
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default DashboardLayout;
