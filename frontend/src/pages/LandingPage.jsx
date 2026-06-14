import React, { useState } from 'react';
import {
  Box, Typography, Grid, Button, Chip, IconButton, Tooltip,
  Alert, TextField, InputAdornment, Dialog, DialogTitle,
  DialogContent, DialogActions,
} from '@mui/material';
import { Add, Delete, Link, DragIndicator, Edit, Star as StarIcon, Whatshot as WhatshotIcon, TrendingUp as TrendingUpIcon, Spa as SpaIcon, LocalOffer as LocalOfferIcon, Home as HomeIcon, Collections as ImageIcon } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import PageHeader from '../components/PageHeader';
import ClayCard from '../components/ClayCard';
import { CLAY } from '../theme/theme';

const SECTIONS = [
  { key: 'featuredProducts', label: 'Featured Products',  icon: <StarIcon sx={{ color: CLAY.gold }} />, items: 4 },
  { key: 'bestSellers',      label: 'Best Sellers',       icon: <WhatshotIcon sx={{ color: CLAY.saffron }} />, items: 6 },
  { key: 'trending',         label: 'Trending Now',       icon: <TrendingUpIcon sx={{ color: CLAY.indigo }} />, items: 4 },
  { key: 'festivalSpecials', label: 'Festival Specials',  icon: <SpaIcon sx={{ color: CLAY.gold }} />, items: 3 },
  { key: 'todaysDeals',      label: 'Today\'s Deals',     icon: <LocalOfferIcon sx={{ color: '#27AE60' }} />, items: 5 },
];

const MOCK_BANNERS = [
  { id: 1, title: 'Navratri Special',   cta: 'Shop Now', link: '/navratri',   priority: 1, active: true,  image: 'https://images.unsplash.com/photo-1561571994-3c61c554181a?w=600&h=200&fit=crop' },
  { id: 2, title: 'Diwali Collection',  cta: 'Explore',  link: '/diwali',    priority: 2, active: true,  image: '' },
  { id: 3, title: 'New Arrivals',       cta: 'View All', link: '/new',        priority: 3, active: false, image: '' },
];

const LandingPage = () => {
  const { t }             = useTranslation();
  const [banners, setBanners] = useState(MOCK_BANNERS);
  const [bannerDialog, setBannerDialog] = useState(false);
  const [form, setForm]   = useState({ title: '', cta: '', link: '', priority: 1, active: true });

  const addBanner = () => {
    setBanners(b => [...b, { ...form, id: Date.now(), image: '' }]);
    setBannerDialog(false);
    setForm({ title: '', cta: '', link: '', priority: 1, active: true });
  };

  return (
    <Box>
      <PageHeader
        title={t('landingPage.title')}
        subtitle={t('landingPage.subtitle')}
        icon={<HomeIcon />}
        actions={
          <Alert severity="info" sx={{ py: 0.5, px: 1.5, borderRadius: '10px', fontSize: '0.8rem' }}>
            Homepage CMS — no developer needed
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
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {banners.map((banner, i) => (
            <Box key={banner.id} sx={{
              display: 'flex', alignItems: 'center', gap: 2,
              p: 2, borderRadius: '16px', border: `1px solid ${CLAY.divider}`,
              bgcolor: banner.active ? `${CLAY.gold}05` : '#F9F9F9',
              opacity: banner.active ? 1 : 0.6,
            }}>
              <DragIndicator sx={{ color: CLAY.warmGrey, cursor: 'grab' }} />
              <Box sx={{ width: 80, height: 48, borderRadius: '10px', overflow: 'hidden', bgcolor: `${CLAY.gold}15`, flexShrink: 0 }}>
                {banner.image
                  ? <img src={banner.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <Box sx={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ImageIcon sx={{ color: CLAY.warmGrey, fontSize: 24 }} /></Box>}
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography fontWeight={700} noWrap sx={{ color: CLAY.maroon }}>{banner.title}</Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                  <Chip label={`CTA: ${banner.cta}`} size="small" sx={{ bgcolor: `${CLAY.gold}15`, color: CLAY.maroon, fontSize: '0.68rem', fontWeight: 600 }} />
                  <Chip label={`Priority: ${banner.priority}`} size="small" sx={{ bgcolor: `${CLAY.indigo}12`, color: CLAY.indigo, fontSize: '0.68rem', fontWeight: 600 }} />
                </Box>
              </Box>
              <Chip label={banner.active ? 'Active' : 'Inactive'} size="small" sx={{ bgcolor: banner.active ? '#E8F5E9' : '#FFEBEE', color: banner.active ? '#2E7D32' : '#C62828', fontWeight: 700 }} />
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                <IconButton size="small" sx={{ borderRadius: '8px', bgcolor: `${CLAY.gold}15`, color: CLAY.maroon }}><Edit fontSize="small" /></IconButton>
                <IconButton size="small" onClick={() => setBanners(b => b.filter(x => x.id !== banner.id))} sx={{ borderRadius: '8px', bgcolor: '#FFEBEE', color: '#C62828' }}>
                  <Delete fontSize="small" />
                </IconButton>
              </Box>
            </Box>
          ))}
        </Box>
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
                  <Typography variant="caption" sx={{ color: CLAY.warmGrey }}>{section.items} items configured</Typography>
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
          <TextField label="Banner Title" fullWidth value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField label={t('landingPage.ctaText')} fullWidth value={form.cta} onChange={e => setForm(f => ({ ...f, cta: e.target.value }))} />
            <TextField label={t('landingPage.ctaLink')} fullWidth value={form.link} onChange={e => setForm(f => ({ ...f, link: e.target.value }))} />
          </Box>
          <TextField label={t('landingPage.priority')} type="number" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: Number(e.target.value) }))} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button onClick={() => setBannerDialog(false)} variant="outlined">Cancel</Button>
          <Button onClick={addBanner} variant="contained" disabled={!form.title}>Add Banner</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default LandingPage;
