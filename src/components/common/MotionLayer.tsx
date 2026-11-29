'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Progressive enhancements that should not leak into the server-rendered markup:
 * scroll-in reveals, a draggable before/after figure, and reduced-motion respect.
 * Everything degrades to a static, fully readable page without JavaScript.
 */
export function MotionLayer() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>('main section, main .page-head, main .gallery-card, main .product-card, main .case'),
    );
    if (targets.length === 0) return;

    if (reduce || !('IntersectionObserver' in window)) {
      targets.forEach((node) => node.classList.add('reveal', 'is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.06 },
    );

    targets.forEach((node, index) => {
      node.classList.add('reveal');
      node.style.transitionDelay = `${Math.min(index % 4, 3) * 60}ms`;
      observer.observe(node);
    });

    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    const cleanups: Array<() => void> = [];
    const nativeSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;

    document.querySelectorAll<HTMLElement>('.compare').forEach((figure) => {
      const range = figure.querySelector<HTMLInputElement>('input[type="range"]');
      if (!range || !nativeSetter) return;

      const setFromClientX = (clientX: number) => {
        const rect = figure.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        nativeSetter.call(range, String(Math.round(ratio * 100)));
        range.dispatchEvent(new Event('input', { bubbles: true }));
        range.dispatchEvent(new Event('change', { bubbles: true }));
      };

      const onPointerDown = (event: PointerEvent) => {
        if (event.target === range) return;
        figure.dataset.dragging = 'true';
        figure.setPointerCapture(event.pointerId);
        setFromClientX(event.clientX);
      };
      const onPointerMove = (event: PointerEvent) => {
        if (figure.dataset.dragging !== 'true') return;
        setFromClientX(event.clientX);
      };
      const onPointerUp = () => {
        delete figure.dataset.dragging;
      };

      figure.addEventListener('pointerdown', onPointerDown);
      figure.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      cleanups.push(() => {
        figure.removeEventListener('pointerdown', onPointerDown);
        figure.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
      });
    });

    return () => cleanups.forEach((cleanup) => cleanup());
  }, [pathname]);

  useEffect(() => {
    const header = document.querySelector('.site-header');
    if (!header) return;
    const onScroll = () => {
      header.classList.toggle('site-header--scrolled', window.scrollY > 16);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  return null;
}
