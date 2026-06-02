"use client";

import Image from "next/image";
import { trpc } from "@/lib/trpc/client";

export default function Home() {
  const { data, isLoading, error, refetch } = trpc.product.list.useQuery();
  const deleteMutation = trpc.product.delete.useMutation({
    onSuccess: () => refetch(),
    onError: (e) => alert("Błąd: " + e.message),
  });

  if (isLoading) return <p>Ładowanie...</p>;
  if (error) return <p>Błąd: {error.message}</p>;

  return (
    <main style={{ padding: "2rem", fontFamily: "monospace" }}>
      <h1>Produkty ({data?.length})</h1>
      <table
        border={1}
        cellPadding={8}
        style={{ marginTop: "1rem", borderCollapse: "collapse" }}
      >
        <thead>
          <tr>
            <th>Nazwa</th>
            <th>SKU</th>
            <th>Cena</th>
            <th>Stan</th>
            <th>Kategoria</th>
          </tr>
        </thead>
        <tbody>
          {data?.map((product) => (
            <tr key={product.id}>
              <td>{product.name}</td>
              <td>{product.sku}</td>
              <td>{product.price} PLN</td>
              <td>{product.stock}</td>
              <td>{product.category.name}</td>
              <td>
                <button
                  onClick={() => deleteMutation.mutate({ id: product.id })}
                >
                  Usuń
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
