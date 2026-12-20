import { instructionRepository } from '../repositories/index.js';
import { createResourceService } from './createResourceService.js';

export const instructionService = createResourceService({
  repository: instructionRepository,
  entityType: 'instruction',
  label: 'Instruction',
  searchFields: ['title', 'content'],
  sortable: ['title', 'updatedAt', 'createdAt'],
  defaultSort: '-updatedAt',
  filterKeys: ['category'],
  link: '/app/instructions',
  messages: {
    created: (i) => `Wrote instruction "${i.title}"`,
    updated: (i) => `Edited instruction "${i.title}"`,
    deleted: (i) => `Deleted instruction "${i.title}"`,
  },
});
