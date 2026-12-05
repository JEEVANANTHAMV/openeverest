// Copyright (C) 2026 The OpenEverest Contributors
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
// http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';

import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';

import '@fontsource/roboto-mono/400.css';
import {
  alpha,
  ComponentsOverrides,
  createTheme,
  PaletteMode,
  ThemeOptions,
} from '@mui/material';
import { DatePickerToolbarClassKey } from '@mui/x-date-pickers/DatePicker';
import { MultiSectionDigitalClockClassKey } from '@mui/x-date-pickers';
import { outlinedInputClasses } from '@mui/material/OutlinedInput';

declare module '@mui/material/styles' {
  interface PaletteOptions {
    surfaces?: {
      backdrop?: string;
      elevation0?: string;
      elevation1?: string;
      elevation2?: string;
    };
    dividers?: {
      divider?: string;
      dividerStrong?: string;
      dividerStronger?: string;
      contour?: string;
    };
    tooltips?: {
      color?: string;
      background?: string;
    };
  }

  interface Palette extends PaletteOptions {}
  interface SimplePaletteColorOptions {
    surface?: string;
  }

  interface PaletteColor {
    surface?: string;
  }
  interface TypeAction {
    focusVisible: string;
    focusVisibleOpacity: number;
    outlinedBorder: string;
    outlinedBorderOpacity: number;
  }
  interface TypographyVariants {
    sectionHeading: React.CSSProperties;
    subHead1: React.CSSProperties;
    subHead2: React.CSSProperties;
    helperText: React.CSSProperties;
    menuText: React.CSSProperties;
    inputText: React.CSSProperties;
    inputLabel: React.CSSProperties;
  }

  interface TypographyVariantsOptions {
    sectionHeading: React.CSSProperties;
    subHead1: React.CSSProperties;
    subHead2: React.CSSProperties;
    helperText: React.CSSProperties;
    menuText: React.CSSProperties;
    inputText: React.CSSProperties;
    inputLabel: React.CSSProperties;
  }

  interface ComponentNameToClassKey {
    MuiDateCalendar: DatePickerToolbarClassKey;
    MuiMultiSectionDigitalClock: MultiSectionDigitalClockClassKey;
  }

  interface Components<Theme = unknown> {
    MuiDateCalendar?: {
      styleOverrides?: ComponentsOverrides<Theme>['MuiDateCalendar'];
    };
    MuiMultiSectionDigitalClock?: {
      styleOverrides?: ComponentsOverrides<Theme>['MuiMultiSectionDigitalClock'];
    };
  }
}
declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    sectionHeading: true;
    subHead1: true;
    subHead2: true;
    helperText: true;
    menuText: true;
    inputText: true;
    inputLabel: true;
  }
}

declare module '@mui/material/Chip' {
  interface ChipPropsSizeOverrides {
    xs: true;
  }
}

declare module '@mui/material/Paper' {
  interface PaperPropsVariantOverrides {
    grey: true;
    selectable: true;
    dashed: true;
  }
}

declare module '@mui/material/Tabs' {
  interface TabsPropsVariantOverrides {
    compact: true;
  }
}

const FONT_SANS =
  "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

const BRAND = {
  main: '#6b16ed',
  hover: '#7317ff',
  press: '#5a12c7',
  light: '#a391ff',
};

const BaseTheme = createTheme();

const baseThemeOptions = (mode: PaletteMode): ThemeOptions => ({
  palette: {
    mode,
    ...(mode === 'light'
      ? {
          default: {
            light: '#525252',
            main: '#3f3f46',
            dark: '#27272a',
            contrastText: '#3f3f46',
            surface: 'rgba(24, 24, 27, 0.07)',
          },
          error: {
            light: '#ef4444',
            main: '#dc2626',
            dark: '#b91c1c',
            contrastText: '#991b1b',
            surface: '#fef2f2',
          },
          warning: {
            light: '#eab308',
            main: '#ca8a04',
            dark: '#a16207',
            contrastText: '#854d0e',
            surface: '#fefce8',
          },
          info: {
            light: '#3b82f6',
            main: '#2563eb',
            dark: '#1d4ed8',
            contrastText: '#1e40af',
            surface: '#eff6ff',
          },
          success: {
            light: '#22c55e',
            main: '#16a34a',
            dark: '#15803d',
            contrastText: '#166534',
            surface: '#f0fdf4',
          },
          secondary: {
            light: '#737373',
            main: '#525252',
            dark: '#404040',
            contrastText: '#ffffff',
          },
          text: {
            primary: '#171717',
            secondary: '#525252',
            disabled: '#a3a3a3',
          },
          divider: '#e4e4e7',
          action: {
            hover: 'rgba(23, 23, 23, 0.04)',
            hoverOpacity: 0.04,
            disabled: 'rgba(23, 23, 23, 0.12)',
            disabledOpacity: 0.12,
            focus: 'rgba(23, 23, 23, 0.08)',
            focusOpacity: 0.08,
          },
          background: {
            default: '#f7f7f8',
            paper: '#ffffff',
          },
          surfaces: {
            backdrop: 'rgba(10, 10, 10, 0.6)',
            elevation0: '#f4f4f5',
            elevation1: '#ffffff',
            elevation2: '#ececee',
          },
          dividers: {
            divider: '#e4e4e7',
            dividerStrong: '#d4d4d8',
            dividerStronger: '#6b16ed',
            contour: 'rgba(0, 0, 0, 0.06)',
          },
          tooltips: {
            background: '#171717',
            color: '#fafafa',
          },
        }
      : {
          default: {
            light: '#fafafa',
            main: '#f2f2f2',
            dark: '#b4b4b4',
            contrastText: '#f2f2f2',
            surface: 'rgba(255, 255, 255, 0.08)',
          },
          error: {
            light: '#f87171',
            main: '#ef4444',
            dark: '#dc2626',
            contrastText: '#fca5a5',
            surface: 'rgba(220, 38, 38, 0.16)',
          },
          warning: {
            light: '#fde68a',
            main: '#fcd452',
            dark: '#e6b800',
            contrastText: '#fcd452',
            surface: 'rgba(252, 212, 82, 0.12)',
          },
          info: {
            light: '#93c5fd',
            main: '#60a5fa',
            dark: '#3b82f6',
            contrastText: '#93c5fd',
            surface: 'rgba(96, 165, 250, 0.14)',
          },
          success: {
            light: '#4ade80',
            main: '#22c55e',
            dark: '#16a34a',
            contrastText: '#86efac',
            surface: 'rgba(34, 197, 94, 0.14)',
          },
          secondary: {
            light: '#d4d4d4',
            main: '#b4b4b4',
            dark: '#8a8a8a',
            contrastText: '#0a0a0a',
          },
          text: {
            primary: '#f2f2f2',
            secondary: '#b4b4b4',
            disabled: '#6b6b6b',
          },
          divider: 'rgba(255, 255, 255, 0.08)',
          action: {
            hover: 'rgba(255, 255, 255, 0.06)',
            hoverOpacity: 0.06,
            disabled: 'rgba(255, 255, 255, 0.1)',
            disabledOpacity: 0.1,
            focus: 'rgba(255, 255, 255, 0.1)',
            focusOpacity: 0.1,
          },
          background: {
            default: '#0a0a0a',
            paper: '#141414',
          },
          surfaces: {
            backdrop: 'rgba(0, 0, 0, 0.72)',
            elevation0: '#161616',
            elevation1: '#141414',
            elevation2: '#1c1c1c',
          },
          dividers: {
            divider: 'rgba(255, 255, 255, 0.1)',
            dividerStrong: 'rgba(255, 255, 255, 0.2)',
            dividerStronger: '#a391ff',
            contour: 'rgba(255, 255, 255, 0.06)',
          },
          tooltips: {
            background: '#262626',
            color: '#f2f2f2',
          },
        }),
  },
  typography: {
    fontFamily: FONT_SANS,
    h1: {
      fontWeight: 700,
      fontFamily: FONT_SANS,
      letterSpacing: '-0.01em',
      [BaseTheme.breakpoints.down('sm')]: {
        fontSize: '26px',
      },
      [BaseTheme.breakpoints.up('sm')]: {
        fontSize: '32px',
      },
    },
    h2: {
      fontWeight: 700,
      fontFamily: FONT_SANS,
      letterSpacing: '-0.01em',
      [BaseTheme.breakpoints.down('sm')]: {
        fontSize: '23px',
      },
      [BaseTheme.breakpoints.up('sm')]: {
        fontSize: '28px',
      },
    },
    h3: {
      fontWeight: 700,
      fontFamily: FONT_SANS,
      letterSpacing: '-0.01em',
      [BaseTheme.breakpoints.down('sm')]: {
        fontSize: '21px',
      },
      [BaseTheme.breakpoints.up('sm')]: {
        fontSize: '24px',
      },
    },
    h4: {
      fontWeight: 700,
      fontFamily: FONT_SANS,
      letterSpacing: '-0.01em',
      [BaseTheme.breakpoints.down('sm')]: {
        fontSize: '19px',
      },
      [BaseTheme.breakpoints.up('sm')]: {
        fontSize: '22px',
      },
    },
    h5: {
      fontWeight: 600,
      fontFamily: FONT_SANS,
      letterSpacing: '-0.01em',
      lineHeight: '24px',
      [BaseTheme.breakpoints.down('sm')]: {
        fontSize: '16px',
      },
      [BaseTheme.breakpoints.up('sm')]: {
        fontSize: '18px',
      },
    },
    h6: {
      fontWeight: 600,
      fontFamily: FONT_SANS,
      letterSpacing: '-0.01em',
      [BaseTheme.breakpoints.down('sm')]: {
        fontSize: '15px',
      },
      [BaseTheme.breakpoints.up('sm')]: {
        fontSize: '16px',
      },
    },
    subtitle1: {
      fontWeight: 600,
      fontSize: '17px',
      lineHeight: '1.2',
    },
    subtitle2: {
      fontWeight: 600,
      fontSize: '15px',
      lineHeight: '22px',
    },
    overline: {
      fontFamily: FONT_SANS,
      fontWeight: 600,
      fontSize: '11px',
      letterSpacing: '0.08em',
    },
    sectionHeading: {
      fontFamily: FONT_SANS,
      fontWeight: 600,
      fontSize: '13px',
      lineHeight: '17.5px',
    },
    subHead1: {
      fontWeight: 600,
      fontSize: '17px',
      lineHeight: '24px',
    },
    subHead2: {
      fontWeight: 600,
      fontSize: '15px',
      lineHeight: '22px',
    },
    helperText: {
      fontWeight: 450,
      fontSize: '12px',
      lineHeight: '15px',
    },
    menuText: {
      fontWeight: 500,
      fontSize: '14px',
      lineHeight: '20px',
    },
    body1: {
      fontWeight: 400,
      fontSize: '15px',
    },
    body2: {
      fontWeight: 400,
      fontSize: '13.5px',
    },
    caption: {
      fontWeight: 400,
      fontSize: '12.5px',
    },
    button: {
      fontFamily: FONT_SANS,
      textTransform: 'none',
      fontWeight: 600,
      lineHeight: '1',
      letterSpacing: '0',
    },
    inputText: {
      fontSize: '14px',
      fontWeight: 400,
    },
    inputLabel: {
      fontSize: '12px',
      fontWeight: 500,
    },
  },
  shape: {
    borderRadius: 6,
  },
  shadows: [
    'none',
    '0 1px 2px rgba(0, 0, 0, 0.18)',
    '0 1px 3px rgba(0, 0, 0, 0.22)',
    '0 2px 6px rgba(0, 0, 0, 0.24)',
    '0 4px 10px rgba(0, 0, 0, 0.26)',
    '0 6px 14px rgba(0, 0, 0, 0.28)',
    '0 8px 18px rgba(0, 0, 0, 0.3)',
    '0 10px 22px rgba(0, 0, 0, 0.3)',
    '0 12px 28px rgba(0, 0, 0, 0.34)',
    '0 12px 28px rgba(0, 0, 0, 0.34)',
    '0 12px 28px rgba(0, 0, 0, 0.34)',
    '0 12px 28px rgba(0, 0, 0, 0.34)',
    '0 12px 28px rgba(0, 0, 0, 0.34)',
    '0 12px 28px rgba(0, 0, 0, 0.34)',
    '0 12px 28px rgba(0, 0, 0, 0.34)',
    '0 12px 28px rgba(0, 0, 0, 0.34)',
    '0 12px 28px rgba(0, 0, 0, 0.34)',
    '0 12px 28px rgba(0, 0, 0, 0.34)',
    '0 12px 28px rgba(0, 0, 0, 0.34)',
    '0 12px 28px rgba(0, 0, 0, 0.34)',
    '0 12px 28px rgba(0, 0, 0, 0.34)',
    '0 12px 28px rgba(0, 0, 0, 0.34)',
    '0 12px 28px rgba(0, 0, 0, 0.34)',
    '0 12px 28px rgba(0, 0, 0, 0.34)',
    '0 12px 28px rgba(0, 0, 0, 0.34)',
  ],
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 900,
      lg: 1200,
      xl: 1536,
    },
  },
  components: {
    MuiInputBase: {
      styleOverrides: {
        root: () => ({
          fontSize: '14px',
          fontWeight: 400,
          maxWidth: '100%',
        }),
      },
    },
    MuiButtonBase: {
      defaultProps: {
        disableRipple: true,
      },
      styleOverrides: {
        root: ({ theme }) => ({
          '&.MuiIconButton-root:not(:focus-visible):focus': {
            backgroundColor: 'transparent',
          },
          '&.MuiIconButton-root:focus-visible:focus': {
            backgroundColor: theme.palette.action.focusVisible,
          },
          '&.MuiIconButton-root:focus-visible': {
            backgroundColor: theme.palette.action.focusVisible,
          },
        }),
      },
    },
    MuiButton: {
      defaultProps: {
        disableTouchRipple: true,
      },
      styleOverrides: {
        root: ({ ownerState, theme }) => ({
          borderRadius: theme.shape.borderRadius,
          borderWidth: 1,
          boxShadow: 'none',
          transition: theme.transitions.create(
            ['background-color', 'border-color', 'color', 'box-shadow'],
            { duration: theme.transitions.duration.shorter }
          ),

          '.MuiButton-startIcon': {
            height: 0,
            alignItems: 'center',
          },

          ...(ownerState.variant === 'contained' && {
            ...(ownerState.size === 'large' && {
              padding: '10px 20px',
            }),
            ...(ownerState.size === 'medium' && {
              padding: '8px 14px',
            }),
            ...(ownerState.size === 'small' && {
              padding: '6px 10px',
            }),
          }),

          ...(ownerState.variant === 'outlined' && {
            ...(ownerState.size === 'large' && {
              padding: '10px 19px',
            }),
            ...(ownerState.size === 'medium' && {
              padding: '7px 13px',
            }),
            ...(ownerState.size === 'small' && {
              padding: '5px 9px',
            }),
            ...(ownerState.color === 'primary' && {
              borderColor: theme.palette.dividers?.dividerStrong,
            }),
          }),

          ...(ownerState.variant === 'text' && {
            ...(ownerState.size === 'large' && {
              padding: '8px 11px',
            }),
            ...(ownerState.size === 'medium' && {
              padding: '6px 8px',
            }),
            ...(ownerState.size === 'small' && {
              padding: '4px 5px',
            }),
            borderColor: theme.palette.primary.main,
          }),

          ...(ownerState.size === 'large' && {
            fontSize: 14,
          }),
          ...(ownerState.size === 'medium' && {
            fontSize: 13,
          }),
          ...(ownerState.size === 'small' && {
            fontSize: 12.5,
          }),

          // Solid brand button, white label, in both color modes (Coolify's
          // "highlighted" button). Other colors keep their palette main.
          ...(ownerState.variant === 'contained' && {
            color: theme.palette.common.white,
            ...(ownerState.color === 'primary' && {
              backgroundColor: BRAND.main,
            }),
            ...(ownerState.color === 'warning' && {
              color: '#1a1400',
            }),
          }),
          ...(ownerState.variant === 'outlined' && {
            ...(ownerState.color === 'primary' && {
              color: theme.palette.text.primary,
            }),
          }),
          ...(ownerState.variant === 'text' &&
            ownerState.color === 'primary' && {
              color: theme.palette.mode === 'dark' ? BRAND.light : BRAND.main,
            }),

          '&:hover': {
            borderWidth: '1px',
            ...(ownerState.variant === 'contained' && {
              boxShadow: 'none',
              ...(ownerState.color === 'primary' && {
                backgroundColor: BRAND.hover,
              }),
            }),
            ...(ownerState.variant === 'outlined' && {
              backgroundColor: theme.palette.action.hover,
              ...(ownerState.color === 'primary' && {
                borderColor:
                  theme.palette.mode === 'dark' ? BRAND.light : BRAND.main,
              }),
            }),
            ...(ownerState.variant === 'text' && {
              backgroundColor: theme.palette.action.hover,
            }),
          },
          '&:active': {
            ...(ownerState.variant === 'contained' &&
              ownerState.color === 'primary' && {
                backgroundColor: BRAND.press,
              }),
          },
          '&.Mui-focusVisible': {
            outline: `2px solid ${theme.palette.mode === 'dark' ? BRAND.light : BRAND.main}`,
            outlineOffset: 2,
          },
          '&:disabled': {
            borderWidth: '1px',
            ...(ownerState.variant === 'contained' && {
              backgroundColor: theme.palette.action.disabled,
            }),
            color: theme.palette.text.disabled,
          },
        }),
      },
    },
    MuiButtonGroup: {
      styleOverrides: {
        root: {
          boxShadow: 'none',
        },
        grouped: ({ ownerState }) => ({
          '&:not(:last-of-type)': {
            ...(ownerState.variant === 'contained' && {
              borderRight: 0,
            }),
            marginLeft: '-1px',
          },
          '&:not(:first-of-type)': {
            marginLeft: '-1px',
          },
        }),
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: ({ theme }) => ({
          ...theme.typography.menuText,
          borderRadius: theme.shape.borderRadius,
          margin: theme.spacing(0, 0.5),
          // This should override any other nested typography (e.g. form labels)
          '.MuiTypography-root': {
            ...theme.typography.menuText,
          },
          '&.Mui-selected': {
            backgroundColor: theme.palette.action.selected,
          },
          '&.Mui-disabled': {
            opacity: 0.5,
          },
        }),
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          ...theme.typography.inputText,
          // iOS zooms the page on focus when an input is smaller than 16px.
          '@media (pointer: coarse)': {
            fontSize: '16px',
          },
          backgroundColor:
            theme.palette.mode === 'dark'
              ? theme.palette.surfaces?.elevation0
              : theme.palette.background.paper,
          '& fieldset': {
            borderColor: theme.palette.dividers?.divider,
            transition: theme.transitions.create([
              'border-color',
              'box-shadow',
            ]),
          },
          [`&:hover .${outlinedInputClasses.notchedOutline}`]: {
            borderColor: theme.palette.dividers?.dividerStrong,
          },
          [`&.Mui-focused .${outlinedInputClasses.notchedOutline}`]: {
            borderColor: theme.palette.dividers?.dividerStronger,
            borderWidth: 1,
            boxShadow: `0 0 0 2px ${
              theme.palette.mode === 'dark'
                ? 'rgba(163, 145, 255, 0.25)'
                : 'rgba(107, 22, 237, 0.18)'
            }`,
          },
          [`&:disabled .${outlinedInputClasses.notchedOutline}`]: {
            borderColor: theme.palette.dividers?.contour,
          },
        }),
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: ({ theme }) => ({
          ...theme.typography.inputText,
        }),
      },
    },
    MuiFormGroup: {
      styleOverrides: {
        root: () => ({
          '> *:first-child': {
            marginTop: 0,
          },
        }),
      },
    },
    MuiFormControl: {
      styleOverrides: {
        root: ({ theme }) => ({
          '.MuiInputLabel-root': {
            color: theme.palette.text.secondary,
            '&.Mui-focused': {
              color: theme.palette.text.primary,
            },
          },
        }),
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          fontSize: '12px',
          fontWeight: 400,
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: {
          minHeight: '32px',
          '.MuiButtonBase-root': {
            fontSize: '14px',
            fontWeight: 500,
            padding: '8px 12px',
          },
          '.MuiTabs-indicator': {
            height: '2px',
            borderRadius: '2px 2px 0 0',
          },
          '.MuiTabScrollButton-root': {
            '&.Mui-disabled': {
              opacity: 0.1,
            },
          },
        },
      },
      variants: [
        {
          // Secondary tabs nested in a card, section or dialog. Not scrollable,
          // so keep it to a handful of short labels.
          props: { variant: 'compact' },
          style: ({ theme }) => ({
            '.MuiButtonBase-root': {
              minHeight: theme.spacing(4),
              padding: theme.spacing(0.75, 1.5),
              fontSize: theme.typography.body2.fontSize,
            },
            '.MuiTabs-indicator': {
              height: '2px',
            },
          }),
        },
      ],
    },
    MuiDialog: {
      styleOverrides: {
        // When a dialog is taller than the viewport (scroll="body"), MUI
        // auto-focuses the Paper and the browser scrolls it into view, which
        // otherwise clips the 32px top margin. Reserving scroll padding keeps
        // the top (and bottom) margin visible. Has no effect on dialogs that
        // fit within the viewport (no scroll needed).
        container: {
          scrollPaddingTop: BaseTheme.spacing(4),
          scrollPaddingBottom: BaseTheme.spacing(4),
        },
        paper: ({ theme }) => ({
          backgroundImage: 'none',
          border: `1px solid ${theme.palette.dividers?.divider}`,
          borderRadius: theme.spacing(1),
        }),
      },
    },
    MuiDialogTitle: {
      defaultProps: {
        component: 'h5',
        variant: 'h5',
      },
      styleOverrides: {
        root: {
          padding: BaseTheme.spacing(2),
        },
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: {
          padding: BaseTheme.spacing(2),
          paddingTop: `${BaseTheme.spacing(2)} !important`,
        },
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: {
          padding: BaseTheme.spacing(2),
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiPopover: {
      styleOverrides: {
        paper: ({ theme }) => ({
          border: `1px solid ${theme.palette.dividers?.divider}`,
          boxShadow: theme.shadows[6],
        }),
      },
    },
    MuiSwitch: {
      styleOverrides: {
        switchBase: ({ theme }) => ({
          '&.Mui-checked + .MuiSwitch-track': {
            backgroundColor: theme.palette.primary.main,
            opacity: 0.6,
          },
        }),
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: ({ theme }) => ({
          ...theme.typography.helperText,
          boxShadow: theme.shadows[8],
          ...(theme.palette.tooltips && {
            color: theme.palette.tooltips?.color,
            backgroundColor: theme.palette.tooltips?.background,
          }),
        }),
        arrow: ({ theme }) => ({
          ...(theme.palette.tooltips && {
            color: theme.palette.tooltips?.background,
          }),
        }),
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor: theme.palette.dividers?.divider,
          borderRadius: theme.shape.borderRadius,
          backgroundColor: theme.palette.surfaces?.elevation1,
          boxShadow: 'none',
          '&:before': {
            height: 0,
          },
          marginTop: '8px',
          '&.Mui-expanded': {
            marginTop: '8px',
          },
        }),
      },
    },
    MuiAccordionSummary: {
      styleOverrides: {
        root: () => ({
          '&.Mui-disabled': {
            opacity: '0.5 !important',
          },
        }),
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundImage: 'none',
          backgroundColor: theme.palette.surfaces?.elevation1,
          border: `1px solid ${theme.palette.dividers?.divider}`,
        }),
      },
      variants: [
        {
          props: { variant: 'grey' },
          style: ({ theme }) => ({
            border: `${theme.palette.dividers?.divider} 1px solid`,
            '.MuiCardHeader-root': {
              backgroundColor: theme.palette.surfaces?.elevation0,
              borderBottomColor: theme.palette.dividers?.divider,
              borderBottomWidth: 1,
              borderBottomStyle: 'solid',
              padding: `${theme.spacing(1.5)} ${theme.spacing(2)}`,
              '.MuiTypography-root': {
                ...theme.typography.sectionHeading,
              },
              '#database-icon, #network-node-icon': {
                path: { fill: theme.palette.text.primary },
              },
            },
            '.MuiCardContent': {
              py: 1,
              px: 2,
            },
          }),
        },
        {
          // Interactive surface card that can be picked. Radius is inherited
          // from shape.borderRadius (Paper default) on purpose. Selection is
          // driven by the `.selected` class so the whole look lives here, not
          // at each call site.
          props: { variant: 'selectable' },
          style: ({ theme }) => ({
            border: `1px solid ${theme.palette.dividers?.divider}`,
            backgroundColor: theme.palette.surfaces?.elevation1,
            transition: theme.transitions.create(
              ['border-color', 'background-color'],
              { duration: theme.transitions.duration.shorter }
            ),
            '&:hover': {
              backgroundColor: theme.palette.action.hover,
            },
            // One 2px ring (border hidden so it never reads as a double line),
            // matching ToggleCard's selected state.
            '&.selected': {
              borderColor: 'transparent',
              outline: `2px solid ${theme.palette.action.outlinedBorder}`,
              outlineOffset: '-1px',
            },
            // Non-interactive state (e.g. an in-grid notice), styled like a
            // disabled input: contour border + disabled text, no hover tint.
            '&.disabled': {
              borderColor: theme.palette.dividers?.contour,
              '&:hover': {
                backgroundColor: theme.palette.surfaces?.elevation1,
              },
              '& .MuiTypography-root': {
                color: theme.palette.text.disabled,
              },
            },
            // No grey CardActionArea overlay on hover/click; keyboard focus
            // still shows a crisp ring.
            '& .MuiCardActionArea-focusHighlight': { opacity: 0 },
            '& .MuiCardActionArea-root.Mui-focusVisible': {
              outline: `2px solid ${theme.palette.action.focusVisible}`,
              outlineOffset: '-2px',
            },
          }),
        },
        {
          // Dashed "add / browse" tile. Same no-overlay + focus-ring behaviour
          // as `selectable`; transparent so it reads as a placeholder slot.
          props: { variant: 'dashed' },
          style: ({ theme }) => ({
            border: `1px dashed ${theme.palette.dividers?.divider}`,
            backgroundColor: 'transparent',
            transition: theme.transitions.create('border-color', {
              duration: theme.transitions.duration.shorter,
            }),
            '&:hover': {
              borderColor: theme.palette.dividers?.dividerStrong,
            },
            '& .MuiCardActionArea-focusHighlight': { opacity: 0 },
            '& .MuiCardActionArea-root.Mui-focusVisible': {
              outline: `2px solid ${theme.palette.action.focusVisible}`,
              outlineOffset: '-2px',
            },
          }),
        },
      ],
    },
    MuiDateCalendar: {
      styleOverrides: {
        root: ({ theme }) => ({
          '.MuiPickersCalendarHeader-root': {
            marginTop: theme.spacing(2),
            marginBottom: theme.spacing(2),
          },
          '.MuiPickersCalendarHeader-label': {
            fontSize: theme.typography.inputText.fontSize,
            fontWeight: theme.typography.inputText.fontWeight,
          },
          '.MuiDayCalendar-weekDayLabel': {
            fontSize: theme.typography.helperText.fontSize,
            fontWeight: theme.typography.helperText.fontWeight,
            color: theme.palette.text.disabled,
          },
          '.MuiPickersDay-root': {
            fontSize: theme.typography.body2.fontSize,
            fontWeight: theme.typography.body2.fontWeight,
          },
        }),
      },
    },
    MuiMultiSectionDigitalClock: {
      styleOverrides: {
        root: () => ({
          '.MuiMultiSectionDigitalClockSection-root': {
            '&::after': {
              height: 'calc(100% - 40px - 2px)',
            },
          },
        }),
      },
    },
    MuiAlertTitle: {
      styleOverrides: {
        root: ({ theme }) => ({
          ...theme.typography.h6,
        }),
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: ({ theme, ownerState: { severity } }) => ({
          ...theme.typography.body2,
          borderRadius: theme.shape.borderRadius,
          borderWidth: '1px',
          borderStyle: 'solid',
          borderColor:
            theme.palette.mode === 'light'
              ? 'rgba(0, 0, 0, 0.08)'
              : alpha(theme.palette[severity!].main, 0.3),
          backgroundColor: theme.palette[severity!].surface,
        }),
        icon: ({ theme, ownerState: { severity } }) => ({
          color: `${theme.palette[severity!].contrastText} !important`,
        }),
        message: ({ theme, ownerState: { severity } }) => ({
          color: theme.palette[severity!].contrastText,
        }),
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
        },
        filled: ({ theme, ownerState: { color } }) => ({
          // @ts-ignore
          backgroundColor: theme.palette[color]?.surface,
          ...(color !== 'default' &&
            color !== undefined && {
              // @ts-ignore
              color: theme.palette[color]?.contrastText,
            }),
        }),
      },
      variants: [
        {
          // Extra-small chip, denser than `small` — for compact metadata tags.
          props: { size: 'xs' },
          style: ({ theme }) => ({
            height: 20,
            fontSize: '10px',
            '.MuiChip-label': {
              paddingLeft: theme.spacing(0.75),
              paddingRight: theme.spacing(0.75),
            },
            '.MuiChip-icon, .MuiChip-deleteIcon': {
              fontSize: '14px',
            },
          }),
        },
      ],
    },
    MuiTableHead: {
      styleOverrides: {
        root: ({ theme }) => ({
          '.MuiBadge-overlapCircular': {
            backgroundColor: 'transparent',
          },
          '.MuiTableCell-head': {
            fontSize: '11.5px',
            fontWeight: 600,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: theme.palette.text.secondary,
            backgroundColor: theme.palette.surfaces?.elevation0,
          },
        }),
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderBottomColor: theme.palette.dividers?.divider,
        }),
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: ({ theme }) => ({
          '&.MuiTableRow-hover:hover': {
            backgroundColor: theme.palette.action.hover,
          },
        }),
      },
    },

    MuiTableBody: {
      styleOverrides: {
        root: ({ theme }) => ({
          '#empty-state-icon': {
            path: {
              // complex selector we need in order to provide dark theme style for this icon, instead of having a separate one
              '&:not(:nth-child(n+8)), &:last-child': {
                stroke: theme.palette.text.primary,
              },
            },
          },
        }),
      },
    },
  },
});

export default baseThemeOptions;
