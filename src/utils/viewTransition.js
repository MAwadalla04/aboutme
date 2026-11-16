import { flushSync } from 'react-dom';

export const supportsViewTransition = () =>
  typeof document !== 'undefined' && typeof document.startViewTransition === 'function';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

let latestTransition = 0;

/**
 * Runs a React state update inside a same-document view transition.
 * `mark` names the transition on <html> (data-<mark>) so CSS can style its pseudo-elements;
 * the marker is removed only by the transition that is still the latest, so a rapid
 * second trigger keeps its own styling. The update always applies, even when the
 * transition is skipped or aborted.
 */
export const runViewTransition = (update, { mark, value = '', onReady, afterUpdate, onFinish } = {}) => {
  const root = document.documentElement;
  const token = ++latestTransition;
  if (mark) root.setAttribute(`data-${mark}`, value);

  const transition = document.startViewTransition(() => {
    flushSync(update);
    afterUpdate?.();
  });

  transition.ready.then(() => onReady?.()).catch(() => {});
  transition.finished.catch(() => {}).finally(() => {
    if (token !== latestTransition) return;
    if (mark) root.removeAttribute(`data-${mark}`);
    onFinish?.();
  });
};
