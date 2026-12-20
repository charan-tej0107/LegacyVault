import { reminderController } from '../controllers/resourceControllers.js';
import { createReminderRules, listReminderRules, updateReminderRules } from '../validators/reminderValidators.js';
import { resourceRouter } from './resourceRouter.js';

export default resourceRouter(reminderController, {
  list: listReminderRules,
  create: createReminderRules,
  update: updateReminderRules,
});
