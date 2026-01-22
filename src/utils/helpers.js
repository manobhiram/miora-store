/**
 * Standard API response formatter
 * @param {boolean} success - Success status
 * @param {Object} data - Response data
 * @param {Object} error - Error object
 * @param {Object} pagination - Pagination metadata
 * @returns {Object} Formatted response
 */
export function apiResponse(success, data = null, error = null, pagination = null) {
  const response = { success };

  if (data) response.data = data;
  if (error) response.error = error;
  if (pagination) response.pagination = pagination;

  return response;
}

/**
 * Extract error message from error object
 * @param {Error} error - Error object
 * @returns {string} Error message
 */
export function getErrorMessage(error) {
  if (error.response?.data?.error?.message) {
    return error.response.data.error.message;
  }
  if (error.message) {
    return error.message;
  }
  return 'An unexpected error occurred';
}

/**
 * Generate order number
 * @returns {string} Unique order number
 */
export function generateOrderNumber() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `ORD-${timestamp}-${random}`;
}

/**
 * Calculate pagination metadata
 * @param {number} total - Total items
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @returns {Object} Pagination metadata
 */
export function getPaginationMeta(total, page, limit) {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}

/**
 * Format price to currency string
 * @param {number} price - Price amount
 * @param {string} currency - Currency code
 * @returns {string} Formatted price
 */
export function formatPrice(price, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(price);
}

/**
 * Format date to readable string
 * @param {Date|string} date - Date to format
 * @returns {string} Formatted date
 */
export function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Sanitize HTML string to prevent XSS
 * @param {string} html - HTML string
 * @returns {string} Sanitized string
 */
export function sanitizeHtml(html) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
  };
  const reg = /[&<>"'/]/ig;
  return html.replace(reg, (match) => map[match]);
}
