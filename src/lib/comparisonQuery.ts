import { useSyncExternalStore } from 'react';

// Controls share one pending query so two quick selections compose. Some browsers
// rate-limit history writes. Coalesce rapid address-bar updates without delaying the UI.
const changed = 'comparisonchange';
let pending: string | undefined;
let lastWrite = -Infinity;
let timer: number | undefined;
function publish() {
  timer = undefined;
  if (pending === undefined) return;
  const url = new URL(window.location.href);
  url.search = pending;
  window.history.replaceState(window.history.state, '', url);
  lastWrite = performance.now();
  pending = undefined;
}
function subscribe(callback: () => void) {
  function reset() {
    window.clearTimeout(timer);
    timer = undefined;
    pending = undefined;
    callback();
  }
  window.addEventListener('popstate', reset);
  window.addEventListener(changed, callback);
  return () => {
    window.removeEventListener('popstate', reset);
    window.removeEventListener(changed, callback);
  };
}
const getQuery = () => pending ?? window.location.search;
const getServerQuery = () => '';
export function useComparisonQuery() {
  const search = useSyncExternalStore(subscribe, getQuery, getServerQuery);
  return Object.fromEntries(new URLSearchParams(search));
}
export function changeComparison(patch: Record<string, string | undefined>) {
  const query = new URLSearchParams(getQuery());
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) query.delete(key);
    else query.set(key, value);
  }
  const search = query.size ? '?' + query.toString() : '';
  if (search === getQuery()) return;
  pending = search;
  const delay = lastWrite + 350 - performance.now();
  if (delay <= 0) {
    window.clearTimeout(timer);
    publish();
  } else if (timer === undefined) {
    timer = window.setTimeout(publish, delay);
  }
  window.dispatchEvent(new Event(changed));
}
