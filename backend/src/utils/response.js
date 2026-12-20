/**
 * Every successful response follows the same envelope:
 * { success: true, message?, data, pagination? }
 */
export function sendSuccess(res, { status = 200, message, data = null, pagination } = {}) {
  const body = { success: true };
  if (message) body.message = message;
  body.data = data;
  if (pagination) body.pagination = pagination;
  return res.status(status).json(body);
}
