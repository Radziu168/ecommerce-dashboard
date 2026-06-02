"use client";

import { trpc } from "@/lib/trpc/client";
import { useCallback, useState } from "react";
import { useSSE } from "@/lib/useSSE";
import PriceChart from "@/components/PriceChart";
import RecommendationsTable from "@/components/RecommendationsTable";

export default function DashboardPage() {
  const {
    data: recommendations,
    isLoading: recsLoading,
    refetch,
  } = trpc.price.recommendations.useQuery();
  const { data: history, isLoading: histLoading } =
    trpc.price.competitorHistory.useQuery();
  const [lastUpdate, setLastUpdate] = useState<string | null>(null);

  const handleSSEEvent = useCallback(
    (event: string) => {
      if (event === "new_recommendations") {
        refetch();
        setLastUpdate(new Date().toLocaleTimeString("pl-PL"));
      }
    },
    [refetch],
  );

  useSSE(handleSSEEvent);

  if (recsLoading || histLoading)
    return (
      <main style={{ padding: "2rem", fontFamily: "monospace" }}>
        <p>Ładowanie danych...</p>
      </main>
    );

  return (
    <main
      style={{
        padding: "2rem",
        fontFamily: "monospace",
        maxWidth: "1200px",
        margin: "0 auto",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "0.5rem",
        }}
      >
        <h1>E-commerce Intelligence Dashboard</h1>
        {lastUpdate && (
          <span style={{ fontSize: "12px", color: "#10b981" }}>
            ● Zaktualizowano: {lastUpdate}
          </span>
        )}
      </div>
      <p style={{ color: "#666", marginBottom: "2rem" }}>
        Ceny konkurencji: {history?.length ?? 0} rekordów | Rekomendacje:{" "}
        {recommendations?.length ?? 0} oczekujących
      </p>

      <section style={{ marginBottom: "2rem" }}>
        <h2>Historia cen konkurencji</h2>
        <PriceChart data={history ?? []} />
      </section>

      <section>
        <h2>Rekomendacje cenowe AI</h2>
        <RecommendationsTable
          recommendations={recommendations ?? []}
          onApprove={refetch}
          onDismiss={refetch}
        />
      </section>
    </main>
  );
}
