"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);

    const result = await signIn("credentials", {
      email: form.get("email"),
      password: form.get("password"),
      redirect: false,
    });

    if (result?.error) {
      setError("Nieprawidłowy email lub hasło");
    } else {
      router.push("/admin");
    }
  }

  return (
    <main
      style={{
        padding: "4rem",
        fontFamily: "monospace",
        maxWidth: "400px",
        margin: "0 auto",
      }}
    >
      <h1>Panel admina</h1>
      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
          marginTop: "2rem",
        }}
      >
        <input
          name="email"
          type="email"
          placeholder="Email"
          defaultValue="admin@example.com"
          style={{ padding: "0.5rem" }}
        />
        <input
          name="password"
          type="password"
          placeholder="Hasło"
          defaultValue="admin123"
          style={{ padding: "0.5rem" }}
        />
        {error && <p style={{ color: "red" }}>{error}</p>}
        <button type="submit" style={{ padding: "0.5rem", cursor: "pointer" }}>
          Zaloguj
        </button>
      </form>
    </main>
  );
}
