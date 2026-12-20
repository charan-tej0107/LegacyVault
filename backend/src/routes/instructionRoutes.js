import { instructionController } from '../controllers/resourceControllers.js';
import {
  createInstructionRules,
  listInstructionRules,
  updateInstructionRules,
} from '../validators/instructionValidators.js';
import { resourceRouter } from './resourceRouter.js';

export default resourceRouter(instructionController, {
  list: listInstructionRules,
  create: createInstructionRules,
  update: updateInstructionRules,
});
