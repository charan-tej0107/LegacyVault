/**
 * Thin data-access layer over a Mongoose model. Services depend on repositories
 * rather than models directly, which keeps query details in one place and makes
 * the service layer easy to reason about and test.
 */
export class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  create(data) {
    return this.model.create(data);
  }

  findOne(filter, projection) {
    return this.model.findOne(filter, projection);
  }

  find(filter = {}, { sort = { createdAt: -1 }, limit, select, lean = true } = {}) {
    let query = this.model.find(filter).sort(sort);
    if (limit) query = query.limit(limit);
    if (select) query = query.select(select);
    return lean ? query.lean() : query;
  }

  async paginate(filter = {}, { page = 1, limit = 10, sort = { createdAt: -1 } } = {}) {
    const [items, total] = await Promise.all([
      this.model
        .find(filter)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit),
      this.model.countDocuments(filter),
    ]);
    return {
      items,
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    };
  }

  count(filter = {}) {
    return this.model.countDocuments(filter);
  }

  deleteOne(filter) {
    return this.model.deleteOne(filter);
  }

  deleteMany(filter) {
    return this.model.deleteMany(filter);
  }

  updateOne(filter, update) {
    return this.model.updateOne(filter, update);
  }

  findOneAndUpdate(filter, update, options = {}) {
    return this.model.findOneAndUpdate(filter, update, { returnDocument: 'after', ...options });
  }

  updateMany(filter, update) {
    return this.model.updateMany(filter, update);
  }

  aggregate(pipeline) {
    return this.model.aggregate(pipeline);
  }
}
