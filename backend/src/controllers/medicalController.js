import { medicalService } from '../services/medicalService.js';
import { sendSuccess } from '../utils/response.js';
import { validBody } from './createResourceController.js';

export const medicalController = {
  async get(req, res) {
    sendSuccess(res, { data: await medicalService.get(req.user._id) });
  },

  async upsert(req, res) {
    const profile = await medicalService.upsert(req.user._id, validBody(req));
    sendSuccess(res, { message: 'Medical profile saved', data: profile });
  },

  async remove(req, res) {
    await medicalService.remove(req.user._id);
    sendSuccess(res, { message: 'Medical profile cleared' });
  },
};
