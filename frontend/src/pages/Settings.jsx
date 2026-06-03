import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Grid,
  Divider,
  InputAdornment,
  Alert,
} from '@mui/material';

const Settings = () => {
  const [companyName, setCompanyName] = useState('Puja E-Commerce Pvt Ltd');
  const [gstDetails, setGstDetails] = useState('09AAACP1209A1ZH');
  const [supportEmail, setSupportEmail] = useState('support@pujaapp.com');
  const [codLimit, setCodLimit] = useState(5000);
  const [deliveryCharges, setDeliveryCharges] = useState(50);
  const [taxPercentage, setTaxPercentage] = useState(18);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <Box>
      <Typography variant="h3" fontWeight="800" sx={{ mb: 4 }}>
        Platform Settings
      </Typography>

      {saved && <Alert severity="success" sx={{ mb: 3 }}>Settings saved successfully!</Alert>}

      <Grid container spacing={3}>
        {/* Company Settings */}
        <Grid xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h5" fontWeight="700" sx={{ mb: 2 }}>Company Profile</Typography>
            <TextField
              label="Company Name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              fullWidth
              margin="normal"
            />
            <TextField
              label="GST Number"
              value={gstDetails}
              onChange={(e) => setGstDetails(e.target.value)}
              fullWidth
              margin="normal"
            />
            <TextField
              label="Customer Support Email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              fullWidth
              margin="normal"
            />
          </Paper>
        </Grid>

        {/* Transaction Fees & Cap Limits */}
        <Grid xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
            <Typography variant="h5" fontWeight="700" sx={{ mb: 2 }}>Fees & Limits</Typography>
            <TextField
              label="Cash On Delivery (COD) Limit"
              type="number"
              value={codLimit}
              onChange={(e) => setCodLimit(e.target.value)}
              fullWidth
              margin="normal"
              slotProps={{
                input: {
                  startAdornment: <InputAdornment position="start">Rs.</InputAdornment>,
                }
              }}
            />
            <TextField
              label="Standard Delivery Charges"
              type="number"
              value={deliveryCharges}
              onChange={(e) => setDeliveryCharges(e.target.value)}
              fullWidth
              margin="normal"
              slotProps={{
                input: {
                  startAdornment: <InputAdornment position="start">Rs.</InputAdornment>,
                }
              }}
            />
            <TextField
              label="GST Tax Percentage"
              type="number"
              value={taxPercentage}
              onChange={(e) => setTaxPercentage(e.target.value)}
              fullWidth
              margin="normal"
              slotProps={{
                input: {
                  endAdornment: <InputAdornment position="end">%</InputAdornment>,
                }
              }}
            />
          </Paper>
        </Grid>

        <Grid xs={12} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="contained" size="large" onClick={handleSave} sx={{ px: 4, py: 1.25, fontWeight: 700 }}>
            Save Platform Settings
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Settings;
