/**
 * Convierte una hora en formato 24h a formato 12h (AM/PM)
 * @param timeString - Hora en formato "HH:mm" (24h)
 * @returns Hora formateada en formato "h:mm AM/PM" (12h)
 * @example
 * formatTime("13:30") => "1:30 PM"
 * formatTime("09:15") => "9:15 AM"
 * formatTime("") => ""
 */
export const formatTime = (timeString: string): string => {
  if (!timeString) return '';
  const [hours, minutes] = timeString.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes} ${ampm}`;
};

/**
 * Formatea una fecha en formato ISO a fecha legible en español
 * @param dateString - Fecha en formato "YYYY-MM-DD"
 * @returns Fecha formateada como "día de mes de año" (ej: "22 de abril de 2026")
 */
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString + 'T00:00:00');
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  };
  return date.toLocaleDateString('es-ES', options);
};

/**
 * Formatea una fecha completa (con hora)
 * @param dateString - Fecha en formato "YYYY-MM-DD"
 * @param timeString - Hora en formato "HH:mm" (opcional)
 * @returns Fecha formateada con hora si se proporciona
 * @example
 * formatDateTime("2026-04-22", "14:30") => "22 de abril de 2026 - 2:30 PM"
 */
export const formatDateTime = (dateString: string, timeString?: string): string => {
  const date = formatDate(dateString);
  if (!timeString) return date;
  const time = formatTime(timeString);
  return `${date} - ${time}`;
};
