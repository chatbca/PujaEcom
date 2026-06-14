import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Button, Grid, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, Switch, FormControlLabel, Chip, IconButton,
  Skeleton, Alert, Snackbar, MenuItem, Tooltip,
} from '@mui/material';
import {
  Add, Edit, Delete, Category as CatIcon, CheckCircle, Cancel,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import ClayCard from '../components/ClayCard';
import { CLAY } from '../theme/theme';

const Categories = () => {
  const { t } = useTranslation();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing]       = useState(null);
  const [deleting, setDeleting]     = useState(null);
  const [snack, setSnack]           = useState({ open: false, msg: '', severity: 'success' });

  const { control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { name: '', slug: '', description: '', parentId: '', sortOrder: 0, isActive: true },
  });

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/categories');
      setCategories(res.data.data?.categories || []);
    } catch {
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const openCreate = () => {
    setEditing(null);
    reset({ name: '', slug: '', description: '', parentId: '', sortOrder: 0, isActive: true });
    setDialogOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    reset({ name: cat.name, slug: cat.slug, description: cat.description || '', parentId: cat.parentId || '', sortOrder: cat.sortOrder || 0, isActive: cat.isActive });
    setDialogOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (editing) {
        await api.put(`/categories/${editing.id}`, data);
        setSnack({ open: true, msg: 'Category updated!', severity: 'success' });
      } else {
        await api.post('/categories', data);
        setSnack({ open: true, msg: 'Category created!', severity: 'success' });
      }
      setDialogOpen(false);
      fetchCategories();
    } catch (err) {
      setSnack({ open: true, msg: err.response?.data?.message || 'Error saving category', severity: 'error' });
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/categories/${deleting.id}`);
      setSnack({ open: true, msg: 'Category deleted!', severity: 'success' });
      setDeleting(null);
      fetchCategories();
    } catch (err) {
      setSnack({ open: true, msg: err.response?.data?.message || 'Error deleting', severity: 'error' });
    }
  };

  return (
    <Box>
      <PageHeader
        title={t('categories.title')}
        subtitle={t('categories.subtitle')}
        icon={<CatIcon />}
        actions={
          <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
            {t('categories.newCategory')}
          </Button>
        }
      />

      {/* Category Tiles Grid */}
      <Grid container spacing={2.5}>
        {loading
          ? Array(8).fill(0).map((_, i) => (
              <Grid key={i} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 0 }} />
              </Grid>
            ))
          : categories.length === 0
          ? (
              <Grid size={12}>
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <CatIcon sx={{ fontSize: 48, color: CLAY.warmGrey }} />
                  <Typography variant="h5" sx={{ color: CLAY.warmGrey, mt: 2 }}>{t('categories.noCategories')}</Typography>
                  <Button variant="contained" sx={{ mt: 2 }} onClick={openCreate}>{t('categories.newCategory')}</Button>
                </Box>
              </Grid>
            )
          : categories.map((cat) => (
              <Grid key={cat.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <ClayCard sx={{ p: 3, height: '100%', position: 'relative', borderRadius: 0 }} hover>
                  {/* Status badge */}
                  <Box sx={{ position: 'absolute', top: 16, right: 16 }}>
                    <Chip
                      size="small"
                      label={cat.isActive ? t('common.active') : t('common.inactive')}
                      icon={cat.isActive ? <CheckCircle sx={{ fontSize: '14px !important' }} /> : <Cancel sx={{ fontSize: '14px !important' }} />}
                      sx={{
                        bgcolor: cat.isActive ? '#E8F5E9' : '#FFEBEE',
                        color: cat.isActive ? '#2E7D32' : '#C62828',
                        fontWeight: 700,
                        fontSize: '0.7rem',
                        borderRadius: 0,
                      }}
                    />
                  </Box>

                  {/* Icon */}
                  <Box sx={{
                    width: 60, height: 60, borderRadius: 0, mb: 2,
                    background: CLAY.goldPale || '#FFFDE7',
                    border: `1px solid rgba(253,192,45,0.15)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: CLAY.gold,
                  }}>
                    {cat.image ? (
                      <img src={cat.image} alt={cat.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }} />
                    ) : <CatIcon sx={{ fontSize: 28 }} />}
                  </Box>

                  <Typography variant="h5" fontWeight={700} sx={{ color: CLAY.maroon, mb: 0.5 }} noWrap>
                    {cat.name}
                  </Typography>
                  {cat.description && (
                    <Typography variant="caption" sx={{ color: CLAY.warmGrey, display: 'block', mb: 1 }} noWrap>
                      {cat.description}
                    </Typography>
                  )}
                  {cat.parentId && (
                    <Chip label="Sub-category" size="small" sx={{ mb: 1, bgcolor: `${CLAY.indigo}15`, color: CLAY.indigo, fontWeight: 600, fontSize: '0.68rem' }} />
                  )}

                  {/* Actions */}
                  <Box sx={{ display: 'flex', gap: 1, mt: 1.5 }}>
                    <IconButton size="small" onClick={() => openEdit(cat)} sx={{ borderRadius: '10px', bgcolor: `${CLAY.gold}15`, color: CLAY.maroon, '&:hover': { bgcolor: `${CLAY.gold}25` } }}>
                      <Edit fontSize="small" />
                    </IconButton>
                    <IconButton size="small" onClick={() => setDeleting(cat)} sx={{ borderRadius: '10px', bgcolor: '#FFEBEE', color: '#C62828', '&:hover': { bgcolor: '#FFCDD2' } }}>
                      <Delete fontSize="small" />
                    </IconButton>
                  </Box>
                </ClayCard>
              </Grid>
            ))}
      </Grid>

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontFamily: '"Cinzel", serif', color: CLAY.maroon, pb: 1 }}>
          {editing ? t('categories.editCategory') : t('categories.newCategory')}
        </DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2 }}>
            <Controller name="name" control={control} rules={{ required: 'Name is required' }}
              render={({ field }) => (
                <TextField {...field} label={t('categories.name')} fullWidth error={!!errors.name} helperText={errors.name?.message} />
              )}
            />
            <Controller name="slug" control={control}
              render={({ field }) => (
                <TextField {...field} label={t('categories.slug')} fullWidth placeholder="auto-generated from name" />
              )}
            />
            <Controller name="description" control={control}
              render={({ field }) => (
                <TextField {...field} label={t('categories.description')} fullWidth multiline rows={2} />
              )}
            />
            <Controller name="parentId" control={control}
              render={({ field }) => (
                <TextField {...field} label={t('categories.parentCategory')} fullWidth select>
                  <MenuItem value="">None (Top-level)</MenuItem>
                  {categories.filter(c => !editing || c.id !== editing.id).map(c => (
                    <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
                  ))}
                </TextField>
              )}
            />
            <Controller name="sortOrder" control={control}
              render={({ field }) => (
                <TextField {...field} label={t('categories.sortOrder')} type="number" fullWidth />
              )}
            />
            <Controller name="isActive" control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Switch {...field} checked={field.value} sx={{ '& .MuiSwitch-thumb': { bgcolor: field.value ? CLAY.gold : '' } }} />}
                  label={t('categories.active')}
                />
              )}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
            <Button onClick={() => setDialogOpen(false)} variant="outlined">{t('common.cancel')}</Button>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? t('common.loading') : t('common.save')}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={!!deleting} onClose={() => setDeleting(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ color: '#C62828' }}>Delete Category?</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete <strong>{deleting?.name}</strong>? This action cannot be undone.</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button onClick={() => setDeleting(null)} variant="outlined">{t('common.cancel')}</Button>
          <Button onClick={handleDelete} variant="contained" color="error">{t('common.delete')}</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={snack.severity} variant="filled" sx={{ borderRadius: '16px' }}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
};

export default Categories;
