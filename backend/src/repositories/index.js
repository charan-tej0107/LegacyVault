import { ActivityLog, Contact, Instruction, MedicalProfile, Notification, Reminder, User } from '../models/index.js';
import { BaseRepository } from './BaseRepository.js';

export { documentRepository } from './documentRepository.js';

export const userRepository = new BaseRepository(User);
export const contactRepository = new BaseRepository(Contact);
export const medicalRepository = new BaseRepository(MedicalProfile);
export const instructionRepository = new BaseRepository(Instruction);
export const reminderRepository = new BaseRepository(Reminder);
export const activityRepository = new BaseRepository(ActivityLog);
export const notificationRepository = new BaseRepository(Notification);
