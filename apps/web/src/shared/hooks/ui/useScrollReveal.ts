"use client";
import { useEffect, useRef, useState } from "react";

export interface UseScrollRevealOptions {
  threshold?: number;
  rootMargin?: string;
}

type RevealCallback = (entry: IntersectionObserverEntry) => void;

// Un solo IntersectionObserver por combinación threshold/rootMargin, compartido por todas las tarjetas.
const sharedObservers = new Map<string, { observer: IntersectionObserver; callbacks: Map<Element, RevealCallback> }>();

function observeShared(node: Element, threshold: number, rootMargin: string, cb: RevealCallback) {
  const key = `${threshold}|${rootMargin}`;
  let entry = sharedObservers.get(key);
  if (!entry) {
    const callbacks = new Map<Element, RevealCallback>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) callbacks.get(e.target)?.(e);
      },
      { threshold, rootMargin }
    );
    entry = { observer, callbacks };
    sharedObservers.set(key, entry);
  }
  entry.callbacks.set(node, cb);
  entry.observer.observe(node);
  return () => {
    const current = sharedObservers.get(key);
    if (!current) return;
    current.callbacks.delete(node);
    current.observer.unobserve(node);
    if (current.callbacks.size === 0) {
      current.observer.disconnect();
      sharedObservers.delete(key);
    }
  };
}

/**
 * Progressive scroll-reveal hook.
 * Content remains visible if JS hasn't hydrated or if prefers-reduced-motion is active.
 */
export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(
  options: UseScrollRevealOptions = {}
) {
  const { threshold = 0.12, rootMargin = "0px 0px -40px 0px" } = options;
  const ref = useRef<T | null>(null);
  // Start as true on SSR so content is 100% visible if JS doesn't run
  const [isVisible, setIsVisible] = useState(true);
  const [isArmed, setIsArmed] = useState(false);
  // Se revela sin transición cuando un salto de scroll lo dejó por encima de la pantalla (nadie lo ve animarse).
  const [instant, setInstant] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof window === "undefined") return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIsVisible(true);
      return;
    }

    const rect = node.getBoundingClientRect();
    // If already in viewport on mount, keep visible without hiding
    if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
      setIsVisible(true);
      return;
    }

    setIsArmed(true);
    setIsVisible(false);

    const stop = observeShared(node, threshold, rootMargin, (e) => {
      // También se revela si el salto de scroll lo dejó por encima de la pantalla (si no, quedaba oculto).
      if (e.isIntersecting || e.boundingClientRect.bottom < 0) {
        if (!e.isIntersecting) setInstant(true);
        setIsVisible(true);
        stop();
      }
    });
    return stop;
  }, [threshold, rootMargin]);

  return { ref, isVisible, isArmed, instant };
}
