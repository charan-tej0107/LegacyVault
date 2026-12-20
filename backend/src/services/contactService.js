import { contactRepository } from '../repositories/index.js';
import { createResourceService } from './createResourceService.js';

export const contactService = createResourceService({
  repository: contactRepository,
  entityType: 'contact',
  label: 'Contact',
  searchFields: ['name', 'relationship', 'email', 'phone'],
  sortable: ['name', 'priority', 'createdAt'],
  defaultSort: 'name',
  filterKeys: ['priority'],
  link: '/app/trusted-circle',
  messages: {
    created: (c) => `Added ${c.name} to your Trusted Circle`,
    updated: (c) => `Updated contact ${c.name}`,
    deleted: (c) => `Removed ${c.name} from your Trusted Circle`,
  },
});
