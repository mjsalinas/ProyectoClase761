export const palette = {
  richBlack: '#05161A',
  darkTeal: '#072E33',
  teal: '#0C7075',
  brightTeal: '#0F969C',
  skyBlue: '#6DA5C0',
  steelBlue: '#294D61',
} as const;

// Colores por rol. Los componentes usan estos nombres, nunca los hex directos,
// para poder cambiar la paleta en un solo lugar.
export const colors = {
  background: palette.richBlack,
  surface: palette.darkTeal,
  primary: palette.brightTeal,
  primaryPressed: palette.teal,
  secondary: palette.steelBlue,
  accent: palette.skyBlue,
  border: palette.steelBlue,

  // Fuera de la paleta: hacen falta un texto claro y un color de error
  // legibles sobre fondos oscuros.
  text: '#F2F7F8',
  textMuted: palette.skyBlue,
  onPrimary: palette.richBlack,
  error: '#F28B82',
} as const;