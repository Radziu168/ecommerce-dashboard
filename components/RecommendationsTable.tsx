"use client";

import { trpc } from "@/lib/trpc/client";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  createColumnHelper,
  SortingState,
} from "@tanstack/react-table";
import { useState } from "react";
import {
  approveRecommendation,
  dismissRecommendation,
} from "@/app/dashboard/actions";

type Recommendation = {
  id: number;
  productId: number;
  productName: string;
  currentPrice: number;
  action: string;
  suggestedPrice: number;
  confidence: string;
  reasoning: string;
  createdAt: string;
  status: string;
};

type Props = {
  recommendations: Recommendation[];
  onUpdate: () => void;
};

const columnHelper = createColumnHelper<Recommendation>();

export default function RecommendationsTable({
  recommendations,
  onApprove,
  onDismiss,
}: Props) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const updateStatus = trpc.price.updateRecommendationStatus.useMutation({
    onSuccess: () => onUpdate(),
  });

  const columns = [
    columnHelper.accessor("productName", {
      header: "Produkt",
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor("currentPrice", {
      header: "Obecna cena",
      cell: (info) => `${info.getValue()} PLN`,
    }),
    columnHelper.accessor("action", {
      header: "Akcja AI",
      cell: (info) => {
        const action = info.getValue();
        const icon =
          { lower: "📉", maintain: "⚪", raise: "📈" }[action] ?? "?";
        const color =
          { lower: "#ef4444", maintain: "#6b7280", raise: "#10b981" }[action] ??
          "#000";
        return (
          <span style={{ color, fontWeight: "bold" }}>
            {icon} {action.toUpperCase()}
          </span>
        );
      },
    }),
    columnHelper.accessor("suggestedPrice", {
      header: "Sugerowana cena",
      cell: (info) => `${info.getValue()} PLN`,
    }),
    columnHelper.accessor("confidence", {
      header: "Pewność",
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor("reasoning", {
      header: "Uzasadnienie",
      cell: (info) => (
        <span title={info.getValue()} style={{ cursor: "help" }}>
          {info.getValue().slice(0, 60)}...
        </span>
      ),
    }),
    columnHelper.display({
      id: "actions",
      header: "Decyzja",
      cell: ({ row }) => (
        <div style={{ display: "flex", gap: "6px" }}>
          <button
            onClick={async () => {
              await approveRecommendation(
                row.original.id,
                row.original.productId,
                row.original.suggestedPrice,
              );
              onApprove();
            }}
            style={{
              background: "#10b981",
              color: "white",
              border: "none",
              padding: "4px 10px",
              cursor: "pointer",
              borderRadius: "4px",
            }}
          >
            ✓ Zatwierdź
          </button>
          <button
            onClick={async () => {
              await dismissRecommendation(row.original.id);
              onDismiss();
            }}
            style={{
              background: "#ef4444",
              color: "white",
              border: "none",
              padding: "4px 10px",
              cursor: "pointer",
              borderRadius: "4px",
            }}
          >
            ✗ Odrzuć
          </button>
        </div>
      ),
    }),
  ];

  const table = useReactTable({
    data: recommendations,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  if (recommendations.length === 0) {
    return <p style={{ color: "#666" }}>Brak oczekujących rekomendacji.</p>;
  }

  return (
    <div style={{ overflowX: "auto" }}>
      <table
        border={1}
        cellPadding={8}
        style={{ borderCollapse: "collapse", width: "100%", fontSize: "13px" }}
      >
        <thead style={{ background: "#f3f4f6" }}>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  onClick={header.column.getToggleSortingHandler()}
                  style={{
                    cursor: "pointer",
                    textAlign: "left",
                    whiteSpace: "nowrap",
                  }}
                >
                  {flexRender(
                    header.column.columnDef.header,
                    header.getContext(),
                  )}
                  {header.column.getIsSorted() === "asc"
                    ? " ↑"
                    : header.column.getIsSorted() === "desc"
                      ? " ↓"
                      : ""}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id} style={{ borderBottom: "1px solid #e5e7eb" }}>
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
