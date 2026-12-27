import { useEffect } from 'react';
import { DEFAULT_SITE_CMS_CONFIG } from '../../config/siteCmsConfig';
import { useShowroomStore } from '../../store/useShowroomStore';

function hexToRgbTuple(hex: string): string | null {
  const clean = hex.trim().replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}

export function ThemeRuntime() {
  const theme = useShowroomStore((s) => s.siteCms.theme);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-emerald-deep', theme.primaryColor);
    root.style.setProperty('--color-emerald-muted', theme.primaryHoverColor);
    root.style.setProperty('--color-beige-soft', theme.surfaceColor);
    root.style.setProperty('--color-beige-warm', theme.surfaceWarmColor);
    root.style.setProperty('--color-gold-subtle', theme.accentColor);
    root.style.setProperty('--color-gold-bright', theme.accentBrightColor);
    root.style.setProperty('--color-ink', theme.inkColor);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme.primaryColor);
    }

    if (theme.displayFont !== 'Cormorant Garamond') {
      const linkId = 'flora-cms-google-font';
      let link = document.getElementById(linkId) as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.id = linkId;
        link.rel = 'stylesheet';
        document.head.appendChild(link);
      }
      const familyParam =
        theme.displayFont === 'Playfair Display'
          ? 'Playfair+Display:ital,wght@0,400;0,600;0,700;1,400'
          : 'DM+Serif+Display:ital@0;1';
      link.href = `https://fonts.googleapis.com/css2?family=${familyParam}&display=swap`;
    }

    const def = DEFAULT_SITE_CMS_CONFIG.theme;
    const isCustomColors =
      theme.primaryColor.toLowerCase() !== def.primaryColor.toLowerCase() ||
      theme.primaryHoverColor.toLowerCase() !== def.primaryHoverColor.toLowerCase() ||
      theme.surfaceColor.toLowerCase() !== def.surfaceColor.toLowerCase() ||
      theme.surfaceWarmColor.toLowerCase() !== def.surfaceWarmColor.toLowerCase() ||
      theme.accentColor.toLowerCase() !== def.accentColor.toLowerCase() ||
      theme.accentBrightColor.toLowerCase() !== def.accentBrightColor.toLowerCase() ||
      theme.inkColor.toLowerCase() !== def.inkColor.toLowerCase();

    const styleId = 'flora-live-theme-overrides';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }

    const primaryRgb = hexToRgbTuple(theme.primaryColor) || '19 51 41';
    const hoverRgb = hexToRgbTuple(theme.primaryHoverColor) || '30 74 59';
    const surfaceRgb = hexToRgbTuple(theme.surfaceColor) || '246 241 233';
    const warmRgb = hexToRgbTuple(theme.surfaceWarmColor) || '235 226 211';
    const accentRgb = hexToRgbTuple(theme.accentColor) || '185 151 91';
    const brightRgb = hexToRgbTuple(theme.accentBrightColor) || '212 180 117';
    const inkRgb = hexToRgbTuple(theme.inkColor) || '24 34 30';

    const radiusRule =
      theme.cardRadius === 'sharp'
        ? `.rounded-2xl, .rounded-3xl { border-radius: 6px !important; } .rounded-xl { border-radius: 4px !important; }`
        : theme.cardRadius === 'soft'
        ? `.rounded-2xl { border-radius: 1.5rem !important; } .rounded-3xl { border-radius: 2rem !important; }`
        : '';

    const fontRule =
      theme.displayFont !== 'Cormorant Garamond'
        ? `.font-serif, h1, h2, h3, .font-serif-display { font-family: '${theme.displayFont}', Georgia, serif !important; }`
        : '';

    const colorRules = isCustomColors
      ? `
      body { background-color: ${theme.surfaceColor} !important; color: ${theme.inkColor} !important; }
      .bg-\\[\\#133329\\] { background-color: rgb(${primaryRgb} / var(--tw-bg-opacity, 1)) !important; }
      .hover\\:bg-\\[\\#133329\\]:hover { background-color: rgb(${primaryRgb} / var(--tw-bg-opacity, 1)) !important; }
      .bg-\\[\\#0e271f\\] { background-color: rgb(${primaryRgb} / 0.96) !important; }
      .hover\\:bg-\\[\\#1e4a3b\\]:hover { background-color: rgb(${hoverRgb} / var(--tw-bg-opacity, 1)) !important; }
      .text-\\[\\#133329\\] { color: rgb(${primaryRgb} / var(--tw-text-opacity, 1)) !important; }
      .text-\\[\\#133329\\]\\/85 { color: rgb(${primaryRgb} / 0.85) !important; }
      .text-\\[\\#133329\\]\\/80 { color: rgb(${primaryRgb} / 0.8) !important; }
      .text-\\[\\#133329\\]\\/75 { color: rgb(${primaryRgb} / 0.75) !important; }
      .border-\\[\\#133329\\] { border-color: rgb(${primaryRgb} / var(--tw-border-opacity, 1)) !important; }
      .border-\\[\\#133329\\]\\/15 { border-color: rgb(${primaryRgb} / 0.15) !important; }
      .border-\\[\\#133329\\]\\/12 { border-color: rgb(${primaryRgb} / 0.12) !important; }
      .border-\\[\\#133329\\]\\/10 { border-color: rgb(${primaryRgb} / 0.1) !important; }
      .bg-\\[\\#f6f1e9\\] { background-color: rgb(${surfaceRgb} / var(--tw-bg-opacity, 1)) !important; }
      .bg-\\[\\#ebe2d3\\]\\/75 { background-color: rgb(${warmRgb} / 0.75) !important; }
      .bg-\\[\\#ebe2d3\\]\\/45 { background-color: rgb(${warmRgb} / 0.45) !important; }
      .text-\\[\\#b9975b\\] { color: rgb(${accentRgb} / var(--tw-text-opacity, 1)) !important; }
      .hover\\:text-\\[\\#b9975b\\]:hover { color: rgb(${accentRgb} / var(--tw-text-opacity, 1)) !important; }
      .border-\\[\\#b9975b\\] { border-color: rgb(${accentRgb} / var(--tw-border-opacity, 1)) !important; }
      .bg-\\[\\#b9975b\\] { background-color: rgb(${accentRgb} / var(--tw-bg-opacity, 1)) !important; }
      .text-\\[\\#d4b475\\] { color: rgb(${brightRgb} / var(--tw-text-opacity, 1)) !important; }
      .bg-\\[\\#d4b475\\] { background-color: rgb(${brightRgb} / var(--tw-bg-opacity, 1)) !important; }
      .text-\\[\\#18221e\\] { color: rgb(${inkRgb} / var(--tw-text-opacity, 1)) !important; }
      .glass-alabaster { background: rgb(${surfaceRgb} / 0.92) !important; }
      .glass-emerald { background: linear-gradient(155deg, rgb(${primaryRgb} / 0.95) 0%, rgb(${hoverRgb} / 0.96) 100%) !important; }
    `
      : '';

    styleEl.textContent = `${colorRules}\n${fontRule}\n${radiusRule}`;
  }, [theme]);

  return null;
}
