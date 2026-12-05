import { PaletteMode } from '@mui/material';
import { ThemeOptions, alpha } from '@mui/material/styles';
import { deepmerge } from '@mui/utils';
import baseThemeOptions from '../base';

const BRAND_MAIN = '#6b16ed';
const BRAND_LIGHT = '#a391ff';

const everestThemeOptions = (mode: PaletteMode): ThemeOptions => {
  const newOptions: ThemeOptions = {
    palette: {
      mode,
      ...(mode === 'light'
        ? {
            primary: {
              main: BRAND_MAIN,
              dark: '#5a12c7',
              light: '#7317ff',
              contrastText: '#FFFFFF',
            },
            action: {
              hover: 'rgba(107, 22, 237, 0.05)',
              hoverOpacity: 0.05,
              selected: 'rgba(107, 22, 237, 0.09)',
              selectedOpacity: 0.09,
              focus: 'rgba(107, 22, 237, 0.12)',
              focusOpacity: 0.12,
              focusVisible: 'rgba(107, 22, 237, 0.3)',
              focusVisibleOpacity: 0.3,
              outlinedBorder: 'rgba(107, 22, 237, 0.5)',
              outlinedBorderOpacity: 0.5,
            },
          }
        : {
            primary: {
              main: BRAND_LIGHT,
              dark: '#7c5cff',
              light: '#c4b8ff',
              contrastText: '#0a0a0a',
            },
            action: {
              hover: 'rgba(255, 255, 255, 0.06)',
              hoverOpacity: 0.06,
              selected: 'rgba(163, 145, 255, 0.14)',
              selectedOpacity: 0.14,
              focus: 'rgba(163, 145, 255, 0.18)',
              focusOpacity: 0.18,
              focusVisible: 'rgba(163, 145, 255, 0.35)',
              focusVisibleOpacity: 0.35,
              outlinedBorder: 'rgba(163, 145, 255, 0.5)',
              outlinedBorderOpacity: 0.5,
            },
          }),
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: (theme) => ({
          a: {
            color: 'inherit',
            ...theme.typography.body2,
          },
          body: {
            WebkitFontSmoothing: 'antialiased',
            MozOsxFontSmoothing: 'grayscale',
            // Lets native form controls and scrollbars follow the active mode.
            colorScheme: theme.palette.mode,
          },
          '::selection': {
            backgroundColor: alpha(theme.palette.primary.main, 0.35),
          },
          '*': {
            scrollbarWidth: 'thin',
            scrollbarColor: `${theme.palette.dividers?.dividerStrong} transparent`,
          },
          '*::-webkit-scrollbar': {
            width: 10,
            height: 10,
          },
          '*::-webkit-scrollbar-thumb': {
            backgroundColor: theme.palette.dividers?.dividerStrong,
            borderRadius: 10,
            border: `2px solid ${theme.palette.background.default}`,
          },
          '*::-webkit-scrollbar-track': {
            backgroundColor: 'transparent',
          },
        }),
      },
      MuiIconButton: {
        defaultProps: {
          disableTouchRipple: true,
        },
        styleOverrides: {
          root: ({ theme, ownerState }) => ({
            color: theme.palette.text.primary,
            borderRadius: theme.shape.borderRadius,
            ...(ownerState.color === 'primary' && {
              color: theme.palette.primary.main,
            }),
            '&:hover': {
              backgroundColor: theme.palette.action.hover,
            },
            '&:focus': {
              backgroundColor: theme.palette.action.focus,
            },
            ...(ownerState.size === 'large' && {
              svg: {
                width: 40,
                height: 40,
              },
            }),
            ...(ownerState.size === 'small' && {
              svg: {
                width: 20,
                height: 20,
              },
            }),
          }),
        },
      },
      MuiAppBar: {
        defaultProps: {
          elevation: 0,
          color: 'default',
        },
        styleOverrides: {
          root: ({ theme }) => ({
            backgroundColor: theme.palette.background.default,
            backgroundImage: 'none',
            color: theme.palette.text.primary,
            borderBottom: `1px solid ${theme.palette.dividers?.divider}`,
            boxShadow: 'none',
          }),
        },
      },
      MuiToolbar: {
        styleOverrides: {
          root: ({ theme }) => ({
            // Compact, Coolify-style top bar.
            [theme.breakpoints.up('sm')]: {
              minHeight: 56,
            },
          }),
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: ({ theme }) => ({
            backgroundColor: theme.palette.background.default,
            backgroundImage: 'none',
            borderRight: `1px solid ${theme.palette.dividers?.divider}`,
          }),
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: ({ theme }) => ({
            borderRadius: theme.shape.borderRadius,
            color: theme.palette.text.secondary,
            '.MuiListItemIcon-root': {
              color: 'inherit',
            },
            '&:hover': {
              backgroundColor: theme.palette.action.hover,
              color: theme.palette.text.primary,
            },
            // react-router's NavLink marks the current route with `.active`.
            '&.active, &.Mui-selected': {
              backgroundColor: theme.palette.action.selected,
              color:
                theme.palette.mode === 'dark'
                  ? theme.palette.primary.main
                  : theme.palette.primary.dark,
              boxShadow: `inset 3px 0 0 ${theme.palette.primary.main}`,
              '.MuiTypography-root': {
                fontWeight: 600,
              },
            },
          }),
        },
      },
      MuiToggleButtonGroup: {
        styleOverrides: {
          root: ({ theme }) => ({
            [theme.breakpoints.down('sm')]: {
              flexDirection: 'column',
            },
          }),
        },
      },
      MuiToggleButton: {
        styleOverrides: {
          root: ({ theme }) => ({
            textTransform: 'none',
            borderColor: theme.palette.dividers?.divider,
            '&.Mui-selected': {
              backgroundColor: theme.palette.action.selected,
              color:
                theme.palette.mode === 'dark'
                  ? theme.palette.primary.main
                  : theme.palette.primary.dark,
            },
          }),
        },
      },
      MuiAccordion: {
        styleOverrides: {
          root: () => ({
            backgroundColor: 'transparent',
          }),
        },
      },
    },
  };

  return deepmerge<ThemeOptions>(baseThemeOptions(mode), newOptions);
};

export default everestThemeOptions;
