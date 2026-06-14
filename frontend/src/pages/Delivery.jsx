import React, { useState } from 'react';
import {
  Box, Typography, Grid, Button, Chip, IconButton, Tooltip, Alert,
  TextField, InputAdornment, Avatar,
} from '@mui/material';
import { Add, LocalShipping, QrCode, CheckCircle } from '@mui/icons-material';
import { Search } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import PageHeader from '../components/PageHeader';
import ClayCard from '../components/ClayCard';
import { CLAY } from '../theme/theme';

const MOCK_DELIVERIES = [
  { id: 'ORD-4200', customer: 'Priya Menon',  amount: 720,  items: 2, address: 'Bengaluru, Karnataka', courier: '', trackingId: '', status: 'CONFIRMED' },
  { id: 'ORD-4198', customer: 'Ananya Iyer',  amount: 2350, items: 4, address: 'Mysuru, Karnataka',   courier: 'Shiprocket', trackingId: 'SR123456', status: 'PACKED' },
  { id: 'ORD-4196', customer: 'Ramesh Nair',  amount: 1100, items: 1, address: 'Mangaluru, Karnataka', courier: '', trackingId: '', status: 'CONFIRMED' },
];

const COURIERS = ['Shiprocket', 'Delhivery', 'DTDC', 'Ecom Express', 'Manual'];

const Delivery = () => {
  const { t }     = useTranslation();
  const [deliveries, setDeliveries] = useState(MOCK_DELIVERIES);
  const [search, setSearch]         = useState('');

  const assignCourier = (id, courier) => {
    setDeliveries(d => d.map(x => x.id === id ? { ...x, courier } : x));
  };
  const setTracking = (id, trackingId) => {
    setDeliveries(d => d.map(x => x.id === id ? { ...x, trackingId } : x));
  };

  const filtered = deliveries.filter(d =>
    d.id.toLowerCase().includes(search.toLowerCase()) ||
    d.customer.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box>
      <PageHeader title={t('delivery.title')} subtitle={t('delivery.subtitle')} icon={<LocalShipping />} />

      <Alert severity="info" sx={{ mb: 3, borderRadius: '16px' }}>
        Delivery partner integration (Shiprocket API) coming soon. Manage shipments manually below.
      </Alert>

      <Box sx={{ mb: 3 }}>
        <TextField
          size="small"
          placeholder="Search orders..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 18, color: CLAY.warmGrey }} /></InputAdornment> }}
          sx={{ minWidth: 260, '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
        />
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {filtered.map((delivery) => (
          <ClayCard key={delivery.id} sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                <Box sx={{
                  width: 48, height: 48, borderRadius: '14px', flexShrink: 0,
                  background: CLAY.goldPale || '#FBF2D0',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: `1.5px solid rgba(212,175,55,0.2)`, fontSize: 22,
                }}>
                  <LocalShipping sx={{ color: CLAY.maroon }} />
                </Box>
                <Box>
                  <Typography fontWeight={700} sx={{ color: CLAY.maroon, fontFamily: 'monospace' }}>{delivery.id}</Typography>
                  <Typography variant="body2" fontWeight={600}>{delivery.customer}</Typography>
                  <Typography variant="caption" sx={{ color: CLAY.warmGrey }}>{delivery.address} · {delivery.items} items · ₹{delivery.amount.toLocaleString('en-IN')}</Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                {/* Courier Assign */}
                <TextField
                  size="small" select label={t('delivery.courier')} value={delivery.courier}
                  onChange={(e) => assignCourier(delivery.id, e.target.value)}
                  sx={{ minWidth: 160, '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                >
                  <option value="">Not assigned</option>
                  {COURIERS.map(c => <option key={c} value={c}>{c}</option>)}
                  {COURIERS.map(c => (
                    <Box component="option" key={c} value={c} sx={{ padding: 8 }}>{c}</Box>
                  ))}
                </TextField>

                {/* Tracking ID */}
                <TextField
                  size="small"
                  label={t('delivery.trackingId')}
                  value={delivery.trackingId}
                  onChange={(e) => setTracking(delivery.id, e.target.value)}
                  placeholder="e.g. SR123456"
                  sx={{ minWidth: 160, '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                  InputProps={{
                    startAdornment: <InputAdornment position="start"><QrCode sx={{ fontSize: 16, color: CLAY.warmGrey }} /></InputAdornment>,
                  }}
                />

                {delivery.trackingId && delivery.courier ? (
                  <Chip label="Ready to Ship" size="small" icon={<CheckCircle sx={{ fontSize: '14px !important', color: '#27AE60 !important' }} />} sx={{ bgcolor: '#E8F5E9', color: '#2E7D32', fontWeight: 700 }} />
                ) : (
                  <Chip label="Needs Assignment" size="small" sx={{ bgcolor: '#FFF3E0', color: '#E65100', fontWeight: 700 }} />
                )}

                <Button
                  variant="contained"
                  size="small"
                  startIcon={<LocalShipping />}
                  disabled={!delivery.courier || !delivery.trackingId}
                  sx={{ borderRadius: '10px', height: 36 }}
                >
                  Dispatch
                </Button>
              </Box>
            </Box>
          </ClayCard>
        ))}
      </Box>
    </Box>
  );
};

export default Delivery;
