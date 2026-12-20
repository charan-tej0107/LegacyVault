import { ApiError } from '../utils/ApiError.js';
import { buildSearchFilter, parseListQuery } from '../utils/query.js';
import { activityService } from './activityService.js';

/**
 * Factory for owner-scoped CRUD services (contacts, instructions, reminders...).
 * Every query is filtered by the owner's id, so users can never read or change
 * another user's data, and every write is recorded in the activity timeline.
 *
 * @param {object} config
 * @param {import('../repositories/BaseRepository.js').BaseRepository} config.repository
 * @param {string} config.entityType   activity entity type, e.g. 'contact'
 * @param {string} config.label        human label used in messages, e.g. 'Contact'
 * @param {string[]} config.searchFields fields matched by ?q=
 * @param {string[]} config.sortable   fields allowed in ?sort=
 * @param {string[]} [config.filterKeys] exact-match query filters, e.g. ['priority']
 * @param {object} config.messages     { created(doc), updated(doc), deleted(doc) } -> string
 * @param {string} config.link         client route for notifications
 */
export function createResourceService({
  repository,
  entityType,
  label,
  searchFields,
  sortable,
  defaultSort = '-createdAt',
  filterKeys = [],
  messages,
  link,
}) {
  async function getOwned(userId, id) {
    const doc = await repository.findOne({ _id: id, user: userId });
    if (!doc) throw ApiError.notFound(`${label} not found`);
    return doc;
  }

  const log = (userId, action, doc, notify = false) =>
    activityService.record({
      userId,
      action,
      entityType,
      entityId: doc._id,
      message: messages[action](doc),
      notify,
      link,
      type: action === 'deleted' ? 'info' : 'success',
    });

  return {
    getOwned,

    list(userId, query = {}) {
      const { page, limit, sort, q } = parseListQuery(query, { sortable, defaultSort });
      const filter = { user: userId, ...buildSearchFilter(q, searchFields) };
      for (const key of filterKeys) {
        if (typeof query[key] === 'string' && query[key]) filter[key] = query[key];
      }
      return repository.paginate(filter, { page, limit, sort });
    },

    async create(userId, data) {
      const doc = await repository.create({ ...data, user: userId });
      await log(userId, 'created', doc, true);
      return doc;
    },

    async update(userId, id, data, { action = 'updated' } = {}) {
      const doc = await getOwned(userId, id);
      doc.set(data);
      await doc.save();
      await log(userId, action, doc);
      return doc;
    },

    async remove(userId, id) {
      const doc = await getOwned(userId, id);
      await repository.deleteOne({ _id: doc._id });
      await log(userId, 'deleted', doc);
      return doc;
    },
  };
}
