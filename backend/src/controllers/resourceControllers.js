import { contactService } from '../services/contactService.js';
import { instructionService } from '../services/instructionService.js';
import { reminderService } from '../services/reminderService.js';
import { createResourceController } from './createResourceController.js';

export const contactController = createResourceController(contactService, 'Contact');
export const instructionController = createResourceController(instructionService, 'Instruction');
export const reminderController = createResourceController(reminderService, 'Reminder');
