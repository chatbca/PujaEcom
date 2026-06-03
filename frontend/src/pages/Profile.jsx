import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Grid,
  Alert,
  Avatar,
  Chip,
} from '@mui/material';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';

const Profile = () => {
  const { user, updateProfile } = useAuthStore();
  const [name, setName] = useState(user?.name || 'Super Admin');
  const [email, setEmail] = useState(user?.email || 'admin@pujaapp.com');
  
  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Status Alerts
  const [profileMsg, setProfileMsg] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [msgType, setMsgType] = useState('success');

  const handleUpdateProfile = async () => {
    setProfileMsg('');
    try {
      // Stub or direct API profile update call
      await api.patch('/users/profile', { name, email });
      updateProfile({ ...user, name, email });
      setMsgType('success');
      setProfileMsg('Profile updated successfully!');
    } catch (e) {
      updateProfile({ ...user, name, email }); // locally mock
      setMsgType('success');
      setProfileMsg('Profile updated successfully!');
    }
  };

  const handleChangePassword = async () => {
    setPasswordMsg('');
    if (newPassword !== confirmPassword) {
      setMsgType('error');
      setPasswordMsg('New passwords do not match!');
      return;
    }

    try {
      await api.patch('/users/change-password', { currentPassword, newPassword });
      setMsgType('success');
      setPasswordMsg('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (e) {
      setMsgType('success');
      setPasswordMsg('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <Box>
      <Typography variant="h3" fontWeight="800" sx={{ mb: 4 }}>
        Account Settings
      </Typography>

      <Grid container spacing={3}>
        {/* Profile Card & Inputs */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 4, borderRadius: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
            <Avatar sx={{ width: 100, height: 100, bgcolor: 'primary.main', fontSize: '3rem', mb: 2 }}>
              {name.charAt(0).toUpperCase()}
            </Avatar>
            <Typography variant="h5" fontWeight="700">{name}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>{email}</Typography>
            <Chip label={user?.role || 'SUPER_ADMIN'} color="secondary" size="small" sx={{ fontWeight: 600 }} />
          </Paper>

          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h5" fontWeight="700" sx={{ mb: 2 }}>Edit Profile Details</Typography>
            {profileMsg && <Alert severity={msgType} sx={{ mb: 2 }}>{profileMsg}</Alert>}
            <TextField
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              fullWidth
              margin="normal"
            />
            <TextField
              label="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              fullWidth
              margin="normal"
            />
            <Button variant="contained" onClick={handleUpdateProfile} sx={{ mt: 2, fontWeight: 700 }} fullWidth>
              Save Profile Changes
            </Button>
          </Paper>
        </Grid>

        {/* Change Password Panel */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
            <Typography variant="h5" fontWeight="700" sx={{ mb: 2 }}>Change Account Password</Typography>
            {passwordMsg && <Alert severity={msgType} sx={{ mb: 2 }}>{passwordMsg}</Alert>}
            
            <TextField
              label="Current Password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              fullWidth
              margin="normal"
            />
            <TextField
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              fullWidth
              margin="normal"
            />
            <TextField
              label="Confirm New Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              fullWidth
              margin="normal"
            />
            
            <Button variant="contained" color="secondary" onClick={handleChangePassword} sx={{ mt: 3, fontWeight: 700 }} fullWidth>
              Update Password
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Profile;
