import React, { useState } from 'react';
import {
  Box, Typography, Grid, Chip, Button, Avatar, Tab, Tabs,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Alert,
  Switch, FormControlLabel, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
} from '@mui/material';
import { Add, AdminPanelSettings, CheckCircle, Cancel } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import PageHeader from '../components/PageHeader';
import ClayCard from '../components/ClayCard';
import { CLAY } from '../theme/theme';

const ROLES = ['SUPER_ADMIN', 'CATALOG_MANAGER', 'ORDER_MANAGER', 'FINANCE_MANAGER', 'SUPPORT'];
const ROLE_COLORS = {
  SUPER_ADMIN:      { bg: CLAY.gold, color: '#212121' },
  CATALOG_MANAGER:  { bg: '#E3F2FD', color: '#1565C0' },
  ORDER_MANAGER:    { bg: '#EDE7F6', color: '#4527A0' },
  FINANCE_MANAGER:  { bg: '#E8F5E9', color: '#2E7D32' },
  SUPPORT:          { bg: '#FFF3E0', color: '#E65100' },
};

const PERMISSIONS_MATRIX = [
  { module: 'Dashboard',  SUPER_ADMIN: true, CATALOG_MANAGER: true,  ORDER_MANAGER: true,  FINANCE_MANAGER: true,  SUPPORT: false },
  { module: 'Products',   SUPER_ADMIN: true, CATALOG_MANAGER: true,  ORDER_MANAGER: false, FINANCE_MANAGER: false, SUPPORT: false },
  { module: 'Categories', SUPER_ADMIN: true, CATALOG_MANAGER: true,  ORDER_MANAGER: false, FINANCE_MANAGER: false, SUPPORT: false },
  { module: 'Orders',     SUPER_ADMIN: true, CATALOG_MANAGER: false, ORDER_MANAGER: true,  FINANCE_MANAGER: false, SUPPORT: true },
  { module: 'Customers',  SUPER_ADMIN: true, CATALOG_MANAGER: false, ORDER_MANAGER: true,  FINANCE_MANAGER: false, SUPPORT: true },
  { module: 'Finance',    SUPER_ADMIN: true, CATALOG_MANAGER: false, ORDER_MANAGER: false, FINANCE_MANAGER: true,  SUPPORT: false },
  { module: 'Inventory',  SUPER_ADMIN: true, CATALOG_MANAGER: true,  ORDER_MANAGER: false, FINANCE_MANAGER: false, SUPPORT: false },
  { module: 'Settings',   SUPER_ADMIN: true, CATALOG_MANAGER: false, ORDER_MANAGER: false, FINANCE_MANAGER: false, SUPPORT: false },
];

const MOCK_ADMINS = [
  { id: 1, name: 'Suresh Sharma',  email: 'suresh@pujaapp.com', role: 'SUPER_ADMIN',     active: true },
  { id: 2, name: 'Kavitha Nair',   email: 'kavitha@pujaapp.com', role: 'CATALOG_MANAGER', active: true },
  { id: 3, name: 'Rajan Kumar',    email: 'rajan@pujaapp.com',  role: 'ORDER_MANAGER',   active: true },
  { id: 4, name: 'Deepa Iyer',     email: 'deepa@pujaapp.com',  role: 'FINANCE_MANAGER', active: false },
];

const AdminUsers = () => {
  const { t }           = useTranslation();
  const [tab, setTab]   = useState(0);
  const [invite, setInvite] = useState(false);

  return (
    <Box>
      <PageHeader
        title={t('adminUsers.title')}
        subtitle={t('adminUsers.subtitle')}
        icon={<AdminPanelSettings />}
        actions={
          <Button variant="contained" startIcon={<Add />} onClick={() => setInvite(true)}>
            {t('adminUsers.newAdmin')}
          </Button>
        }
      />

      <Alert severity="info" sx={{ mb: 3, borderRadius: '16px' }}>
        Admin user management with role-based permissions. Backend routes in development.
      </Alert>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab label="Admin Users" />
        <Tab label="Permission Matrix" />
      </Tabs>

      {/* Admin Users List */}
      {tab === 0 && (
        <Grid container spacing={2.5}>
          {MOCK_ADMINS.map((admin) => (
            <Grid key={admin.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <ClayCard sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                  <Avatar sx={{
                    background: admin.role === 'SUPER_ADMIN'
                      ? CLAY.gold
                      : `${CLAY.gold}20`,
                    color: admin.role === 'SUPER_ADMIN' ? '#212121' : CLAY.maroon,
                  }}>
                    {admin.name.charAt(0)}
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography fontWeight={700} noWrap sx={{ color: CLAY.maroon }}>{admin.name}</Typography>
                    <Typography variant="caption" sx={{ color: CLAY.warmGrey }} noWrap>{admin.email}</Typography>
                  </Box>
                  <Chip
                    label={admin.active ? 'Active' : 'Inactive'}
                    size="small"
                    sx={{ bgcolor: admin.active ? '#E8F5E9' : '#FFEBEE', color: admin.active ? '#2E7D32' : '#C62828', fontWeight: 700, fontSize: '0.7rem' }}
                  />
                </Box>
                <Chip
                  label={t(`adminUsers.roles.${admin.role}`)}
                  size="small"
                  sx={{
                    background: ROLE_COLORS[admin.role]?.bg,
                    color: ROLE_COLORS[admin.role]?.color,
                    fontWeight: 700, fontSize: '0.72rem',
                  }}
                />
              </ClayCard>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Permission Matrix */}
      {tab === 1 && (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Module</TableCell>
                {ROLES.map(role => <TableCell key={role} align="center">{t(`adminUsers.roles.${role}`)}</TableCell>)}
              </TableRow>
            </TableHead>
            <TableBody>
              {PERMISSIONS_MATRIX.map((row) => (
                <TableRow key={row.module}>
                  <TableCell><Typography fontWeight={600}>{row.module}</Typography></TableCell>
                  {ROLES.map(role => (
                    <TableCell key={role} align="center">
                      {row[role]
                        ? <CheckCircle sx={{ color: '#27AE60', fontSize: 20 }} />
                        : <Cancel sx={{ color: '#FFCDD2', fontSize: 20 }} />}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Invite Dialog */}
      <Dialog open={invite} onClose={() => setInvite(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontFamily: '"Cinzel", serif', color: CLAY.maroon }}>Invite Admin</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2 }}>
          <TextField label="Name" fullWidth />
          <TextField label="Email" fullWidth type="email" />
          <TextField label="Role" select fullWidth>
            {ROLES.map(role => <Box component="option" key={role} value={role}>{t(`adminUsers.roles.${role}`)}</Box>)}
          </TextField>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button onClick={() => setInvite(false)} variant="outlined">Cancel</Button>
          <Button variant="contained" onClick={() => setInvite(false)}>Send Invite</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminUsers;
