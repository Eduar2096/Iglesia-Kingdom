/**
 * Genera un slug a partir de un texto
 * @param text - Texto a convertir en slug
 * @returns Slug válido para URLs
 * @example
 * generateSlug("Conferencia de Liderazgo") => "conferencia-de-liderazgo"
 */
export const generateSlug = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove accents
    .replace(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric with hyphens
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
};

/**
 * Validar si un texto es un slug válido
 */
export const isValidSlug = (slug: string): boolean => {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
};
