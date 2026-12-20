import fs from 'node:fs';
import { documentService } from '../services/documentService.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/response.js';
import { validBody } from './createResourceController.js';

export const documentController = {
  async list(req, res) {
    const { items, pagination } = await documentService.list(req.user._id, req.query);
    sendSuccess(res, { data: items, pagination });
  },

  async get(req, res) {
    const doc = await documentService.getById(req.user._id, req.params.id);
    sendSuccess(res, { data: doc });
  },

  async create(req, res) {
    const doc = await documentService.create(req.user._id, validBody(req), req.file);
    sendSuccess(res, { status: 201, message: 'Document uploaded', data: doc });
  },

  async update(req, res) {
    const doc = await documentService.update(req.user._id, req.params.id, validBody(req), req.file);
    sendSuccess(res, { message: 'Document updated', data: doc });
  },

  async remove(req, res) {
    await documentService.remove(req.user._id, req.params.id);
    sendSuccess(res, { message: 'Document deleted' });
  },

  /** Streams the file to its owner. ?download=1 forces a download instead of inline preview. */
  async file(req, res) {
    const file = await documentService.getFile(req.user._id, req.params.id);
    if (!fs.existsSync(file.path)) throw ApiError.notFound('File is missing from storage');

    const disposition = req.query.download === '1' ? 'attachment' : 'inline';
    res.setHeader('Content-Type', file.mimeType);
    res.setHeader('Content-Disposition', `${disposition}; filename*=UTF-8''${encodeURIComponent(file.originalName)}`);
    res.setHeader('Cache-Control', 'private, no-store');
    fs.createReadStream(file.path).pipe(res);
  },
};
