import { createTheme } from '@mui/material/styles'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#6254E8',
      light: '#7C6EFA',
      dark: '#4A3DD0',
      contrastText: '#ffffff',
    },
    background: {
      default: '#F5F5F8',
      paper: '#FFFFFF',
    },
    divider: 'rgba(0,0,0,0.08)',
    text: {
      primary: '#111118',
      secondary: '#64647A',
      disabled: '#AAAAB8',
    },
    action: {
      hover: 'rgba(98,84,232,0.06)',
      selected: 'rgba(98,84,232,0.10)',
    },
  },
  typography: {
    fontFamily: '"Inter", "system-ui", sans-serif',
    h6: { fontWeight: 700, letterSpacing: '-0.01em' },
    body1: { fontSize: '0.9rem' },
    body2: { fontSize: '0.8rem' },
  },
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
        outlined: {
          borderColor: 'rgba(0,0,0,0.08)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          letterSpacing: 0,
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #7C6EFA 0%, #5A4DE8 100%)',
          boxShadow: '0 2px 10px rgba(98,84,232,0.25)',
          '&:hover': {
            background: 'linear-gradient(135deg, #9D92FB 0%, #7C6EFA 100%)',
            boxShadow: '0 4px 18px rgba(98,84,232,0.38)',
          },
        },
        outlinedPrimary: {
          borderColor: 'rgba(98,84,232,0.35)',
          '&:hover': {
            borderColor: '#6254E8',
            bgcolor: 'rgba(98,84,232,0.06)',
          },
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          letterSpacing: 0,
          minHeight: 44,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderColor: 'rgba(0,0,0,0.06)',
        },
        head: {
          backgroundColor: '#FAFAFC',
          color: '#AAAAB8',
          fontSize: '0.7rem',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          fontWeight: 600,
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:last-child td': { border: 0 },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
          fontSize: '0.7rem',
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(0,0,0,0.12)',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(0,0,0,0.24)',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#6254E8',
          },
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: 'rgba(0,0,0,0.08)',
        },
      },
    },
  },
})

export default theme
