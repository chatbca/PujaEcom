import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Button, Grid, Chip, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, MenuItem, Switch, FormControlLabel, Tab, Tabs,
  Skeleton, Snackbar, Alert, IconButton, Tooltip,
} from '@mui/material';
import { Add, LocalOffer, Delete, ToggleOn, ToggleOff } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import ClayCard from '../components/ClayCard';
import { CLAY } from '../theme/theme';

const TYPE_COLORS = {
  PRODUCT:  { bg: '#E3F2FD', color: '#1565C0' },
  CATEGORY: { bg: '#EDE7F6', color: '#4527A0' },
  PUJA_KIT: { bg: '#FFF3E0', color: '#E65100' },
  HOMEPAGE: { bg: '#FCE4EC', color: '#880E4F' },
  GLOBAL:   { bg: '#E8F5E9', color: '#2E7D32' },
};

const SCOPES = ['PRODUCT', 'CATEGORY', 'PUJA_KIT', 'HOMEPAGE', 'GLOBAL'];

const Offers = () => {
  const { t } = useTranslation();
  const [tab, setTab]               = useState(0);
  const [offers, setOffers]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving]         = useState(false);
  const [snack, setSnack]           = useState({ open: false, msg: '', severity: 'success' });
  const [form, setForm] = useState({
    title: '', scope: 'PRODUCT', discountType: 'PERCENT', discountValue: '',
    startsAt: '', endsAt: '', isActive: true,
  });

  const fetchOffers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/offers');
      setOffers(res.data.data?.offers || []);
    } catch {
      setOffers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOffers(); }, [fetchOffers]);

  const filtered = tab === 0 ? offers : offers.filter(o => o.scope === SCOPES[tab - 1]);

  const handleCreate = async () => {
    if (!form.title || !form.discountValue) return;
    setSaving(true);
    try {
      await api.post('/offers', {
        title: form.title,
        scope: form.scope,
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        startsAt: form.startsAt || null,
        endsAt:   form.endsAt   || null,
        isActive: form.isActive,
      });
      setSnack({ open: true, msg: 'Offer created!', severity: 'success' });
      setDialogOpen(false);
      setForm({ title: '', scope: 'PRODUCT', discountType: 'PERCENT', discountValue: '', startsAt: '', endsAt: '', isActive: true });
      fetchOffers();
    } catch (e) {
      setSnack({ open: true, msg: e.response?.data?.message || 'Failed to create offer', severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      await api.patch(`/offers/${id}/toggle`);
      fetchOffers();
    } catch {
      setSnack({ open: true, msg: 'Failed to toggle offer', severity: 'error' });
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/offers/${id}`);
      setSnack({ open: true, msg: 'Offer deleted', severity: 'success' });
      fetchOffers();
    } catch {
      setSnack({ open: true, msg: 'Failed to delete offer', severity: 'error' });
    }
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

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab label="All Offers" />
        {SCOPES.map(type => <Tab key={type} label={t(`offers.types.${type}`, type)} />)}
      </Tabs>

      <Grid container spacing={2.5}>
        {loading
          ? Array(3).fill(0).map((_, i) => (
              <Grid key={i} size={{ xs: 12, sm: 6, md: 4 }}>
                <Skeleton variant="rectangular" height={160} sx={{ borderRadius: '20px' }} />
              </Grid>
            ))
          : filtered.length === 0
            ? (
              <Grid size={{ xs: 12 }}>
                <Box sx={{ textAlign: 'center', py: 6 }}>
                  <LocalOffer sx={{ fontSize: 48, color: CLAY.warmGrey, mb: 1 }} />
                  <Typography variant="h6" sx={{ color: CLAY.warmGrey }}>No offers yet</Typography>
                  <Typography variant="body2" sx={{ color: CLAY.warmGrey }}>Create your first offer using the button above</Typography>
                </Box>
              </Grid>
            )
            : filtered.map((offer) => (
                <Grid key={offer.id} size={{ xs: 12, sm: 6, md: 4 }}>
                  <ClayCard sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box sx={{ width: 44, height: 44, borderRadius: '12px', bgcolor: `${CLAY.gold}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: CLAY.gold }}>
                        <LocalOffer />
                      </Box>
                      <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
                        <Chip
                          label={offer.isActive ? 'Active' : 'Inactive'}
                          size="small"
                          sx={{ bgcolor: offer.isActive ? '#E8F5E9' : '#FFEBEE', color: offer.isActive ? '#2E7D32' : '#C62828', fontWeight: 700, fontSize: '0.7rem' }}
                        />
                        <Tooltip title={offer.isActive ? 'Deactivate' : 'Activate'}>
                          <IconButton size="small" onClick={() => handleToggle(offer.id)}>
                            {offer.isActive ? <ToggleOn sx={{ color: '#27AE60' }} /> : <ToggleOff sx={{ color: CLAY.warmGrey }} />}
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton size="small" onClick={() => handleDelete(offer.id)}>
                            <Delete sx={{ color: '#C62828', fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Box>
                    <Typography fontWeight={700} sx={{ color: CLAY.maroon, mb: 0.5 }}>{offer.title}</Typography>
                    <Chip
                      label={offer.scope}
                      size="small"
                      sx={{ bgcolor: TYPE_COLORS[offer.scope]?.bg || '#F5F5F5', color: TYPE_COLORS[offer.scope]?.color || '#555', fontWeight: 700, fontSize: '0.72rem', mb: 1.5 }}
                    />
                    <Box sx={{ display: 'flex', gap: 2, mb: 1.5 }}>
                      <Box>
                        <Typography variant="caption" sx={{ color: CLAY.warmGrey, display: 'block' }}>Discount</Typography>
                        <Typography fontWeight={800} sx={{ color: CLAY.maroon }}>
                          {offer.discountType === 'PERCENT' ? `${offer.discountValue}% OFF` : `₹${offer.discountValue} OFF`}
                        </Typography>
                      </Box>
                    </Box>
                    {(offer.startsAt || offer.endsAt) && (
                      <Typography variant="caption" sx={{ color: CLAY.warmGrey }}>
                        {offer.startsAt ? new Date(offer.startsAt).toLocaleDateString('en-IN') : '—'}
                        {' → '}
                        {offer.endsAt ? new Date(offer.endsAt).toLocaleDateString('en-IN') : '—'}
                      </Typography>
                    )}
                  </ClayCard>
                </Grid>
              ))}
      </Grid>

      {/* Create Offer Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: '"Cinzel", serif', color: CLAY.maroon }}>{t('offers.newOffer')}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2 }}>
          <TextField label="Offer Title" fullWidth value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
          <TextField label="Scope" select fullWidth value={form.scope} onChange={e => setForm(f => ({ ...f, scope: e.target.value }))}>
            {SCOPES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField label="Discount Type" select value={form.discountType} onChange={e => setForm(f => ({ ...f, discountType: e.target.value }))} sx={{ flex: 1 }}>
              <MenuItem value="PERCENT">Percent (%)</MenuItem>
              <MenuItem value="FLAT">Flat (₹)</MenuItem>
            </TextField>
            <TextField label="Value" type="number" value={form.discountValue} onChange={e => setForm(f => ({ ...f, discountValue: e.target.value }))} sx={{ flex: 1 }} />
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField label="Start Date" type="date" InputLabelProps={{ shrink: true }} fullWidth value={form.startsAt} onChange={e => setForm(f => ({ ...f, startsAt: e.target.value }))} />
            <TextField label="End Date" type="date" InputLabelProps={{ shrink: true }} fullWidth value={form.endsAt} onChange={e => setForm(f => ({ ...f, endsAt: e.target.value }))} />
          </Box>
          <FormControlLabel control={<Switch checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} />} label="Active" />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button onClick={() => setDialogOpen(false)} variant="outlined">Cancel</Button>
          <Button onClick={handleCreate} variant="contained" disabled={!form.title || !form.discountValue || saving}>
            {saving ? 'Creating...' : 'Create Offer'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack(s => ({ ...s, open: false }))}>
        <Alert severity={snack.severity} onClose={() => setSnack(s => ({ ...s, open: false }))}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
};

export default Offers;
