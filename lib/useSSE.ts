"use client";

import { useEffect } from "react";

export function useSSE(onEvent: (event: string, data: unknown) => void) {
  useEffect(() => {
    const es = new EventSource("/api/stream");

    es.addEventListener("new_recommendations", (e) => {
      onEvent("new_recommendations", JSON.parse(e.data));
    });

    es.onerror = () => {
      es.close();
    };

    return () => es.close();
  }, [onEvent]);
}
