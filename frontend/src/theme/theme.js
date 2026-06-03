import { createTheme } from '@mui/material/styles';

const getThemeOptions = (mode) => {
  const isLight = mode === 'light';
  
  return {
    palette: {
      mode,
      primary: {
        main: isLight ? '#2E3A87' : '#D4AF37', // Royal Indigo (light) / Temple Gold (dark)
        light: isLight ? '#4A5AB8' : '#E5C158',
        dark: isLight ? '#1B245A' : '#B08E22',
        contrastText: isLight ? '#FFFDF8' : '#141218',
      },
      secondary: {
        main: isLight ? '#D4AF37' : '#E67E22', // Temple Gold (light) / Sacred Saffron (dark)
        light: isLight ? '#E5C158' : '#F39C12',
        dark: isLight ? '#B08E22' : '#D35400',
        contrastText: isLight ? '#141218' : '#FFFDF8',
      },
      error: {
        main: '#7B1E3A', // Sacred Maroon
        light: '#A03653',
        dark: '#541024',
        contrastText: '#FFFDF8',
      },
      warning: {
        main: '#E67E22', // Sacred Saffron
        light: '#F39C12',
        dark: '#D35400',
        contrastText: '#FFFDF8',
      },
      background: {
        default: isLight ? '#FFFDF8' : '#131116', // Ivory White / Deep Spiritual Charcoal
        paper: isLight ? '#FFFFFF' : '#1B181E',
        neutral: isLight ? '#FAF6EC' : '#252129',
      },
      text: {
        primary: isLight ? '#231F20' : '#FFFDF8', // Charcoal / Ivory White
        secondary: isLight ? '#5C5346' : '#BCA89F', // Muted brass/warm-grey
      },
      divider: isLight ? '#EAE3D2' : '#3E3424', // Fine brassy/gold lines
    },
    typography: {
      fontFamily: '"Inter", sans-serif',
      h1: { 
        fontFamily: '"Cinzel", serif', 
        fontSize: '2.5rem', 
        fontWeight: 700, 
        letterSpacing: '0.05em',
        color: isLight ? '#2E3A87' : '#D4AF37'
      },
      h2: { 
        fontFamily: '"Cinzel", serif', 
        fontSize: '2rem', 
        fontWeight: 700, 
        letterSpacing: '0.04em',
        color: isLight ? '#2E3A87' : '#D4AF37'
      },
      h3: { 
        fontFamily: '"Cinzel", serif', 
        fontSize: '1.625rem', 
        fontWeight: 700, 
        letterSpacing: '0.03em',
        color: isLight ? '#2E3A87' : '#D4AF37'
      },
      h4: { 
        fontFamily: '"Cinzel", serif', 
        fontSize: '1.375rem', 
        fontWeight: 600, 
        letterSpacing: '0.02em',
        color: isLight ? '#2E3A87' : '#D4AF37'
      },
      h5: { 
        fontFamily: '"Cormorant Garamond", serif', 
        fontSize: '1.15rem', 
        fontWeight: 700, 
        letterSpacing: '0.02em'
      },
      h6: { 
        fontFamily: '"Cormorant Garamond", serif', 
        fontSize: '1rem', 
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.05em'
      },
      body1: { fontSize: '0.975rem', lineHeight: 1.6 },
      body2: { fontSize: '0.875rem', lineHeight: 1.5 },
      button: { 
        fontFamily: '"Cinzel", serif',
        textTransform: 'uppercase', 
        fontWeight: 600,
        letterSpacing: '0.1em'
      },
    },
    shape: {
      borderRadius: 4, // Sharp, premium heritage style angles
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 2,
            boxShadow: 'none',
            borderWidth: '1px',
            borderStyle: 'solid',
            borderColor: 'transparent',
            transition: 'all 0.3s ease',
            padding: '8px 20px',
            '&:hover': {
              boxShadow: 'none',
              borderRadius: 2,
            },
          },
          containedPrimary: {
            backgroundColor: isLight ? '#2E3A87' : '#D4AF37',
            borderColor: isLight ? '#2E3A87' : '#D4AF37',
            color: isLight ? '#FFFDF8' : '#141218',
            '&:hover': {
              backgroundColor: isLight ? '#1B245A' : '#B08E22',
              borderColor: isLight ? '#1B245A' : '#B08E22',
            }
          },
          outlinedPrimary: {
            borderColor: isLight ? '#2E3A87' : '#D4AF37',
            color: isLight ? '#2E3A87' : '#D4AF37',
            '&:hover': {
              borderColor: isLight ? '#1B245A' : '#B08E22',
              backgroundColor: isLight ? 'rgba(46, 58, 135, 0.04)' : 'rgba(212, 175, 55, 0.04)',
            }
          }
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            border: `1px solid ${isLight ? '#EAE3D2' : '#3E3424'}`, // Elegant brassy borders
            boxShadow: 'none', // Flat luxury design
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundColor: isLight ? '#FFFDF8' : '#131116',
            color: isLight ? '#231F20' : '#FFFDF8',
            borderBottom: `2px solid #D4AF37`, // Sacred gold boundary accent line
            boxShadow: 'none',
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            borderRight: `2px solid #D4AF37`, // Sacred gold boundary accent line
            backgroundColor: isLight ? '#FFFDF8' : '#131116',
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            fontFamily: '"Cinzel", serif',
            fontWeight: 700,
            textTransform: 'uppercase',
            fontSize: '0.8rem',
            letterSpacing: '0.05em',
            backgroundColor: isLight ? '#2E3A87' : '#252129',
            color: isLight ? '#D4AF37' : '#D4AF37', // Gold text on Indigo header
          },
          root: {
            borderBottom: `1px solid ${isLight ? '#F3ECE0' : '#2D2733'}`,
          }
        },
      },
    },
  };
};

export const lightTheme = createTheme(getThemeOptions('light'));
export const darkTheme = createTheme(getThemeOptions('dark'));
export const createCustomTheme = (mode) => createTheme(getThemeOptions(mode));
