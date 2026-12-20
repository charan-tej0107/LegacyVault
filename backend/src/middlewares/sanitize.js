/**
 * Strips keys that start with "$" or contain "." from user input to prevent
 * MongoDB operator injection (e.g. { "email": { "$gt": "" } }).
 *
 * Written in-house because express-mongo-sanitize is incompatible with Express 5,
 * where req.query is a read-only getter.
 */
function clean(value) {
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !key.startsWith('$') && !key.includes('.'))
        .map(([key, val]) => [key, clean(val)]),
    );
  }
  return value;
}

export function mongoSanitize(req, _res, next) {
  if (req.body) req.body = clean(req.body);
  if (req.params) req.params = clean(req.params);
  // Express 5 re-parses req.query on every access, so freeze a sanitised copy.
  const sanitizedQuery = clean(req.query);
  Object.defineProperty(req, 'query', { value: sanitizedQuery, writable: true, configurable: true });
  next();
}
