import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, TextField, Button, InputAdornment,
  IconButton, Alert, Checkbox, FormControlLabel,
  CircularProgress,
} from '@mui/material';
import {
  Email, Lock, Visibility, VisibilityOff, Spa as SpaIcon, Inventory as InventoryIcon, BarChart as BarChartIcon, Language as LanguageIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { useAuthStore } from '../store/authStore';
import { CLAY } from '../theme/theme';

// Decorative mandala / pattern for right panel
const MandalaSVG = () => (
  <svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%', opacity: 0.15 }}>
    {Array.from({ length: 12 }).map((_, i) => (
      <g key={i} transform={`rotate(${i * 30} 200 200)`}>
        <ellipse cx="200" cy="110" rx="18" ry="40" fill={CLAY.gold} />
        <ellipse cx="200" cy="155" rx="10" ry="20" fill={CLAY.goldLight || '#F0D060'} />
        <circle cx="200" cy="200" r="3" fill={CLAY.gold} />
      </g>
    ))}
    {[40, 70, 100, 130, 160].map((r) => (
      <circle key={r} cx="200" cy="200" r={r} fill="none" stroke={CLAY.gold} strokeWidth="0.5" />
    ))}
  </svg>
);

const Login = () => {
  const navigate     = useNavigate();
  const { login, isLoading, error } = useAuthStore();
  const [showPass, setShowPass]     = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { email: '', password: '', rememberMe: false },
  });

  const onSubmit = async ({ email, password, rememberMe }) => {
    try {
      await login(email, password, rememberMe);
      navigate('/');
    } catch {}
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: CLAY.ivory }}>
      {/* ── Left: Login Form ────────────────────────────────────────────── */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: { xs: 3, md: 6 },
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 420 }}>
          {/* Logo */}
          <Box sx={{ mb: 5, textAlign: { xs: 'center', md: 'left' } }}>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <Box sx={{
                width: 52, height: 52, borderRadius: '16px',
                background: CLAY.gold,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 26,
                boxShadow: CLAY.shadowGold,
              }}>
                <SpaIcon sx={{ color: '#FFF', fontSize: 28 }} />
              </Box>
              <Box>
                <Typography sx={{
                  fontFamily: '"Cinzel", serif',
                  fontWeight: 900,
                  fontSize: '1.5rem',
                  color: CLAY.maroon,
                  lineHeight: 1.1,
                }}>
                  PujaEcom
                </Typography>
                <Typography variant="caption" sx={{
                  fontSize: '0.65rem',
                  color: CLAY.warmGrey,
                  fontWeight: 700,
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                }}>
                  Admin Portal
                </Typography>
              </Box>
            </Box>
            <Typography variant="h2" sx={{
              fontFamily: '"Cinzel", serif',
              fontWeight: 700,
              fontSize: '1.7rem',
              color: CLAY.maroon,
              mb: 0.5,
            }}>
              Welcome Back
            </Typography>
            <Typography variant="body2" sx={{ color: CLAY.warmGrey }}>
              Sign in to your Temple Commerce Command Center
            </Typography>
          </Box>

          {/* Error Alert */}
          {error && (
            <Alert
              severity="error"
              sx={{ mb: 2.5, borderRadius: '16px', fontWeight: 500 }}
            >
              {error}
            </Alert>
          )}

          {/* Login Card */}
          <Box sx={{
            p: 4,
            borderRadius: '28px',
            boxShadow: CLAY.shadowCard,
            border: `1px solid rgba(212,175,55,0.15)`,
            bgcolor: '#fff',
          }}>
            <form onSubmit={handleSubmit(onSubmit)}>
              {/* Email */}
              <Controller
                name="email"
                control={control}
                rules={{
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' },
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Email Address"
                    fullWidth
                    error={!!errors.email}
                    helperText={errors.email?.message}
                    sx={{ mb: 2.5 }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Email sx={{ color: CLAY.warmGrey, fontSize: 20 }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />

              {/* Password */}
              <Controller
                name="password"
                control={control}
                rules={{ required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Password"
                    type={showPass ? 'text' : 'password'}
                    fullWidth
                    error={!!errors.password}
                    helperText={errors.password?.message}
                    sx={{ mb: 1 }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock sx={{ color: CLAY.warmGrey, fontSize: 20 }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowPass(!showPass)} edge="end" size="small">
                            {showPass ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />

              {/* Remember Me */}
              <Controller
                name="rememberMe"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        {...field}
                        checked={field.value}
                        size="small"
                        sx={{ color: CLAY.gold, '&.Mui-checked': { color: CLAY.gold } }}
                      />
                    }
                    label={<Typography variant="body2" fontWeight={500}>Remember me for 30 days</Typography>}
                    sx={{ mb: 3 }}
                  />
                )}
              />

              {/* Submit */}
              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={isLoading}
                sx={{
                  py: 1.5,
                  borderRadius: '14px',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  letterSpacing: '0.05em',
                  background: CLAY.gold,
                  color: CLAY.charcoal || '#231F20',
                  boxShadow: CLAY.shadowGold,
                  '&:hover': {
                    background: CLAY.goldDark || '#A8880A',
                    boxShadow: `0 8px 24px rgba(212,175,55,0.45)`,
                    transform: 'translateY(-2px)',
                  },
                  '&:disabled': { opacity: 0.7 },
                }}
              >
                {isLoading ? (
                  <CircularProgress size={22} sx={{ color: CLAY.charcoal || '#231F20' }} />
                ) : (
                  'Sign In to Admin'
                )}
              </Button>
            </form>
          </Box>

          {/* Footer note */}
          <Typography
            variant="caption"
            sx={{ display: 'block', textAlign: 'center', mt: 3, color: CLAY.warmGrey }}
          >
            Protected area · Admin credentials required
          </Typography>
        </Box>
      </Box>

      {/* ── Right: Divine Illustration Panel ───────────────────────────── */}
      <Box
        sx={{
          flex: 1,
          display: { xs: 'none', lg: 'flex' },
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          background: CLAY.maroon,
          overflow: 'hidden',
          flexDirection: 'column',
          p: 6,
        }}
      >
        {/* Decorative mandala */}
        <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <MandalaSVG />
        </Box>

        {/* Gold glow orbs */}
        {[
          { top: '10%', left: '20%', size: 180, opacity: 0.08 },
          { bottom: '15%', right: '15%', size: 240, opacity: 0.06 },
          { top: '50%', left: '50%', size: 120, opacity: 0.1 },
        ].map((orb, i) => (
          <Box key={i} sx={{
            position: 'absolute',
            width: orb.size, height: orb.size,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${CLAY.gold}, transparent)`,
            opacity: orb.opacity,
            top: orb.top, left: orb.left, bottom: orb.bottom, right: orb.right,
          }} />
        ))}

        {/* Text content */}
        <Box sx={{ position: 'relative', zIndex: 1, textAlign: 'center', maxWidth: 400 }}>
          <Typography sx={{
            fontFamily: '"Cinzel", serif',
            fontSize: '3rem',
            fontWeight: 900,
            color: CLAY.gold,
            lineHeight: 1.1,
            mb: 2,
            textShadow: `0 0 40px rgba(212,175,55,0.4)`,
          }}>
            <SpaIcon sx={{ color: CLAY.gold, fontSize: 48, mb: 1 }} />
          </Typography>
          <Typography sx={{
            fontFamily: '"Cinzel", serif',
            fontSize: '1.8rem',
            fontWeight: 700,
            color: '#fff',
            mb: 1.5,
            lineHeight: 1.3,
          }}>
            Temple Commerce<br />Command Center
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.65)', lineHeight: 1.7 }}>
            Manage your sacred offerings, puja kits, orders, and devotees from one powerful platform.
          </Typography>

          {/* Feature bullets */}
          <Box sx={{ mt: 4, textAlign: 'left' }}>
            {[
              { label: 'Smart Inventory Management', icon: <InventoryIcon sx={{ color: CLAY.gold, fontSize: 18 }} /> },
              { label: 'Puja Kit Composer', icon: <SpaIcon sx={{ color: CLAY.gold, fontSize: 18 }} /> },
              { label: 'Real-time Analytics', icon: <BarChartIcon sx={{ color: CLAY.gold, fontSize: 18 }} /> },
              { label: 'Kannada + English Support', icon: <LanguageIcon sx={{ color: CLAY.gold, fontSize: 18 }} /> },
            ].map((f) => (
              <Box key={f.label} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                {f.icon}
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>
                  {f.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Login;
