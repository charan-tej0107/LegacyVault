import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

/** Query keys that depend on almost every write (dashboard widgets, timeline, bell). */
const DERIVED_KEYS = [['dashboard'], ['activity'], ['notifications'], ['search']];

export function useInvalidate() {
  const queryClient = useQueryClient();
  return (...keys) =>
    [...keys, ...DERIVED_KEYS].forEach((queryKey) => queryClient.invalidateQueries({ queryKey }));
}

/** Paginated list for a resource. Keeps the previous page visible while the next loads. */
export function useResourceList(key, service, params) {
  return useQuery({
    queryKey: [key, params],
    queryFn: () => service.list(params),
    placeholderData: keepPreviousData,
  });
}

/**
 * Create / update / delete mutations with cache invalidation and toasts.
 * Callers pass `onSuccess` per call (e.g. to close a modal); errors surface
 * through the returned mutation so forms can map field errors.
 */
export function useResourceMutations(key, service, label) {
  const invalidate = useInvalidate();
  const onSuccess = (message) => () => {
    invalidate([key]);
    toast.success(message);
  };

  const create = useMutation({ mutationFn: service.create, onSuccess: onSuccess(`${label} added`) });
  const update = useMutation({
    mutationFn: ({ id, data }) => service.update(id, data),
    onSuccess: onSuccess(`${label} updated`),
  });
  const remove = useMutation({
    mutationFn: service.remove,
    onSuccess: onSuccess(`${label} deleted`),
    onError: (error) => toast.error(error.message),
  });

  return { create, update, remove };
}
