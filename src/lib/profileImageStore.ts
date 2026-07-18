const STORAGE_KEY = "webapp.profileImage";

/**
 * localStorage is an external system, so it's read through
 * `useSyncExternalStore` rather than mirrored into state via an effect.
 * Writes go through `setProfileImage`, which notifies subscribers in this tab
 * (the native `storage` event only fires in *other* tabs).
 */
const listeners = new Set<() => void>();

let cached: string | null = null;
let hydrated = false;

function emit() {
  for (const listener of listeners) listener();
}

export function subscribeToProfileImage(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", handleStorageEvent);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("storage", handleStorageEvent);
    }
  };
}

function handleStorageEvent(event: StorageEvent) {
  if (event.key !== STORAGE_KEY) return;
  cached = event.newValue;
  emit();
}

export function getProfileImageSnapshot() {
  // The snapshot must be referentially stable between renders, so the value is
  // read from localStorage once and kept in `cached` afterwards.
  if (!hydrated) {
    cached = window.localStorage.getItem(STORAGE_KEY);
    hydrated = true;
  }
  return cached;
}

export function getProfileImageServerSnapshot(): string | null {
  return null;
}

export function setProfileImage(dataUrl: string | null) {
  cached = dataUrl;
  hydrated = true;
  try {
    if (dataUrl === null) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, dataUrl);
    }
  } catch {
    // Large images can exceed the quota; keep the in-memory value anyway.
  }
  emit();
}
