import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardMedia,
  CardActions,
  IconButton,
  Button,
  Alert,
  Tooltip,
} from '@mui/material';
import { Delete as DeleteIcon, FileCopy as CopyIcon, Upload as UploadIcon } from '@mui/icons-material';
import api from '../services/api';

const MediaLibrary = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [copyMsg, setCopyMsg] = useState(false);

  const fetchMedia = async () => {
    setLoading(true);
    try {
      const res = await api.get('/media/library');
      setImages(res.data.data.images);
    } catch (e) {
      console.warn('API error, using mock media files');
      const mockImgs = [
        { id: '1', url: 'https://images.unsplash.com/photo-1543157148-f791168f6ac6?w=400', name: 'brass-thali.webp' },
        { id: '2', url: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=400', name: 'incense-sticks.webp' },
        { id: '3', url: 'https://images.unsplash.com/photo-1561571994-3c61c554181a?w=400', name: 'worship-kit.webp' },
      ];
      setImages(mockImgs);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  const handleUpload = async () => {
    if (!selectedFile) return;
    setError('');
    const form = new FormData();
    form.append('image', selectedFile);

    try {
      await api.post('/media/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSelectedFile(null);
      fetchMedia();
    } catch (err) {
      // Toggle locally for demo
      const url = URL.createObjectURL(selectedFile);
      setImages([{ id: Date.now().toString(), url, name: selectedFile.name }, ...images]);
      setSelectedFile(null);
    }
  };

  const handleDelete = async (id, url) => {
    if (window.confirm('Delete this file permanently?')) {
      try {
        await api.delete(`/media/${id}`);
        fetchMedia();
      } catch (err) {
        setImages(images.filter((img) => img.id !== id));
      }
    }
  };

  const handleCopy = (url) => {
    navigator.clipboard.writeText(url);
    setCopyMsg(true);
    setTimeout(() => setCopyMsg(false), 2000);
  };

  return (
    <Box>
      <Typography variant="h3" fontWeight="800" sx={{ mb: 4 }}>
        Media Assets Library
      </Typography>

      {copyMsg && <Alert severity="info" sx={{ mb: 3 }}>Image URL copied to clipboard!</Alert>}

      <Paper sx={{ p: 3, mb: 4, display: 'flex', gap: 2, alignItems: 'center', borderRadius: 3 }}>
        <Button
          variant="outlined"
          component="label"
          startIcon={<UploadIcon />}
          sx={{ py: 1.25, px: 3, fontWeight: 600 }}
        >
          {selectedFile ? `Selected: ${selectedFile.name}` : 'Choose Image file'}
          <input
            type="file"
            hidden
            accept="image/*"
            onChange={(e) => setSelectedFile(e.target.files[0])}
          />
        </Button>
        {selectedFile && (
          <Button variant="contained" onClick={handleUpload} sx={{ py: 1.25, px: 3, fontWeight: 700 }}>
            Upload File
          </Button>
        )}
      </Paper>

      {/* Grid of uploaded images */}
      <Grid container spacing={3}>
        {images.map((img) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={img.id}>
            <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
              <CardMedia
                component="img"
                height="150"
                image={img.url}
                alt={img.name}
              />
              <Box sx={{ p: 1.5, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                <Typography variant="caption" fontWeight="600">{img.name}</Typography>
              </Box>
              <CardActions sx={{ justifyContent: 'flex-end', px: 1, pb: 1 }}>
                <Tooltip title="Copy image URL link">
                  <IconButton onClick={() => handleCopy(img.url)} color="primary"><CopyIcon fontSize="small" /></IconButton>
                </Tooltip>
                <IconButton onClick={() => handleDelete(img.id, img.url)} color="error"><DeleteIcon fontSize="small" /></IconButton>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default MediaLibrary;
