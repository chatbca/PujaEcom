import { createTheme } from '@mui/material/styles';

// ─── Glass White & Baby Yellow Design Tokens ──────────────────────────────────
export const CLAY = {
  // Baby Yellow & Glass White Palette
  gold:         '#FBC02D', // Golden Yellow
  goldLight:    '#FFF59D', // Baby Yellow
  goldDark:     '#F57F17',
  goldPale:     '#FFFDE7', // Very light baby yellow
  saffron:      '#F57C00',
  saffronLight: '#FFE082',
  maroon:       '#263238', // Charcoal/Slate replacing maroon for modern premium text contrast
  maroonLight:  '#37474F',
  maroonDark:   '#1A237E',
  indigo:       '#1A237E',
  ivory:        '#FAF9F6', // Off-white/alabaster
  ivoryDim:     '#F5F5F0',
  cream:        '#FFFDE7', // Light baby yellow backdrop
  charcoal:     '#212121',
  warmGrey:     '#616161',
  divider:      'rgba(0, 0, 0, 0.08)',

  // Dark mode (Glass dark variants)
  darkBg:       '#121212',
  darkSurface:  'rgba(30, 30, 30, 0.75)',
  darkPaper:    '#1E1E1E',
  darkBorder:   'rgba(255, 255, 255, 0.08)',

  // Glass Shadows
  shadowLight:  '0 8px 32px 0 rgba(0, 0, 0, 0.04)',
  shadowMedium: '0 8px 32px 0 rgba(0, 0, 0, 0.08)',
  shadowInset:  'none',
  shadowGold:   '0 4px 14px 0 rgba(253, 216, 53, 0.2)',
  shadowCard:   '0 4px 20px 0 rgba(0, 0, 0, 0.05)',
  shadowDark:   '0 8px 32px 0 rgba(0, 0, 0, 0.3)',
};

const getThemeOptions = (mode) => {
  const isLight = mode === 'light';

  return {
    palette: {
      mode,
      primary: {
        main:          isLight ? '#FBC02D' : '#FFF59D', // Baby Yellow / Golden Yellow
        light:         '#FFF59D',
        dark:          '#F57F17',
        contrastText:  '#212121',
      },
      secondary: {
        main:          isLight ? '#263238' : '#ECEFF1', // Charcoal Slate
        light:         '#455A64',
        dark:          '#1A237E',
        contrastText:  '#FFFFFF',
      },
      error: {
        main:         '#D32F2F',
        light:        '#EF5350',
        dark:         '#C62828',
        contrastText: '#FFFFFF',
      },
      warning: {
        main:         '#F57C00',
        light:        '#FFB74D',
        dark:         '#E65100',
        contrastText: '#FFFFFF',
      },
      success: {
        main:         '#388E3C',
        light:        '#81C784',
        dark:         '#2E7D32',
        contrastText: '#FFFFFF',
      },
      info: {
        main:         '#0288D1',
        light:        '#29B6F6',
        dark:         '#01579B',
        contrastText: '#FFFFFF',
      },
      background: {
        default: isLight ? '#FAF9F6' : '#121212',
        paper:   isLight ? 'rgba(255, 255, 255, 0.85)' : 'rgba(30, 30, 30, 0.85)',
        card:    isLight ? 'rgba(255, 255, 255, 0.75)' : 'rgba(40, 40, 40, 0.75)',
        neutral: isLight ? '#F5F5F0' : '#1E1E1E',
      },
      text: {
        primary:   isLight ? '#212121' : '#F5F5F5',
        secondary: isLight ? '#616161' : '#B0BEC5',
        disabled:  isLight ? '#9E9E9E' : '#78909C',
      },
      divider: isLight ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.08)',
    },

    typography: {
      fontFamily: '"Inter", sans-serif',
      h1: {
        fontSize: '2rem',
        fontWeight: 700,
        letterSpacing: '-0.02em',
        color: isLight ? '#263238' : '#FFF59D',
      },
      h2: {
        fontSize: '1.6rem',
        fontWeight: 700,
        letterSpacing: '-0.015em',
        color: isLight ? '#263238' : '#FFF59D',
      },
      h3: {
        fontSize: '1.3rem',
        fontWeight: 600,
        letterSpacing: '-0.01em',
        color: isLight ? '#263238' : '#FFF59D',
      },
      h4: {
        fontSize: '1.1rem',
        fontWeight: 600,
        color: isLight ? '#263238' : '#FFF59D',
      },
      h5: {
        fontFamily: '"Inter", sans-serif',
        fontSize: '0.95rem',
        fontWeight: 700,
      },
      h6: {
        fontFamily: '"Inter", sans-serif',
        fontSize: '0.8rem',
        fontWeight: 700,
        textTransform: 'uppercase',
      },
      body1: { fontSize: '0.9rem', lineHeight: 1.6 },
      body2: { fontSize: '0.825rem', lineHeight: 1.5 },
      caption: { fontSize: '0.75rem', lineHeight: 1.4 },
      button: {
        fontFamily: '"Inter", sans-serif',
        textTransform: 'none',
        fontWeight: 600,
      },
    },

    shape: { borderRadius: 0 }, // REMOVE ALL CORNER ROUNDING EFFECTS

    shadows: [
      'none',
      isLight ? CLAY.shadowLight  : CLAY.shadowDark,
      isLight ? CLAY.shadowMedium : CLAY.shadowDark,
      isLight ? CLAY.shadowMedium : CLAY.shadowDark,
      isLight ? CLAY.shadowMedium : CLAY.shadowDark,
      isLight ? CLAY.shadowCard   : CLAY.shadowDark,
      ...Array(19).fill(isLight ? CLAY.shadowCard : CLAY.shadowDark),
    ],

    components: {
      // ── Card ───────────────────────────────────────────────────────────────
      MuiCard: {
        styleOverrides: {
          root: {
            background:   isLight ? 'rgba(255, 255, 255, 0.75)' : 'rgba(30, 30, 30, 0.75)',
            backdropFilter: 'blur(20px)',
            borderRadius: 0, // NO ROUNDING
            boxShadow:    isLight ? CLAY.shadowCard : CLAY.shadowDark,
            border:       `1px solid ${isLight ? 'rgba(255, 255, 255, 0.5)' : 'rgba(255, 255, 255, 0.05)'}`,
            backgroundImage: 'none',
            transition: 'all 0.2s ease',
          },
        },
      },
      MuiCardContent: {
        styleOverrides: { root: { '&:last-child': { paddingBottom: 16 } } },
      },

      // ── Paper ──────────────────────────────────────────────────────────────
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            background: isLight ? 'rgba(255, 255, 255, 0.85)' : 'rgba(30, 30, 30, 0.85)',
            backdropFilter: 'blur(20px)',
            borderRadius: 0, // NO ROUNDING
            border: `1px solid ${isLight ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.08)'}`,
            boxShadow: isLight ? CLAY.shadowCard : CLAY.shadowDark,
          },
          elevation0: { boxShadow: 'none', border: 'none' },
        },
      },

      // ── AppBar ─────────────────────────────────────────────────────────────
      MuiAppBar: {
        styleOverrides: {
          root: {
            background:  isLight ? 'rgba(255, 255, 255, 0.8)' : 'rgba(18, 18, 18, 0.8)',
            backdropFilter: 'blur(20px)',
            color:       isLight ? '#212121' : '#F5F5F5',
            borderBottom: `2px solid ${isLight ? '#FBC02D' : '#FFF59D'}`, // Baby Yellow Accent
            boxShadow:   'none',
          },
        },
      },

      // ── Drawer ─────────────────────────────────────────────────────────────
      MuiDrawer: {
        styleOverrides: {
          paper: {
            background: isLight ? 'rgba(255, 255, 255, 0.9)' : 'rgba(18, 18, 18, 0.9)',
            backdropFilter: 'blur(20px)',
            borderRight: `1px solid ${isLight ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.08)'}`,
            boxShadow: 'none',
          },
        },
      },

      // ── Button ─────────────────────────────────────────────────────────────
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 0, // NO ROUNDING
            padding: '8px 18px',
            fontWeight: 600,
            transition: 'all 0.2s ease',
            textTransform: 'none',
          },
          containedPrimary: {
            background: isLight ? '#FBC02D' : '#FFF59D',
            color: '#212121',
            boxShadow: 'none',
            '&:hover': {
              background: isLight ? '#F57F17' : '#FBC02D',
              boxShadow: 'none',
            },
          },
          containedSecondary: {
            background: '#263238',
            color: '#FFFFFF',
            '&:hover': {
              background: '#1c2529',
            },
          },
          outlined: {
            borderRadius: 0, // NO ROUNDING
            borderColor: isLight ? 'rgba(0, 0, 0, 0.15)' : 'rgba(255, 255, 255, 0.15)',
            borderWidth: '1px',
            color: isLight ? '#212121' : '#F5F5F5',
            '&:hover': {
              borderColor: isLight ? '#FBC02D' : '#FFF59D',
              background: isLight ? 'rgba(253, 216, 53, 0.08)' : 'rgba(255, 245, 157, 0.08)',
            },
          },
        },
      },

      // ── IconButton ─────────────────────────────────────────────────────────
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: 0, // NO ROUNDING
            transition: 'all 0.2s ease',
            '&:hover': {
              background: 'rgba(0, 0, 0, 0.04)',
            },
          },
        },
      },

      // ── Chip ───────────────────────────────────────────────────────────────
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 0, // NO ROUNDING
            fontWeight: 600,
            fontSize: '0.75rem',
          },
        },
      },

      // ── TextField / Input ──────────────────────────────────────────────────
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 0, // NO ROUNDING
            background: isLight ? 'rgba(255, 255, 255, 0.8)' : 'rgba(30, 30, 30, 0.8)',
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: '#FBC02D',
              borderWidth: 1.5,
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: '#FBC02D',
            },
          },
          notchedOutline: {
            borderRadius: 0, // NO ROUNDING
            borderColor: isLight ? 'rgba(0, 0, 0, 0.12)' : 'rgba(255, 255, 255, 0.12)',
          },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: {
            color: '#616161',
            '&.Mui-focused': { color: '#FBC02D' },
          },
        },
      },

      // ── Table ──────────────────────────────────────────────────────────────
      MuiTableContainer: {
        styleOverrides: {
          root: {
            borderRadius: 0, // NO ROUNDING
            boxShadow: 'none',
            border: `1px solid ${isLight ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.08)'}`,
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            background: isLight ? '#FFFDE7' : '#1E1E1E', // Baby Yellow / Dark Grey
            color: '#212121',
            fontWeight: 700,
            fontSize: '0.75rem',
            borderBottom: `2px solid #FBC02D`,
            padding: '12px 16px',
          },
          root: {
            borderBottom: `1px solid ${isLight ? 'rgba(0, 0, 0, 0.06)' : 'rgba(255, 255, 255, 0.06)'}`,
            padding: '10px 16px',
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            transition: 'background 0.15s ease',
            '&:hover': {
              background: 'rgba(253, 216, 53, 0.04) !important',
            },
          },
        },
      },

      // ── Dialog ─────────────────────────────────────────────────────────────
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 0, // NO ROUNDING
            boxShadow: isLight ? CLAY.shadowMedium : CLAY.shadowDark,
            background: isLight ? '#FFFFFF' : '#1E1E1E',
            border: `1px solid ${isLight ? 'rgba(0, 0, 0, 0.12)' : 'rgba(255, 255, 255, 0.12)'}`,
          },
        },
      },

      // ── Tabs ───────────────────────────────────────────────────────────────
      MuiTab: {
        styleOverrides: {
          root: {
            fontWeight: 600,
            fontSize: '0.8rem',
            textTransform: 'none',
            borderRadius: 0, // NO ROUNDING
            '&.Mui-selected': { color: '#FBC02D' },
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          indicator: {
            height: 2,
            background: '#FBC02D',
          },
        },
      },

      // ── Select ─────────────────────────────────────────────────────────────
      MuiSelect: {
        styleOverrides: {
          select: { borderRadius: 0 }, // NO ROUNDING
        },
      },

      // ── Menu ───────────────────────────────────────────────────────────────
      MuiMenu: {
        styleOverrides: {
          paper: {
            borderRadius: 0, // NO ROUNDING
            boxShadow: isLight ? CLAY.shadowMedium : CLAY.shadowDark,
            border: `1px solid ${isLight ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.08)'}`,
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            borderRadius: 0, // NO ROUNDING
            margin: '0px',
            '&:hover': {
              background: 'rgba(253, 216, 53, 0.08)',
            },
            '&.Mui-selected': {
              background: 'rgba(253, 216, 53, 0.12)',
              '&:hover': {
                background: 'rgba(253, 216, 53, 0.18)',
              },
            },
          },
        },
      },

      MuiAlert: {
        styleOverrides: {
          root: { borderRadius: 0 }, // NO ROUNDING
        },
      },
    },
  };
};

export const createCustomTheme = (mode) => createTheme(getThemeOptions(mode));
export const lightTheme = createTheme(getThemeOptions('light'));
export const darkTheme = createTheme(getThemeOptions('dark'));
