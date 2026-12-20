const MAX_LIMIT = 50;

/** Escape user input before using it inside a RegExp (prevents ReDoS / regex injection). */
export const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Case-insensitive "contains" condition across several fields. */
export function buildSearchFilter(q, fields) {
  if (!q || !String(q).trim()) return {};
  const regex = new RegExp(escapeRegex(String(q).trim()), 'i');
  return { $or: fields.map((field) => ({ [field]: regex })) };
}

/**
 * Normalise list query params (page, limit, sort, q) with safe defaults.
 * `sortable` whitelists the fields a client may sort by; prefix with "-" for descending.
 */
export function parseListQuery(query = {}, { sortable = ['createdAt'], defaultSort = '-createdAt' } = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, Number.parseInt(query.limit, 10) || 10));

  const rawSort = typeof query.sort === 'string' ? query.sort : defaultSort;
  const field = rawSort.replace(/^-/, '');
  const sortField = sortable.includes(field) ? field : defaultSort.replace(/^-/, '');
  const direction = (sortable.includes(field) ? rawSort : defaultSort).startsWith('-') ? -1 : 1;

  return {
    page,
    limit,
    q: typeof query.q === 'string' ? query.q : '',
    sort: { [sortField]: direction, _id: direction },
  };
}
