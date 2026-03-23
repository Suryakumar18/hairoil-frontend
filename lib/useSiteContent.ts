import { useState, useEffect } from 'react';
import api from './api';

// Module-level cache so re-renders don't re-fetch
const cache: Record<string, Record<string, unknown>> = {};

export function useSiteContent(section: string): Record<string, unknown> {
  const [data, setData] = useState<Record<string, unknown>>(cache[section] || {});

  useEffect(() => {
    if (cache[section]) { setData(cache[section]); return; }
    api.get(`/site-content/${section}`)
      .then(r => {
        const content = (r.data?.content || {}) as Record<string, unknown>;
        cache[section] = content;
        setData(content);
      })
      .catch(() => {}); // silently fall back to static defaults
  }, [section]);

  return data;
}
