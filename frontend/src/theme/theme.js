import { createTheme } from '@mui/material/styles';

const getThemeOptions = (mode) => ({
  palette: {
    mode,
    primary: {
      main: '#4169E1', // Royal Blue
      light: '#6F8DF2',
      dark: '#2A4CB8',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#833AB4', // Purple
      light: '#B25DDE',
      dark: '#581F80',
      contrastText: '#ffffff',
    },
    background: {
      default: mode === 'light' ? '#F5F8FF' : '#0B0F19',
      paper: mode === 'light' ? '#ffffff' : '#111827',
      neutral: mode === 'light' ? '#EAEFFC' : '#1F2937',
    },
    text: {
      primary: mode === 'light' ? '#1F2937' : '#F9FAFB',
      secondary: mode === 'light' ? '#6B7280' : '#9CA3AF',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontSize: '2.25rem', fontWeight: 800, letterSpacing: '-0.025em' },
    h2: { fontSize: '1.875rem', fontWeight: 700, letterSpacing: '-0.025em' },
    h3: { fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.025em' },
    h4: { fontSize: '1.25rem', fontWeight: 600, letterSpacing: '-0.015em' },
    h5: { fontSize: '1rem', fontWeight: 600 },
    h6: { fontSize: '0.875rem', fontWeight: 600 },
    body1: { fontSize: '1rem', lineHeight: 1.5 },
    body2: { fontSize: '0.875rem', lineHeight: 1.43 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          boxShadow: mode === 'light' 
            ? '0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05)'
            : '0 4px 6px -1px rgb(0 0 0 / 0.3), 0 2px 4px -2px rgb(0 0 0 / 0.3)',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: mode === 'light' ? 'rgba(255, 255, 255, 0.8)' : 'rgba(17, 24, 39, 0.8)',
          color: mode === 'light' ? '#1F2937' : '#F9FAFB',
          backdropFilter: 'blur(8px)',
          boxShadow: 'none',
          borderBottom: `1px solid ${mode === 'light' ? '#E5E7EB' : '#374151'}`,
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          borderRight: `1px solid ${mode === 'light' ? '#E5E7EB' : '#374151'}`,
          backgroundColor: mode === 'light' ? '#ffffff' : '#111827',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 600,
          backgroundColor: mode === 'light' ? '#F9FAFB' : '#1F2937',
        },
      },
    },
  },
});

export const lightTheme = createTheme(getThemeOptions('light'));
export const darkTheme = createTheme(getThemeOptions('dark'));
export const createCustomTheme = (mode) => createTheme(getThemeOptions(mode));
