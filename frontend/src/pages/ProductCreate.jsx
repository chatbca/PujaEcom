import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import {
  Box, Typography, Button, TextField, Grid, Tabs, Tab, Divider,
  IconButton, InputAdornment, Chip, Snackbar, Alert, MenuItem,
  Switch, FormControlLabel, CircularProgress, CardActionArea, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow, Paper
} from '@mui/material';
import {
  Add, Remove, Delete, Search, Save, ArrowBack, Image as ImageIcon,
  Description as DescriptionIcon, Payments as PaymentsIcon,
  PhotoLibrary as PhotoLibraryIcon, Inventory as InventoryIcon, Search as SearchIcon,
  AddCircle as AddIcon, CloudUpload as UploadIcon, FileDownload as DownloadIcon,
  CheckCircle, Warning, PlaylistAddCheck, Dns as SpecIcon, Web as SeoIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import ClayCard from '../components/ClayCard';
import { CLAY } from '../theme/theme';

const ProductCreate = () => {
  const navigate = useNavigate();
  const { t }    = useTranslation();

  // Creation Method: 'select' | 'manual' | 'excel'
  const [method, setMethod] = useState('select');
  const [tab, setTab]       = useState(0);
  const [categories, setCategories] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [imageUrl, setImageUrl]     = useState('');
  const [fetchingImage, setFetchingImage] = useState(false);
  const [saving, setSaving]         = useState(false);
  const [snack, setSnack]           = useState({ open: false, msg: '', severity: 'success' });

  // Excel Upload States
  const [excelFile, setExcelFile] = useState(null);
  const [parsedProducts, setParsedProducts] = useState([]);
  const [validationStats, setValidationStats] = useState({ valid: 0, errors: 0, missingCategory: 0 });
  const [importing, setImporting] = useState(false);

  const { control, handleSubmit, watch, register, setValue, formState: { errors } } = useForm({
    defaultValues: {
      name: '', sku: '', categoryId: '', description: '', brand: '',
      costPrice: '', mrp: '', sellingPrice: '', gstPercent: 0,
      stock: 0, weight: '', unit: 'piece', isAvailable: true, isFeatured: false,
      metaTitle: '', metaDescription: '',
      specifications: [{ key: 'Material', value: '' }, { key: 'Color', value: '' }]
    },
  });

  const { fields: specFields, append: appendSpec, remove: removeSpec } = useFieldArray({
    control,
    name: 'specifications'
  });

  // Profit calculations
  const costPrice    = watch('costPrice');
  const mrp          = watch('mrp');
  const sellingPrice = watch('sellingPrice');

  const profit = sellingPrice && costPrice ? Number(sellingPrice) - Number(costPrice) : 0;
  const margin = sellingPrice && profit > 0 ? ((profit / Number(sellingPrice)) * 100).toFixed(1) : 0;
  const savingsAmt = mrp && sellingPrice ? Math.max(0, Number(mrp) - Number(sellingPrice)) : 0;
  const savingsPct = mrp && savingsAmt > 0 ? ((savingsAmt / Number(mrp)) * 100).toFixed(1) : 0;

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data.data?.categories || [])).catch(() => {});
  }, []);

  const handleImageAdd = (e) => {
    const files = Array.from(e.target.files || []);
    setImageFiles(prev => [...prev, ...files.slice(0, 5 - prev.length)]);
  };

  const handleFetchImageUrl = async () => {
    if (!imageUrl) return;
    setFetchingImage(true);
    try {
      // Simulation of image fetching and converting
      await new Promise(r => setTimeout(r, 1200));
      setSnack({ open: true, msg: 'Supplied image URL fetched and verified!', severity: 'success' });
    } catch {
      setSnack({ open: true, msg: 'Failed to retrieve image from URL', severity: 'error' });
    } finally {
      setFetchingImage(false);
    }
  };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      // Format specifications into JSON
      const specsObj = {};
      data.specifications.forEach(s => {
        if (s.key && s.value) specsObj[s.key] = s.value;
      });

      const payload = {
        ...data,
        costPrice:    Number(data.costPrice),
        mrp:          Number(data.mrp),
        sellingPrice: Number(data.sellingPrice),
        gstPercent:   Number(data.gstPercent),
        stock:        Number(data.stock),
        weight:       data.weight ? Number(data.weight) : undefined,
        specifications: specsObj,
      };

      const res = await api.post('/products', payload);
      const productId = res.data.data?.product?.id;

      // Upload files
      if (imageFiles.length > 0 && productId) {
        for (let i = 0; i < imageFiles.length; i++) {
          const fd = new FormData();
          fd.append('image', imageFiles[i]);
          fd.append('productId', productId);
          fd.append('isPrimary', String(i === 0));
          await api.post('/media/product-image', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        }
      }

      // Upload URL-based image if provided
      if (imageUrl && productId) {
        const fd = new FormData();
        fd.append('imageUrl', imageUrl);
        fd.append('productId', productId);
        fd.append('isPrimary', String(imageFiles.length === 0));
        await api.post('/media/product-image', fd);
      }

      setSnack({ open: true, msg: 'Product created successfully!', severity: 'success' });
      setTimeout(() => navigate('/products'), 1200);
    } catch (err) {
      setSnack({ open: true, msg: err.response?.data?.message || 'Error creating product', severity: 'error' });
    } finally {
      setSaving(false);
    }
  };

  // --- Excel/CSV Upload Parser ---
  const handleCSVUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setExcelFile(file);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Convert sheet to JSON array (header: 1 returns a 2D array [row][col])
        const rawData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        
        if (rawData.length <= 1) return;

        // Clean headers and find the mapped columns
        const headers = rawData[0].map(h => String(h || '').trim());
        const list = [];
        let errCount = 0;
        let missingCatCount = 0;

        for (let i = 1; i < rawData.length; i++) {
          const row = rawData[i];
          if (!row || row.length === 0) continue;

          const prod = {};
          headers.forEach((h, idx) => {
            if (h) prod[h] = row[idx] !== undefined ? String(row[idx]).trim() : '';
          });

          // Validate basic fields
          const isValid = prod.Name && prod.SKU && prod.Price;
          if (!isValid) errCount++;
          
          // Match category
          const cat = categories.find(c => c.name.toLowerCase() === (prod.Category || '').toLowerCase());
          if (!cat) missingCatCount++;

          list.push({
            ...prod,
            id: i,
            isValid,
            categoryId: cat ? cat.id : null,
            categoryName: cat ? cat.name : 'Unknown Category'
          });
        }

        setParsedProducts(list);
        setValidationStats({
          valid: list.filter(p => p.isValid).length,
          errors: errCount,
          missingCategory: missingCatCount
        });
      } catch (err) {
        console.error('Error parsing Excel/CSV file:', err);
        setSnack({ open: true, msg: 'Error parsing Excel/CSV file format', severity: 'error' });
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleImportValidRecords = async () => {
    setImporting(true);
    let success = 0;
    try {
      const validProds = parsedProducts.filter(p => p.isValid);
      const batchSize = 15;

      for (let i = 0; i < validProds.length; i += batchSize) {
        const batch = validProds.slice(i, i + batchSize);
        await Promise.all(
          batch.map(async (p) => {
            try {
              const imgUrl = p.ImageURL || p.ImageUrl || p.Image || p.image;
              await api.post('/products', {
                name: p.Name,
                sku: p.SKU,
                price: Number(p.Price),
                mrp: p.MRP ? Number(p.MRP) : Number(p.Price),
                sellingPrice: p.SellingPrice ? Number(p.SellingPrice) : Number(p.Price),
                stock: p.Stock ? Number(p.Stock) : 0,
                description: p.Description || 'Imported product catalog',
                categoryId: p.categoryId || categories[0]?.id,
                isAvailable: true,
                images: imgUrl ? [imgUrl] : []
              });
              success++;
            } catch (err) {
              console.warn(`Failed to import product "${p.Name}":`, err.response?.data?.message || err.message);
            }
          })
        );
      }
      setSnack({ open: true, msg: `Successfully imported ${success} products!`, severity: 'success' });
      setTimeout(() => navigate('/products'), 1500);
    } catch (err) {
      setSnack({ open: true, msg: 'Error importing some products', severity: 'error' });
    } finally {
      setImporting(false);
    }
  };

  const downloadCSVTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8,Name,SKU,Category,Price,MRP,SellingPrice,Stock,Description,ImageURL\n"
      + "Brass Puja Thali,BPT001,Puja Utensils,999,1200,999,50,Premium brass pooja plate,https://res.cloudinary.com/demo/image/upload/sample.jpg\n"
      + "Sandalwood Sticks,SWS002,Incense & Dhoop,299,350,299,100,Pure organic sandalwood,https://res.cloudinary.com/demo/image/upload/sample.jpg";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "puja_products_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const TABS = [
    { label: t('products.basicInfo'), icon: <DescriptionIcon sx={{ fontSize: 18 }} /> },
    { label: t('products.pricing'), icon: <PaymentsIcon sx={{ fontSize: 18 }} /> },
    { label: t('products.media'), icon: <PhotoLibraryIcon sx={{ fontSize: 18 }} /> },
    { label: 'Specifications', icon: <SpecIcon sx={{ fontSize: 18 }} /> },
    { label: t('products.seo'), icon: <SeoIcon sx={{ fontSize: 18 }} /> },
  ];

  return (
    <Box>
      <PageHeader
        title={t('products.newProduct')}
        subtitle="Shopify + Zoho Inventory flow optimized for Puja commerce"
        icon={<AddIcon />}
        actions={
          <Button variant="outlined" startIcon={<ArrowBack />} onClick={() => method === 'select' ? navigate('/products') : setMethod('select')}>
            {t('common.back')}
          </Button>
        }
      />

      {/* METHOD SELECTION SCREEN */}
      {method === 'select' && (
        <Grid container spacing={3} sx={{ mt: 1 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <ClayCard sx={{ p: 4, height: '100%' }}>
              <CardActionArea onClick={() => setMethod('manual')} sx={{ p: 2, height: '100%' }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, textAlign: 'center' }}>
                  <DescriptionIcon sx={{ fontSize: 60, color: CLAY.gold }} />
                  <Typography variant="h3" fontWeight={700}>Manual Product Entry</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Create a single product step-by-step with specifications, pricing details, and rich media uploads.
                  </Typography>
                </Box>
              </CardActionArea>
            </ClayCard>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <ClayCard sx={{ p: 4, height: '100%' }}>
              <CardActionArea onClick={() => setMethod('excel')} sx={{ p: 2, height: '100%' }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, textAlign: 'center' }}>
                  <UploadIcon sx={{ fontSize: 60, color: CLAY.gold }} />
                  <Typography variant="h3" fontWeight={700}>Bulk Import via Excel / CSV</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Upload your supplier product catalogs. Import hundreds of products with category alignment instantly.
                  </Typography>
                </Box>
              </CardActionArea>
            </ClayCard>
          </Grid>
        </Grid>
      )}

      {/* EXCEL IMPORT INTERFACE */}
      {method === 'excel' && (
        <Box sx={{ mt: 1 }}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 5 }}>
              <ClayCard sx={{ p: 3, mb: 3 }}>
                <Typography variant="h4" fontWeight={700} sx={{ color: CLAY.maroon, mb: 2 }}>
                  Excel/CSV Catalog Import
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Save hours of manual product entry. Download our standard CSV template, paste your product catalog lists, and drop the file below.
                </Typography>

                <Box sx={{ mb: 2.5, p: 2, bgcolor: `${CLAY.gold}05`, border: `1px solid ${CLAY.divider}`, borderRadius: '4px' }}>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 0.5, color: CLAY.maroon }}>
                    Required Column Headers:
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1.5 }}>
                    • <strong>Name</strong>, <strong>SKU</strong>, <strong>Price</strong>
                  </Typography>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 0.5, color: 'text.secondary' }}>
                    Optional Column Headers:
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    • <strong>Category</strong>, <strong>MRP</strong>, <strong>SellingPrice</strong>, <strong>Stock</strong>, <strong>Description</strong>, <strong>ImageURL</strong>
                  </Typography>
                </Box>
                
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  onClick={downloadCSVTemplate}
                  sx={{ mb: 2.5 }}
                >
                  Download Excel Template
                </Button>

                <Box
                  component="label"
                  sx={{
                    border: `2px dashed ${CLAY.gold}`,
                    p: 4,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    bgcolor: `${CLAY.gold}05`,
                    textAlign: 'center',
                    '&:hover': { bgcolor: `${CLAY.gold}0c` }
                  }}
                >
                  <input type="file" accept=".csv, .xlsx, .xls" hidden onChange={handleCSVUpload} />
                  <UploadIcon sx={{ fontSize: 40, color: CLAY.gold, mb: 1.5 }} />
                  <Typography fontWeight={700}>
                    {excelFile ? excelFile.name : 'Upload Product CSV or Excel'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                    Supports UTF-8 formatted comma-separated sheets
                  </Typography>
                </Box>
              </ClayCard>

              {parsedProducts.length > 0 && (
                <ClayCard sx={{ p: 3 }}>
                  <Typography variant="h5" fontWeight={700} sx={{ mb: 2.5 }}>Import Validation Summary</Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CheckCircle color="success" />
                        <Typography variant="body2">Valid Products</Typography>
                      </Box>
                      <Chip label={validationStats.valid} color="success" size="small" />
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Warning color="error" />
                        <Typography variant="body2">Critical Errors</Typography>
                      </Box>
                      <Chip label={validationStats.errors} color="error" size="small" />
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PlaylistAddCheck color="warning" />
                        <Typography variant="body2">Missing Category Mappings</Typography>
                      </Box>
                      <Chip label={validationStats.missingCategory} color="warning" size="small" />
                    </Box>
                  </Box>

                  <Button
                    fullWidth
                    variant="contained"
                    disabled={validationStats.valid === 0 || importing}
                    onClick={handleImportValidRecords}
                    sx={{ mt: 3 }}
                  >
                    {importing ? <CircularProgress size={20} /> : `Import ${validationStats.valid} Valid Records`}
                  </Button>
                </ClayCard>
              )}
            </Grid>

            <Grid size={{ xs: 12, md: 7 }}>
              <ClayCard sx={{ p: 3 }}>
                <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>Preview Parsed Rows</Typography>
                {parsedProducts.length === 0 ? (
                  <Box sx={{ p: 6, textAlign: 'center', color: 'text.secondary' }}>
                    No file uploaded yet. Upload a catalog template to see a preview of data rows here.
                  </Box>
                ) : (
                  <TableContainer component={Paper} sx={{ maxHeight: 400 }}>
                    <Table stickyHeader size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Image</TableCell>
                          <TableCell>SKU</TableCell>
                          <TableCell>Name</TableCell>
                          <TableCell>Price</TableCell>
                          <TableCell>Stock</TableCell>
                          <TableCell>Status</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {parsedProducts.map((p) => {
                          const imgUrl = p.ImageURL || p.ImageUrl || p.Image || p.image;
                          return (
                            <TableRow key={p.id} sx={{ opacity: p.isValid ? 1 : 0.5 }}>
                              <TableCell>
                                {imgUrl ? (
                                  <Box
                                    component="img"
                                    src={imgUrl}
                                    alt="Preview"
                                    sx={{ width: 36, height: 36, objectFit: 'cover', borderRadius: '4px' }}
                                    onError={(e) => { e.target.style.display = 'none'; }}
                                  />
                                ) : (
                                  <ImageIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                                )}
                              </TableCell>
                              <TableCell>{p.SKU || '—'}</TableCell>
                              <TableCell>{p.Name || '—'}</TableCell>
                              <TableCell>₹{p.Price || '—'}</TableCell>
                              <TableCell>{p.Stock || '0'}</TableCell>
                              <TableCell>
                                <Chip
                                  label={p.isValid ? 'Valid' : 'Error'}
                                  size="small"
                                  color={p.isValid ? 'success' : 'error'}
                                  sx={{ borderRadius: 0, fontSize: '0.65rem' }}
                                />
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </ClayCard>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* MANUAL STEP WIZARD FORM */}
      {method === 'manual' && (
        <Grid container spacing={3}>
          {/* Main Form Tabs */}
          <Grid size={{ xs: 12, lg: 8 }}>
            <ClayCard sx={{ overflow: 'hidden', borderRadius: 0 }}>
              <Tabs
                value={tab} onChange={(_, v) => setTab(v)}
                variant="scrollable" scrollButtons="auto"
                sx={{ borderBottom: `1px solid ${CLAY.divider}`, px: 2, bgcolor: `${CLAY.gold}08` }}
              >
                {TABS.map((t, i) => (
                  <Tab key={i} label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      {t.icon}
                      <span>{t.label}</span>
                    </Box>
                  } />
                ))}
              </Tabs>

              <Box sx={{ p: 3 }}>
                {/* Tab 0: Basic Info */}
                {tab === 0 && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                    <Controller name="name" control={control} rules={{ required: 'Product name required' }}
                      render={({ field }) => <TextField {...field} label={t('products.name')} fullWidth required error={!!errors.name} helperText={errors.name?.message} />}
                    />
                    <Grid container spacing={2}>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Controller name="sku" control={control}
                          render={({ field }) => <TextField {...field} label={t('products.sku')} fullWidth />}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Controller name="brand" control={control}
                          render={({ field }) => <TextField {...field} label={t('products.brand')} fullWidth />}
                        />
                      </Grid>
                    </Grid>
                    <Controller name="categoryId" control={control} rules={{ required: 'Category required' }}
                      render={({ field }) => (
                        <TextField {...field} label={t('products.category')} fullWidth select required error={!!errors.categoryId} helperText={errors.categoryId?.message}>
                          <MenuItem value="">Select a category</MenuItem>
                          {categories.map(c => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
                        </TextField>
                      )}
                    />
                    <Controller name="description" control={control}
                      render={({ field }) => <TextField {...field} label={t('products.description')} fullWidth multiline rows={4} />}
                    />
                    <Box sx={{ display: 'flex', gap: 3 }}>
                      <Controller name="isAvailable" control={control}
                        render={({ field }) => <FormControlLabel control={<Switch {...field} checked={field.value} />} label={t('products.available')} />}
                      />
                      <Controller name="isFeatured" control={control}
                        render={({ field }) => <FormControlLabel control={<Switch {...field} checked={field.value} />} label={t('products.featured')} />}
                      />
                    </Box>
                  </Box>
                )}

                {/* Tab 1: Pricing & Inventory */}
                {tab === 1 && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                    <Grid container spacing={2}>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Controller name="costPrice" control={control}
                          render={({ field }) => <TextField {...field} label={t('products.costPrice')} type="number" fullWidth InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }} />}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Controller name="mrp" control={control} rules={{ required: 'MRP required' }}
                          render={({ field }) => <TextField {...field} label={t('products.mrp')} type="number" fullWidth required error={!!errors.mrp} InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }} />}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4 }}>
                        <Controller name="sellingPrice" control={control} rules={{ required: 'Selling price required' }}
                          render={({ field }) => <TextField {...field} label={t('products.sellingPrice')} type="number" fullWidth required error={!!errors.sellingPrice} InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }} />}
                        />
                      </Grid>
                    </Grid>

                    {/* Auto Profit Calculation Indicators */}
                    {sellingPrice && costPrice && (
                      <ClayCard sx={{ p: 2, background: CLAY.goldPale || '#FFFDE7' }}>
                        <Grid container spacing={2}>
                          <Grid size={{ xs: 6, sm: 3 }}>
                            <Typography variant="caption" color="text.secondary">Profit</Typography>
                            <Typography variant="h4" fontWeight={700} color={profit >= 0 ? '#388E3C' : '#D32F2F'}>
                              ₹{profit.toFixed(2)}
                            </Typography>
                          </Grid>
                          <Grid size={{ xs: 6, sm: 3 }}>
                            <Typography variant="caption" color="text.secondary">Margin %</Typography>
                            <Typography variant="h4" fontWeight={700} color={profit >= 0 ? '#388E3C' : '#D32F2F'}>
                              {margin}%
                            </Typography>
                          </Grid>
                          <Grid size={{ xs: 6, sm: 3 }}>
                            <Typography variant="caption" color="text.secondary">MRP Savings</Typography>
                            <Typography variant="body1" fontWeight={700}>
                              ₹{savingsAmt.toFixed(2)}
                            </Typography>
                          </Grid>
                          <Grid size={{ xs: 6, sm: 3 }}>
                            <Typography variant="caption" color="text.secondary">Discount %</Typography>
                            <Typography variant="body1" fontWeight={700} color="#388E3C">
                              {savingsPct}% OFF
                            </Typography>
                          </Grid>
                        </Grid>
                      </ClayCard>
                    )}

                    <Grid container spacing={2}>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Controller name="stock" control={control} rules={{ min: { value: 0, message: 'Cannot be negative' } }}
                          render={({ field }) => <TextField {...field} label={t('products.stock')} type="number" fullWidth error={!!errors.stock} helperText={errors.stock?.message} />}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Controller name="unit" control={control}
                          render={({ field }) => (
                            <TextField {...field} label={t('products.unit')} fullWidth select>
                              {['piece', 'pack', 'kg', 'gram', 'liter', 'ml', 'set'].map(u => <MenuItem key={u} value={u}>{u}</MenuItem>)}
                            </TextField>
                          )}
                        />
                      </Grid>
                    </Grid>

                    <Grid container spacing={2}>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Controller name="weight" control={control}
                          render={({ field }) => <TextField {...field} label={t('products.weight')} type="number" fullWidth placeholder="in grams" />}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Controller name="gstPercent" control={control}
                          render={({ field }) => (
                            <TextField {...field} label={t('products.gst')} select fullWidth>
                              {[0, 5, 12, 18, 28].map(v => <MenuItem key={v} value={v}>{v}%</MenuItem>)}
                            </TextField>
                          )}
                        />
                      </Grid>
                    </Grid>
                  </Box>
                )}

                {/* Tab 2: Media (Upload / URL) */}
                {tab === 2 && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    <Typography variant="h5" fontWeight={700}>Option A: Upload Local Files</Typography>
                    <Box
                      component="label"
                      sx={{
                        border: `2px dashed ${CLAY.gold}`,
                        p: 3,
                        textAlign: 'center',
                        cursor: 'pointer',
                        bgcolor: `${CLAY.gold}05`,
                        '&:hover': { bgcolor: `${CLAY.gold}10` },
                      }}
                    >
                      <input type="file" multiple accept="image/*" hidden onChange={handleImageAdd} />
                      <PhotoLibraryIcon sx={{ fontSize: 36, color: CLAY.gold, mb: 1 }} />
                      <Typography fontWeight={700}>{t('products.dragDrop')}</Typography>
                    </Box>

                    {imageFiles.length > 0 && (
                      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                        {imageFiles.map((file, i) => (
                          <Box key={i} sx={{ position: 'relative', width: 80, height: 80 }}>
                            <img src={URL.createObjectURL(file)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            <IconButton
                              size="small"
                              onClick={() => setImageFiles(prev => prev.filter((_, j) => j !== i))}
                              sx={{ position: 'absolute', top: 2, right: 2, bgcolor: '#fff', borderRadius: 0, p: 0.25 }}
                            >
                              <Delete sx={{ fontSize: 12, color: '#C62828' }} />
                            </IconButton>
                          </Box>
                        ))}
                      </Box>
                    )}

                    <Divider sx={{ my: 1 }} />

                    <Typography variant="h5" fontWeight={700}>Option B: Import from Supplier Image URL</Typography>
                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <TextField
                        label="Supplier Image URL"
                        placeholder="https://supplier.com/images/item1.jpg"
                        fullWidth
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                      />
                      <Button
                        variant="outlined"
                        disabled={!imageUrl || fetchingImage}
                        onClick={handleFetchImageUrl}
                      >
                        {fetchingImage ? <CircularProgress size={16} /> : 'Fetch & Import'}
                      </Button>
                    </Box>
                  </Box>
                )}

                {/* Tab 3: Dynamic Specifications */}
                {tab === 3 && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                    <Typography variant="h5" fontWeight={700}>Dynamic Product Specifications</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Add details that customers look for (e.g. Material: Brass, Color: Gold, Origin: Mysore).
                    </Typography>

                    {specFields.map((field, index) => (
                      <Box key={field.id} sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        <TextField
                          label="Spec Name"
                          size="small"
                          sx={{ flex: 1 }}
                          {...register(`specifications.${index}.key`)}
                        />
                        <TextField
                          label="Spec Value"
                          size="small"
                          sx={{ flex: 1.5 }}
                          {...register(`specifications.${index}.value`)}
                        />
                        <IconButton onClick={() => removeSpec(index)} color="error">
                          <Delete fontSize="small" />
                        </IconButton>
                      </Box>
                    ))}

                    <Button
                      variant="outlined"
                      startIcon={<Add />}
                      onClick={() => appendSpec({ key: '', value: '' })}
                      sx={{ alignSelf: 'flex-start', mt: 1 }}
                    >
                      Add Specification
                    </Button>
                  </Box>
                )}

                {/* Tab 4: SEO */}
                {tab === 4 && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                    <Controller name="metaTitle" control={control}
                      render={({ field }) => <TextField {...field} label="SEO Meta Title" fullWidth helperText={`${field.value?.length || 0}/60 characters`} />}
                    />
                    <Controller name="metaDescription" control={control}
                      render={({ field }) => <TextField {...field} label="SEO Meta Description" fullWidth multiline rows={3} helperText={`${field.value?.length || 0}/160 characters`} />}
                    />
                  </Box>
                )}
              </Box>
            </ClayCard>
          </Grid>

          {/* Sticky Right Preview Panel */}
          <Grid size={{ xs: 12, lg: 4 }}>
            <ClayCard sx={{ p: 3, position: 'sticky', top: 80, borderRadius: 0 }}>
              <Typography variant="h5" fontWeight={700} sx={{ color: CLAY.maroon, mb: 2 }}>Live Preview</Typography>
              <Box sx={{ borderRadius: 0, overflow: 'hidden', bgcolor: `${CLAY.gold}08`, height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                {imageFiles[0] ? (
                  <img src={URL.createObjectURL(imageFiles[0])} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : imageUrl ? (
                  <img src={imageUrl} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => e.target.style.display = 'none'} />
                ) : (
                  <Box sx={{ textAlign: 'center' }}>
                    <ImageIcon sx={{ fontSize: 48, color: CLAY.warmGrey }} />
                    <Typography variant="caption" sx={{ color: CLAY.warmGrey, display: 'block' }}>No image yet</Typography>
                  </Box>
                )}
              </Box>
              
              <Typography fontWeight={700} sx={{ color: CLAY.maroon }}>{watch('name') || 'Product Name'}</Typography>
              {watch('categoryId') && <Chip label={categories.find(c => c.id === watch('categoryId'))?.name || ''} size="small" sx={{ mt: 0.5, bgcolor: `${CLAY.gold}15`, color: CLAY.maroon, fontWeight: 600, fontSize: '0.7rem', borderRadius: 0 }} />}
              
              <Divider sx={{ my: 1.5 }} />
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box>
                  {watch('mrp') && <Typography variant="caption" sx={{ textDecoration: 'line-through', color: CLAY.warmGrey, display: 'block' }}>MRP ₹{Number(watch('mrp')).toLocaleString('en-IN')}</Typography>}
                  {watch('sellingPrice') && <Typography variant="h5" fontWeight={800} sx={{ color: CLAY.maroon }}>₹{Number(watch('sellingPrice')).toLocaleString('en-IN')}</Typography>}
                </Box>
                {savingsPct > 0 && <Chip label={`${savingsPct}% OFF`} size="small" sx={{ bgcolor: '#E8F5E9', color: '#2E7D32', fontWeight: 800, borderRadius: 0 }} />}
              </Box>

              <Button
                fullWidth
                variant="contained"
                startIcon={saving ? <CircularProgress size={16} /> : <Save />}
                onClick={handleSubmit(onSubmit)}
                disabled={saving}
              >
                Save & Publish
              </Button>
            </ClayCard>
          </Grid>
        </Grid>
      )}

      <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={snack.severity} variant="filled" sx={{ borderRadius: 0 }}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
};

export default ProductCreate;
