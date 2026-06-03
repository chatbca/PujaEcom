import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { createCustomTheme } from './theme/theme';
import { useAuthStore } from './store/authStore';
import { useUiStore } from './store/uiStore';
import AppRoutes from './routes/AppRoutes';

function App() {
  const { checkAuth } = useAuthStore();
  const { mode } = useUiStore();

  // Restore authenticated session on mount
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const activeTheme = createCustomTheme(mode);

  return (
    <BrowserRouter>
      <ThemeProvider theme={activeTheme}>
        <CssBaseline />
        <AppRoutes />
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
