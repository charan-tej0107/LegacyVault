import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · LegacyVault` : 'LegacyVault · Secure your digital legacy';
  }, [title]);
}

/**
 * Opens a "create" modal when the URL contains ?new=1 (used by dashboard quick
 * actions) and reads an initial search term from ?q= (used by global search).
 */
export function useListPageParams() {
  const [params, setParams] = useSearchParams();
  const [createOpen, setCreateOpen] = useState(params.get('new') === '1');
  const initialQuery = params.get('q') ?? '';

  useEffect(() => {
    if (params.has('new')) {
      const next = new URLSearchParams(params);
      next.delete('new');
      setParams(next, { replace: true });
    }
  }, [params, setParams]);

  return { createOpen, setCreateOpen, initialQuery };
}
