"use client"

import { useCallback, useSyncExternalStore } from "react"

/**
 * True while the CSS media `query` holds. False on the server and while hydrating, so the first render matches the
 * server's. Prefer a Tailwind breakpoint; use this only where the two sizes need different elements. From SuprOS
 * (shell/use-media-query).
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!window.matchMedia) return () => {}
      const list = window.matchMedia(query)
      list.addEventListener("change", onChange)
      return () => list.removeEventListener("change", onChange)
    },
    [query]
  )
  return useSyncExternalStore(
    subscribe,
    () => (window.matchMedia ? window.matchMedia(query).matches : false),
    () => false
  )
}

const never = () => () => {}

/** True once the page is hydrated; false on the server and in the hydration pass. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    never,
    () => true,
    () => false
  )
}
