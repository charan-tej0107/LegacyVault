import { matchedData } from 'express-validator';
import { sendSuccess } from '../utils/response.js';

/** Only fields that passed validation reach the service (acts as a whitelist). */
export const validBody = (req) => matchedData(req, { locations: ['body'] });

/**
 * Builds standard CRUD handlers for an owner-scoped resource service.
 * Express 5 forwards rejected promises to the error handler, so no try/catch is needed.
 */
export function createResourceController(service, label) {
  return {
    async list(req, res) {
      const { items, pagination } = await service.list(req.user._id, req.query);
      sendSuccess(res, { data: items, pagination });
    },

    async get(req, res) {
      const item = await service.getOwned(req.user._id, req.params.id);
      sendSuccess(res, { data: item });
    },

    async create(req, res) {
      const item = await service.create(req.user._id, validBody(req));
      sendSuccess(res, { status: 201, message: `${label} created`, data: item });
    },

    async update(req, res) {
      const item = await service.update(req.user._id, req.params.id, validBody(req));
      sendSuccess(res, { message: `${label} updated`, data: item });
    },

    async remove(req, res) {
      await service.remove(req.user._id, req.params.id);
      sendSuccess(res, { message: `${label} deleted` });
    },
  };
}
