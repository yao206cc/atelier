'use client';

import { useEffect } from 'react';

/**
 * Marks the document once React has hydrated, so progressive-enhancement tests
 * (and CSS, if needed) can tell when forms and buttons are wired up.
 */
export function HydrationMarker() {
  useEffect(() => {
    document.documentElement.dataset.hydrated = 'true';
  }, []);

  return null;
}
