import slugifyLib from 'slugify';

/**
 * Generate URL-friendly slug from string
 * @param {string} text - Text to slugify
 * @returns {string} URL-friendly slug
 */
export function slugify(text) {
  return slugifyLib(text, {
    lower: true,
    strict: true,
    remove: /[*+~.()'"!:@]/g,
  });
}

/**
 * Generate unique slug by appending timestamp if needed
 * @param {string} text - Text to slugify
 * @param {boolean} makeUnique - Whether to add timestamp for uniqueness
 * @returns {string} Unique slug
 */
export function generateUniqueSlug(text, makeUnique = false) {
  const baseSlug = slugify(text);

  if (makeUnique) {
    const timestamp = Date.now().toString(36);
    return `${baseSlug}-${timestamp}`;
  }

  return baseSlug;
}
