"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

type PriceHistoryItem = {
  id: number;
  price: number;
  scrapedAt: string;
  product: { name: string; source: string };
};

type Props = {
  data: PriceHistoryItem[];
};

export default function PriceChart({ data }: Props) {
  // Grupuj po dacie — pokaż średnią cenę per dzień
  const byDate = data.reduce(
    (acc, item) => {
      const date = item.scrapedAt.split("T")[0];
      if (!acc[date]) acc[date] = [];
      acc[date].push(item.price);
      return acc;
    },
    {} as Record<string, number[]>,
  );

  const chartData = Object.entries(byDate)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-14)
    .map(([date, prices]) => ({
      date,
      avgPrice: parseFloat(
        (prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2),
      ),
      minPrice: Math.min(...prices),
      maxPrice: Math.max(...prices),
    }));

  if (chartData.length === 0) {
    return <p style={{ color: "#666" }}>Brak danych historycznych.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} />
        <Tooltip />
        <Legend />
        <Line
          type="monotone"
          dataKey="avgPrice"
          stroke="#3b82f6"
          name="Średnia cena (£)"
          dot={false}
        />
        <Line
          type="monotone"
          dataKey="minPrice"
          stroke="#10b981"
          name="Min (£)"
          dot={false}
          strokeDasharray="4 4"
        />
        <Line
          type="monotone"
          dataKey="maxPrice"
          stroke="#ef4444"
          name="Max (£)"
          dot={false}
          strokeDasharray="4 4"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
