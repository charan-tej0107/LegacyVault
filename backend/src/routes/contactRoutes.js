import { contactController } from '../controllers/resourceControllers.js';
import { createContactRules, listContactRules, updateContactRules } from '../validators/contactValidators.js';
import { resourceRouter } from './resourceRouter.js';

export default resourceRouter(contactController, {
  list: listContactRules,
  create: createContactRules,
  update: updateContactRules,
});
