// shared/auth.js
// Ekstrak userId (Cognito sub) dari JWT yang sudah diverifikasi API Gateway

/**
 * Ambil userId dari event context setelah Cognito Authorizer memverifikasi token.
 * API Gateway secara otomatis mengisi requestContext.authorizer.claims
 * setelah validasi oleh Cognito User Pool Authorizer.
 *
 * @param {object} event - Lambda event object
 * @returns {string} userId (Cognito sub)
 * @throws {Error} jika token tidak ada atau tidak valid
 */
export const getUserId = (event) => {
  try {
    // Dari Cognito User Pool Authorizer (REST API)
    const claims = event.requestContext?.authorizer?.claims;
    if (claims?.sub) {
      return claims.sub;
    }

    // Fallback: dari HTTP API JWT Authorizer
    const jwt = event.requestContext?.authorizer?.jwt;
    if (jwt?.claims?.sub) {
      return jwt.claims.sub;
    }

    throw new Error("User ID tidak ditemukan dalam token");
  } catch (err) {
    throw new Error("Unauthorized: " + err.message);
  }
};

/**
 * Parse request body (JSON)
 * @param {object} event - Lambda event
 * @returns {object} parsed body
 */
export const parseBody = (event) => {
  if (!event.body) return {};
  try {
    return typeof event.body === "string" ? JSON.parse(event.body) : event.body;
  } catch {
    throw new Error("Request body tidak valid (bukan JSON)");
  }
};
