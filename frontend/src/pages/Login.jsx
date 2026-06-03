import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Checkbox,
  FormControlLabel,
  InputAdornment,
  IconButton,
  Alert,
  Paper,
  Chip,
} from '@mui/material';
import { Visibility, VisibilityOff, LockOutlined, EmailOutlined } from '@mui/icons-material';
import { useAuthStore } from '../store/authStore';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(1, 'Password is required').min(6, 'Password must be at least 6 characters'),
});

const Login = () => {
  const { login, error: authError } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [formError, setFormError] = useState('');

  const from = location.state?.from?.pathname || '/';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data) => {
    setFormError('');
    try {
      await login(data.email, data.password, rememberMe);
      navigate(from, { replace: true });
    } catch (err) {
      setFormError(err.message || 'Failed to authenticate');
    }
  };

  const handleFillAdmin = () => {
    setValue('email', 'admin@pujaapp.com');
    setValue('password', 'Admin@123');
  };

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #4169E1 0%, #833AB4 100%)',
        p: 2,
      }}
    >
      <Card sx={{ maxWidth: 440, width: '100%', borderRadius: 4, boxShadow: 24 }}>
        <CardContent sx={{ p: 4 }}>
          {/* Logo Title */}
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
            <Typography variant="h3" color="primary" fontWeight="900" sx={{ mb: 1 }}>
              🕉️ PujaEcom
            </Typography>
            <Typography variant="body2" color="text.secondary" align="center">
              Sign in to platform management console
            </Typography>
          </Box>

          {/* Error Banner */}
          {(formError || authError) && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {formError || authError}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <TextField
              {...register('email')}
              label="Email Address"
              fullWidth
              margin="normal"
              error={!!errors.email}
              helperText={errors.email?.message}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailOutlined color="action" />
                    </InputAdornment>
                  ),
                }
              }}
            />

            <TextField
              {...register('password')}
              label="Password"
              type={showPassword ? 'text' : 'password'}
              fullWidth
              margin="normal"
              error={!!errors.password}
              helperText={errors.password?.message}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlined color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }
              }}
            />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2, mb: 3 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    color="primary"
                  />
                }
                label={<Typography variant="body2">Remember Me</Typography>}
              />
              <Typography
                variant="body2"
                color="primary"
                sx={{ cursor: 'pointer', fontWeight: 600 }}
              >
                Forgot Password?
              </Typography>
            </Box>

            <Button
              type="submit"
              variant="contained"
              color="primary"
              fullWidth
              size="large"
              disabled={isSubmitting}
              sx={{ py: 1.5, fontSize: '1rem', fontWeight: 700 }}
            >
              {isSubmitting ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>

          {/* Quick-Seed Dev Tool */}
          <Paper 
            variant="outlined" 
            sx={{ mt: 4, p: 2, borderRadius: 2, bgcolor: 'background.default', textAlign: 'center' }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
              DEVELOPER QUICK SEED CREDENTIALS
            </Typography>
            <Chip 
              label="Use Admin Credentials" 
              onClick={handleFillAdmin} 
              color="secondary" 
              variant="outlined" 
              clickable 
              sx={{ fontWeight: 600 }}
            />
          </Paper>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Login;
