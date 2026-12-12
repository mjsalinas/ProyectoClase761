//utilidades para las fechas de los entrenamientos (columna workout_date, formato AAAA-MM-DD)

//convierte "AAAA-MM-DD" en una fecha local; devuelve null si el texto no es una fecha real
const parseDate = (value: string): Date | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  //si el mes o el dia no existen (ej. 2026-13-40), Date los "corre" y ya no coinciden
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  return date;
};

//valida que el texto sea una fecha real con el formato AAAA-MM-DD
export const isValidDate = (value: string) => parseDate(value) !== null;

//muestra la fecha en formato legible segun el idioma, ej. "5 de diciembre de 2026"
export const formatDate = (value: string, locale: string) => {
  const date = parseDate(value);
  if (!date) return value;
  return date.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });
};
