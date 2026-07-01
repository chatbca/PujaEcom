import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Grid, Button, Chip, IconButton,
  Alert, TextField, Dialog, DialogTitle, DialogContent, DialogActions,
  Skeleton, Snackbar, Switch, FormControlLabel, MenuItem,
} from '@mui/material';
import { Add, Delete, DragIndicator as DragIcon, Star as StarIcon, Whatshot as WhatshotIcon, TrendingUp as TrendingUpIcon, Spa as SpaIcon, LocalOffer as LocalOfferIcon, Home as HomeIcon, Collections as ImageIcon } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import ClayCard from '../components/ClayCard';
import { CLAY } from '../theme/theme';

const SECTIONS = [
  { key: 'featuredProducts', label: 'Featured Products',  icon: <StarIcon sx={{ color: CLAY.gold }} /> },
  { key: 'bestSellers',      label: 'Best Sellers',       icon: <WhatshotIcon sx={{ color: CLAY.saffron }} /> },
  { key: 'trending',         label: 'Trending Now',       icon: <TrendingUpIcon sx={{ color: CLAY.indigo }} /> },
  { key: 'festivalSpecials', label: 'Festival Specials',  icon: <SpaIcon sx={{ color: CLAY.gold }} /> },
  { key: 'todaysDeals',      label: "Today's Deals",      icon: <LocalOfferIcon sx={{ color: '#27AE60' }} /> },
];

const LandingPage = () => {
  const { t } = useTranslation();
  const [banners, setBanners]           = useState([]);
  const [loadingBanners, setLoading]    = useState(true);
  const [bannerDialog, setBannerDialog] = useState(false);
  const [saving, setSaving]             = useState(false);
  const [snack, setSnack]               = useState({ open: false, msg: '', severity: 'success' });
  const [form, setForm] = useState({
    title: '', imageUrl: '', linkUrl: '', slot: 'HERO', sortOrder: 1, isActive: true,
  });

  const fetchBanners = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/homepage/banners');
      setBanners(res.data.data?.banners || []);
    } catch {
      setBanners([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBanners(); }, [fetchBanners]);

  const addBanner = async () => {
    if (!form.title || !form.imageUrl) return;
    setSaving(true);
    try {
      await api.post('/homepage/banners', form);
      setSnack({ open: true, msg: 'Banner added!', severity: 'success' });
      setBannerDialog(false);
      setForm({ title: '', imageUrl: '', linkUrl: '', slot: 'HERO', sortOrder: 1, isActive: true });
      fetchBanners();
    } catch (e) {
      setSnack({ open: true, msg: e.response?.data?.message || 'Failed to add banner', severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const deleteBanner = async (id) => {
    try {
      await api.delete(`/homepage/banners/${id}`);
      setSnack({ open: true, msg: 'Banner deleted', severity: 'success' });
      fetchBanners();
    } catch {
      setSnack({ open: true, msg: 'Failed to delete banner', severity: 'error' });
    }
  };

  return (
    <Box>
      <PageHeader
        title={t('landingPage.title')}
        subtitle={t('landingPage.subtitle')}
        icon={<HomeIcon />}
        actions={
          <Alert severity="info" sx={{ py: 0.5, px: 1.5, borderRadius: '10px', fontSize: '0.8rem' }}>
            Homepage CMS â€” changes update the mobile app live
          </Alert>
        }
      />

      {/* Hero Banners */}
      <ClayCard sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ImageIcon sx={{ color: CLAY.maroon }} />
            <Typography variant="h5" fontWeight={700} sx={{ color: CLAY.maroon }}>{t('landingPage.heroBanners')}</Typography>
          </Box>
          <Button variant="outlined" size="small" startIcon={<Add />} onClick={() => setBannerDialog(true)}>
            {t('landingPage.addBanner')}
          </Button>
        </Box>

        {loadingBanners ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {Array(3).fill(0).map((_, i) => <Skeleton key={i} variant="rectangular" height={72} sx={{ borderRadius: '16px' }} />)}
          </Box>
        ) : banners.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <ImageIcon sx={{ fontSize: 40, color: CLAY.warmGrey }} />
            <Typography variant="body2" sx={{ color: CLAY.warmGrey, mt: 1 }}>
              No banners yet. Add your first hero banner above.
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {banners.map((banner) => (
              <Box key={banner.id} sx={{
                display: 'flex', alignItems: 'center', gap: 2,
                p: 2, borderRadius: '16px', border: `1px solid ${CLAY.divider}`,
                bgcolor: banner.isActive ? `${CLAY.gold}05` : '#F9F9F9',
                opacity: banner.isActive ? 1 : 0.6,
              }}>
                <DragIcon sx={{ color: CLAY.warmGrey, cursor: 'grab' }} />
                <Box sx={{ width: 80, height: 48, borderRadius: '10px', overflow: 'hidden', bgcolor: `${CLAY.gold}15`, flexShrink: 0 }}>
                  {banner.imageUrl
                    ? <img src={banner.imageUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <Box sx={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <ImageIcon sx={{ color: CLAY.warmGrey, fontSize: 24 }} />
                      </Box>}
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography fontWeight={700} noWrap sx={{ color: CLAY.maroon }}>{banner.title}</Typography>
                  <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                    <Chip label={`Slot: ${banner.slot}`} size="small" sx={{ bgcolor: `${CLAY.gold}15`, color: CLAY.maroon, fontSize: '0.68rem', fontWeight: 600 }} />
                    <Chip label={`Order: ${banner.sortOrder}`} size="small" sx={{ bgcolor: `${CLAY.indigo}12`, color: CLAY.indigo, fontSize: '0.68rem', fontWeight: 600 }} />
                  </Box>
                </Box>
                <Chip
                  label={banner.isActive ? 'Active' : 'Inactive'}
                  size="small"
                  sx={{ bgcolor: banner.isActive ? '#E8F5E9' : '#FFEBEE', color: banner.isActive ? '#2E7D32' : '#C62828', fontWeight: 700 }}
                />
                <IconButton size="small" onClick={() => deleteBanner(banner.id)} sx={{ borderRadius: '8px', bgcolor: '#FFEBEE', color: '#C62828' }}>
                  <Delete fontSize="small" />
                </IconButton>
              </Box>
            ))}
          </Box>
        )}
      </ClayCard>

      {/* Content Sections */}
      <Typography variant="h5" fontWeight={700} sx={{ color: CLAY.maroon, mb: 2.5 }}>{t('landingPage.sections')}</Typography>
      <Grid container spacing={2.5}>
        {SECTIONS.map((section) => (
          <Grid key={section.key} size={{ xs: 12, sm: 6, md: 4 }}>
            <ClayCard sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                <Box sx={{ width: 40, height: 40, borderRadius: '12px', bgcolor: `${CLAY.gold}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
                  {section.icon}
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography fontWeight={700} sx={{ color: CLAY.maroon, fontSize: '0.9rem' }}>{section.label}</Typography>
                  <Typography variant="caption" sx={{ color: CLAY.warmGrey }}>Auto-populated from products</Typography>
                </Box>
                <Chip label="Active" size="small" sx={{ bgcolor: '#E8F5E9', color: '#2E7D32', fontWeight: 700, fontSize: '0.7rem' }} />
              </Box>
              <Button fullWidth variant="outlined" size="small" sx={{ borderRadius: '10px', fontSize: '0.78rem' }}>
                Configure Products
              </Button>
            </ClayCard>
          </Grid>
        ))}
      </Grid>

      {/* Add Banner Dialog */}
      <Dialog open={bannerDialog} onClose={() => setBannerDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: '"Cinzel", serif', color: CLAY.maroon }}>Add Hero Banner</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2 }}>
          <TextField label="Banner Title" fullWidth required value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
          <TextField label="Image URL" fullWidth required value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} helperText="Direct link to the banner image" />
          <TextField label="Link URL (optional)" fullWidth value={form.linkUrl} onChange={e => setForm(f => ({ ...f, linkUrl: e.target.value }))} />
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField label="Slot" select fullWidth value={form.slot} onChange={e => setForm(f => ({ ...f, slot: e.target.value }))}>
              {['HERO', 'MIDDLE', 'BOTTOM', 'SIDEBAR'].map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </TextField>
            <TextField label="Sort Order" type="number" value={form.sortOrder} onChange={e => setForm(f => ({ ...f, sortOrder: Number(e.target.value) }))} sx={{ flex: 1 }} />
          </Box>
          <FormControlLabel control={<Switch checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} />} label="Active" />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button onClick={() => setBannerDialog(false)} variant="outlined">Cancel</Button>
          <Button onClick={addBanner} variant="contained" disabled={!form.title || !form.imageUrl || saving}>
            {saving ? 'Adding...' : 'Add Banner'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack(s => ({ ...s, open: false }))}>
        <Alert severity={snack.severity} onClose={() => setSnack(s => ({ ...s, open: false }))}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
};

export default LandingPage;

