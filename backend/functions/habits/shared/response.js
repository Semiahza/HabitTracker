// shared/response.js
// HTTP response helper untuk semua Lambda functions

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
  "Content-Type": "application/json",
};

/**
 * Sukses response
 * @param {object|array} data
 * @param {number} statusCode - default 200
 */
export const success = (data, statusCode = 200) => ({
  statusCode,
  headers: CORS_HEADERS,
  body: JSON.stringify(data),
});

/**
 * Error response
 * @param {string} message
 * @param {number} statusCode - default 500
 * @param {string} code - error code string
 */
export const error = (message, statusCode = 500, code = "INTERNAL_ERROR") => ({
  statusCode,
  headers: CORS_HEADERS,
  body: JSON.stringify({ error: message, code }),
});

/**
 * CORS preflight response (untuk OPTIONS requests)
 */
export const cors = () => ({
  statusCode: 200,
  headers: CORS_HEADERS,
  body: "",
});
