"use client";

import { useState, useEffect, useRef } from "react";

const STORAGE_KEY = "ztris-welcome-msg";
const FALLBACK = "Let's build something great today.";

interface WelcomeContext {
  firstName?: string;
  projectCount?: number;
  scenarioCount?: number;
  createdAt?: string;
  lastUpdateAgo?: string;
}

export function useWelcomeMessage(context: WelcomeContext | null) {
  const [message, setMessage] = useState(FALLBACK);
  const [isReady, setIsReady] = useState(false);
  const fetchedRef = useRef(false);

  useEffect(() => {
    // Check sessionStorage first
    const cached = sessionStorage.getItem(STORAGE_KEY);
    if (cached) {
      setMessage(cached);
      setIsReady(true);
      return;
    }

    // Don't fetch until we have context
    if (!context) return;

    // Prevent StrictMode double-fetch
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    const controller = new AbortController();

    const h = new Date().getHours();
    const timeOfDay = h < 12 ? "morning" : h < 18 ? "afternoon" : "evening";

    fetch("/api/welcome-message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...context, timeOfDay }),
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error("fetch failed");
        return res.json();
      })
      .then((data) => {
        if (data.message) {
          sessionStorage.setItem(STORAGE_KEY, data.message);
          setMessage(data.message);
        }
        setIsReady(true);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        // Fallback gracefully
        setIsReady(true);
      });

    return () => controller.abort();
  }, [context]);

  return { message, isReady };
}
