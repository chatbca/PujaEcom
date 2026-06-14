import React, { useState } from 'react';
import {
  Box, Typography, Button, Grid, Chip, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, MenuItem, Switch, FormControlLabel, Tab, Tabs, Alert,
} from '@mui/material';
import { Add, LocalOffer } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import PageHeader from '../components/PageHeader';
import ClayCard from '../components/ClayCard';
import { CLAY } from '../theme/theme';

const MOCK_OFFERS = [
  { id: 1, name: 'Ganesh Chaturthi Sale', type: 'HOMEPAGE', discount: 20, discountType: 'PERCENT', startDate: '2025-08-20', endDate: '2025-09-05', active: true },
  { id: 2, name: 'Brass Kalash Offer',    type: 'PRODUCT',  discount: 15, discountType: 'PERCENT', startDate: '2025-06-01', endDate: '2025-06-30', active: true },
  { id: 3, name: 'Daily Worship Kit Deal',type: 'KIT',      discount: 100, discountType: 'FLAT',  startDate: '2025-07-01', endDate: '2025-07-31', active: false },
];

const TYPE_COLORS = {
  PRODUCT:  { bg: '#E3F2FD', color: '#1565C0' },
  CATEGORY: { bg: '#EDE7F6', color: '#4527A0' },
  KIT:      { bg: '#FFF3E0', color: '#E65100' },
  HOMEPAGE: { bg: '#FCE4EC', color: '#880E4F' },
  COMBO:    { bg: '#E8F5E9', color: '#2E7D32' },
};

const Offers = () => {
  const { t }  = useTranslation();
  const [tab, setTab]           = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [offers, setOffers]     = useState(MOCK_OFFERS);
  const [form, setForm]         = useState({ name: '', type: 'PRODUCT', discount: '', discountType: 'PERCENT', startDate: '', endDate: '', active: true });

  const ALL_TYPES = ['PRODUCT', 'CATEGORY', 'KIT', 'HOMEPAGE', 'COMBO'];
  const filtered = tab === 0 ? offers : offers.filter(o => o.type === ALL_TYPES[tab - 1]);

  const handleCreate = () => {
    setOffers(o => [...o, { ...form, id: Date.now(), discount: Number(form.discount) }]);
    setDialogOpen(false);
    setForm({ name: '', type: 'PRODUCT', discount: '', discountType: 'PERCENT', startDate: '', endDate: '', active: true });
  };

  return (
    <Box>
      <PageHeader
        title={t('offers.title')}
        subtitle={t('offers.subtitle')}
        icon={<LocalOffer />}
        actions={
          <Button variant="contained" startIcon={<Add />} onClick={() => setDialogOpen(true)}>
            {t('offers.newOffer')}
          </Button>
        }
      />

      <Alert severity="info" sx={{ mb: 3, borderRadius: 0 }}>
        Offer management backend routes are in development. Changes made here are UI-only for now.
      </Alert>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab label="All Offers" />
        {ALL_TYPES.map(type => <Tab key={type} label={t(`offers.types.${type}`)} />)}
      </Tabs>

      <Grid container spacing={2.5}>
        {filtered.map((offer) => (
          <Grid key={offer.id} size={{ xs: 12, sm: 6, md: 4 }}>
            <ClayCard sx={{ p: 3, borderRadius: 0 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <Box sx={{ width: 44, height: 44, borderRadius: 0, bgcolor: `${CLAY.gold}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: CLAY.gold }}>
                  <LocalOffer />
                </Box>
                <Chip
                  label={offer.active ? 'Active' : 'Inactive'}
                  size="small"
                  sx={{
                    bgcolor: offer.active ? '#E8F5E9' : '#FFEBEE',
                    color: offer.active ? '#2E7D32' : '#C62828',
                    fontWeight: 700, fontSize: '0.7rem',
                  }}
                />
              </Box>
              <Typography fontWeight={700} sx={{ color: CLAY.maroon, mb: 0.5 }}>{offer.name}</Typography>
              <Chip
                label={t(`offers.types.${offer.type}`)}
                size="small"
                sx={{ bgcolor: TYPE_COLORS[offer.type]?.bg, color: TYPE_COLORS[offer.type]?.color, fontWeight: 700, fontSize: '0.72rem', mb: 1.5 }}
              />
              <Box sx={{ display: 'flex', gap: 2, mb: 1.5 }}>
                <Box>
                  <Typography variant="caption" sx={{ color: CLAY.warmGrey, display: 'block' }}>Discount</Typography>
                  <Typography fontWeight={800} sx={{ color: CLAY.maroon }}>
                    {offer.discountType === 'PERCENT' ? `${offer.discount}% OFF` : `₹${offer.discount} OFF`}
                  </Typography>
                </Box>
              </Box>
              <Typography variant="caption" sx={{ color: CLAY.warmGrey }}>
                {new Date(offer.startDate).toLocaleDateString('en-IN')} → {new Date(offer.endDate).toLocaleDateString('en-IN')}
              </Typography>
            </ClayCard>
          </Grid>
        ))}
      </Grid>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: '"Cinzel", serif', color: CLAY.maroon }}>{t('offers.newOffer')}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2 }}>
          <TextField label={t('offers.offerName')} fullWidth value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          <TextField label={t('offers.scope')} select fullWidth value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
            {ALL_TYPES.map(type => <MenuItem key={type} value={type}>{t(`offers.types.${type}`)}</MenuItem>)}
          </TextField>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField label={t('offers.discountType')} select value={form.discountType} onChange={e => setForm(f => ({ ...f, discountType: e.target.value }))} sx={{ flex: 1 }}>
              <MenuItem value="PERCENT">Percent (%)</MenuItem>
              <MenuItem value="FLAT">Flat (₹)</MenuItem>
            </TextField>
            <TextField label={t('offers.discountValue')} type="number" value={form.discount} onChange={e => setForm(f => ({ ...f, discount: e.target.value }))} sx={{ flex: 1 }} />
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField label={t('offers.startDate')} type="date" InputLabelProps={{ shrink: true }} fullWidth value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} />
            <TextField label={t('offers.endDate')} type="date" InputLabelProps={{ shrink: true }} fullWidth value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} />
          </Box>
          <FormControlLabel control={<Switch checked={form.active} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} />} label={t('offers.active')} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button onClick={() => setDialogOpen(false)} variant="outlined">{t('common.cancel')}</Button>
          <Button onClick={handleCreate} variant="contained" disabled={!form.name}>{t('common.create')}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Offers;
