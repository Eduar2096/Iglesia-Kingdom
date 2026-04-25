/**
 * Genera array de horas en formato 12h (AM/PM)
 * Retorna: ["1:00 AM", "1:30 AM", ..., "11:30 PM"]
 */
export const generateTimeOptions = (): string[] => {
  const options: string[] = [];
  
  for (let hours = 0; hours < 24; hours++) {
    for (let minutes = 0; minutes < 60; minutes += 30) {
      const hour12 = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
      const period = hours < 12 ? 'AM' : 'PM';
      const timeStr = `${hour12}:${minutes.toString().padStart(2, '0')} ${period}`;
      options.push(timeStr);
    }
  }
  
  return options;
};

/**
 * Convierte formato 12h (AM/PM) a 24h (HH:mm)
 * Ejemplo: "2:30 PM" → "14:30"
 */
export const convert12hTo24h = (time12h: string): string => {
  const regex = /(\d{1,2}):(\d{2})\s(AM|PM)/;
  const match = time12h.match(regex);
  
  if (!match) return '';
  
  let [, hourStr, minuteStr, period] = match;
  let hour = parseInt(hourStr);
  const minute = minuteStr;
  
  if (period === 'AM') {
    if (hour === 12) hour = 0;
  } else {
    if (hour !== 12) hour += 12;
  }
  
  return `${hour.toString().padStart(2, '0')}:${minute}`;
};

/**
 * Convierte formato 24h (HH:mm) a 12h (AM/PM)
 * Ejemplo: "14:30" → "2:30 PM"
 */
export const convert24hTo12h = (time24h: string): string => {
  if (!time24h) return '';
  
  const [hourStr, minuteStr] = time24h.split(':');
  let hour = parseInt(hourStr);
  
  const period = hour < 12 ? 'AM' : 'PM';
  if (hour === 0) hour = 12;
  else if (hour > 12) hour -= 12;
  
  return `${hour}:${minuteStr} ${period}`;
};
