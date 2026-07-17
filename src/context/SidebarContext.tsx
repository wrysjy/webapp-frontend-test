"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

type SidebarContextValue = {
  isOpen: boolean;
  toggle: () => void;
  close: () => void;
  /** For navigation clicks: dismisses the mobile drawer, leaves desktop pinned. */
  closeOnMobile: () => void;
};

const SidebarContext = createContext<SidebarContextValue | null>(null);

const DESKTOP_QUERY = "(min-width: 768px)";

function subscribeToDesktopQuery(onChange: () => void) {
  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function isDesktopSnapshot() {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

export function SidebarProvider({ children }: { children: ReactNode }) {
  // Rendered closed on the server so the mobile drawer never flashes open.
  const isDesktop = useSyncExternalStore(
    subscribeToDesktopQuery,
    isDesktopSnapshot,
    () => false,
  );

  // `null` means the user hasn't touched the toggle yet, so the viewport
  // decides: pinned open on desktop, closed on mobile.
  const [override, setOverride] = useState<boolean | null>(null);
  const isOpen = override ?? isDesktop;

  const toggle = useCallback(() => setOverride(!isOpen), [isOpen]);
  const close = useCallback(() => setOverride(false), []);
  const closeOnMobile = useCallback(() => {
    if (!isDesktop) setOverride(false);
  }, [isDesktop]);

  const value = useMemo(
    () => ({ isOpen, toggle, close, closeOnMobile }),
    [isOpen, toggle, close, closeOnMobile],
  );

  return (
    <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>
  );
}

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
}
