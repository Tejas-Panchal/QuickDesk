import { createTheme, alpha } from '@mui/material/styles';

export const STATUS_COLORS = {
  Open: { bg: '#dcfce7', text: '#166534', darkBg: 'rgba(34,197,94,0.16)', darkText: '#86efac', dot: '#22c55e' },
  'In Progress': { bg: '#fef3c7', text: '#92400e', darkBg: 'rgba(245,158,11,0.16)', darkText: '#fcd34d', dot: '#f59e0b' },
  Resolved: { bg: '#dbeafe', text: '#1e40af', darkBg: 'rgba(59,130,246,0.16)', darkText: '#93c5fd', dot: '#3b82f6' },
  Closed: { bg: '#f1f5f9', text: '#475569', darkBg: 'rgba(148,163,184,0.16)', darkText: '#cbd5e1', dot: '#64748b' },
};

export const PRIORITY_COLORS = {
  Urgent: { bg: '#fee2e2', text: '#991b1b', darkBg: 'rgba(239,68,68,0.16)', darkText: '#fca5a5', accent: '#ef4444' },
  High: { bg: '#ffedd5', text: '#9a3412', darkBg: 'rgba(249,115,22,0.16)', darkText: '#fdba74', accent: '#f97316' },
  Medium: { bg: '#e0e7ff', text: '#3730a3', darkBg: 'rgba(99,102,241,0.16)', darkText: '#a5b4fc', accent: '#6366f1' },
  Low: { bg: '#f1f5f9', text: '#475569', darkBg: 'rgba(148,163,184,0.16)', darkText: '#cbd5e1', accent: '#94a3b8' },
};

export const getStatusBadgeSx = (status, mode = 'light') => {
  const token = STATUS_COLORS[status] || STATUS_COLORS.Closed;
  return {
    bgcolor: mode === 'dark' ? token.darkBg : token.bg,
    color: mode === 'dark' ? token.darkText : token.text,
    fontWeight: 600,
    border: 'none',
  };
};

export const getPriorityBadgeSx = (priority, mode = 'light') => {
  const token = PRIORITY_COLORS[priority] || PRIORITY_COLORS.Medium;
  return {
    bgcolor: mode === 'dark' ? token.darkBg : token.bg,
    color: mode === 'dark' ? token.darkText : token.text,
    fontWeight: 600,
    border: 'none',
  };
};

export const buildTheme = (mode = 'light') => {
  const isDark = mode === 'dark';
  const primaryMain = isDark ? '#818cf8' : '#4f46e5';
  const bgDefault = isDark ? '#0b1120' : '#f8fafc';
  const bgPaper = isDark ? '#111827' : '#ffffff';
  const borderColor = isDark ? 'rgba(148, 163, 184, 0.16)' : '#e2e8f0';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: primaryMain,
        light: '#a5b4fc',
        dark: '#3730a3',
        contrastText: '#ffffff',
      },
      secondary: {
        main: isDark ? '#38bdf8' : '#0284c7',
      },
      success: {
        main: '#16a34a',
      },
      warning: {
        main: '#d97706',
      },
      error: {
        main: '#dc2626',
      },
      background: {
        default: bgDefault,
        paper: bgPaper,
      },
      divider: borderColor,
      text: {
        primary: isDark ? '#f1f5f9' : '#0f172a',
        secondary: isDark ? '#94a3b8' : '#64748b',
      },
    },
    shape: {
      borderRadius: 10,
    },
    typography: {
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      h4: {
        fontWeight: 700,
        letterSpacing: '-0.02em',
      },
      h5: {
        fontWeight: 700,
        letterSpacing: '-0.015em',
      },
      h6: {
        fontWeight: 600,
        letterSpacing: '-0.01em',
      },
      button: {
        textTransform: 'none',
        fontWeight: 600,
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: bgDefault,
            backgroundImage: isDark
              ? 'radial-gradient(at 0% 0%, rgba(79,70,229,0.12) 0px, transparent 48%), radial-gradient(at 100% 0%, rgba(14,165,233,0.08) 0px, transparent 44%)'
              : 'radial-gradient(at 0% 0%, rgba(79,70,229,0.05) 0px, transparent 45%), radial-gradient(at 100% 0%, rgba(14,165,233,0.04) 0px, transparent 42%)',
            minHeight: '100vh',
          },
        },
      },
      MuiPaper: {
        defaultProps: {
          elevation: 0,
        },
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            border: `1px solid ${borderColor}`,
          },
        },
      },
      MuiCard: {
        defaultProps: {
          elevation: 0,
        },
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            border: `1px solid ${borderColor}`,
            borderRadius: 12,
          },
        },
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            borderRadius: 8,
            padding: '7px 14px',
          },
          containedPrimary: {
            background: isDark
              ? 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)'
              : 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)',
            '&:hover': {
              background: isDark
                ? 'linear-gradient(135deg, #818cf8 0%, #6366f1 100%)'
                : 'linear-gradient(135deg, #4338ca 0%, #3730a3 100%)',
            },
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: alpha(primaryMain, 0.6),
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            fontWeight: 500,
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 600,
            minHeight: 44,
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            fontWeight: 600,
            fontSize: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: isDark ? '#94a3b8' : '#64748b',
            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.6)' : '#f8fafc',
          },
        },
      },
    },
  });
};
