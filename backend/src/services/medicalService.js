import { medicalRepository } from '../repositories/index.js';
import { ApiError } from '../utils/ApiError.js';
import { activityService } from './activityService.js';

export const medicalService = {
  /** Returns the user's medical profile, or null when not created yet. */
  get(userId) {
    return medicalRepository.findOne({ user: userId });
  },

  /** Creates the profile on first save, updates it afterwards (one profile per user). */
  async upsert(userId, data) {
    let profile = await medicalRepository.findOne({ user: userId });
    const isNew = !profile;

    if (isNew) {
      profile = await medicalRepository.create({ ...data, user: userId });
    } else {
      profile.set(data);
      await profile.save();
    }

    await activityService.record({
      userId,
      action: isNew ? 'created' : 'updated',
      entityType: 'medical',
      entityId: profile._id,
      message: isNew ? 'Created medical profile' : 'Updated medical profile',
      notify: true,
      link: '/app/medical',
    });
    return profile;
  },

  async remove(userId) {
    const profile = await medicalRepository.findOne({ user: userId });
    if (!profile) throw ApiError.notFound('Medical profile not found');
    await medicalRepository.deleteOne({ _id: profile._id });
    await activityService.record({
      userId,
      action: 'deleted',
      entityType: 'medical',
      entityId: profile._id,
      message: 'Cleared medical profile',
    });
  },
};
