import React from 'react';
import { Box, Typography, Breadcrumbs, Divider } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import { NavigateNext as NavIcon } from '@mui/icons-material';
import { CLAY } from '../theme/theme';

/**
 * PageHeader — Consistent page header with title, subtitle, breadcrumbs, and actions slot
 */
const PageHeader = ({ title, subtitle, actions, icon, sx = {} }) => {
  const location = useLocation();
  const paths = location.pathname.split('/').filter((x) => x);

  const PAGE_LABELS = {
    '':            'Dashboard',
    'categories':  'Categories',
    'products':    'Products',
    'new':         'New Product',
    'puja-kits':   'Puja Kits',
    'orders':      'Orders',
    'customers':   'Customers',
    'payments':    'Payments',
    'inventory':   'Inventory',
    'media':       'Media Library',
    'settings':    'Settings',
    'profile':     'My Profile',
    'offers':      'Offers',
    'finance':     'Finance',
    'delivery':    'Delivery',
    'admin-users': 'Admin Users',
    'landing-page':'Landing Page',
  };

  return (
    <Box sx={{ mb: 4, ...sx }}>
      {/* Breadcrumbs */}
      <Breadcrumbs
        separator={<NavIcon sx={{ fontSize: 14, color: CLAY.warmGrey }} />}
        sx={{ mb: 1.5 }}
      >
        <Link
          to="/"
          style={{
            textDecoration: 'none',
            color: CLAY.warmGrey,
            fontSize: '0.8rem',
            fontWeight: 500,
          }}
        >
          Admin
        </Link>
        {paths.map((p, idx) => {
          const to = `/${paths.slice(0, idx + 1).join('/')}`;
          const isLast = idx === paths.length - 1;
          const label = PAGE_LABELS[p] || p.charAt(0).toUpperCase() + p.slice(1).replace(/-/g, ' ');
          return isLast ? (
            <Typography
              key={to}
              sx={{
                color: CLAY.maroon,
                fontWeight: 700,
                fontSize: '0.8rem',
              }}
            >
              {label}
            </Typography>
          ) : (
            <Link
              key={to}
              to={to}
              style={{
                textDecoration: 'none',
                color: CLAY.warmGrey,
                fontSize: '0.8rem',
                fontWeight: 500,
              }}
            >
              {label}
            </Link>
          );
        })}
      </Breadcrumbs>

      {/* Title row */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          {icon && (
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 0,
                background: CLAY.goldLight,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 22,
                flexShrink: 0,
                color: CLAY.maroon,
              }}
            >
              {icon}
            </Box>
          )}
          <Box>
            <Typography
              variant="h2"
              sx={{
                fontFamily: '"Cinzel", serif',
                fontWeight: 700,
                fontSize: { xs: '1.3rem', md: '1.6rem' },
                color: CLAY.maroon,
                lineHeight: 1.2,
              }}
            >
              {title}
            </Typography>
            {subtitle && (
              <Typography
                variant="body2"
                sx={{ color: CLAY.warmGrey, mt: 0.25, fontWeight: 400 }}
              >
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>

        {actions && (
          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
            {actions}
          </Box>
        )}
      </Box>

      {/* Gold divider line */}
      <Box
        sx={{
          mt: 2,
          height: 2,
          borderRadius: 1,
          background: CLAY.gold,
          maxWidth: 300,
        }}
      />
    </Box>
  );
};

export default PageHeader;
