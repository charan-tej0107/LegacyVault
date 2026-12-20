import { Router } from 'express';
import authRoutes from './authRoutes.js';
import contactRoutes from './contactRoutes.js';
import documentRoutes from './documentRoutes.js';
import instructionRoutes from './instructionRoutes.js';
import medicalRoutes from './medicalRoutes.js';
import { activityRoutes, dashboardRoutes, notificationRoutes, searchRoutes } from './miscRoutes.js';
import profileRoutes from './profileRoutes.js';
import reminderRoutes from './reminderRoutes.js';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => res.json({ success: true, message: 'LegacyVault API is healthy' }));
apiRouter.use('/auth', authRoutes);
apiRouter.use('/documents', documentRoutes);
apiRouter.use('/contacts', contactRoutes);
apiRouter.use('/medical', medicalRoutes);
apiRouter.use('/instructions', instructionRoutes);
apiRouter.use('/reminders', reminderRoutes);
apiRouter.use('/activity', activityRoutes);
apiRouter.use('/notifications', notificationRoutes);
apiRouter.use('/dashboard', dashboardRoutes);
apiRouter.use('/search', searchRoutes);
apiRouter.use('/profile', profileRoutes);
