import { auth } from "@/auth";
import { signOut } from "@/auth";
import { redirect } from "next/navigation";

async function logout() {
  "use server";
  await signOut({ redirectTo: "/login" });
}

export default async function AdminPage() {
  const session = await auth();
  if (!session) redirect("/login");

  return (
    <main style={{ padding: "2rem", fontFamily: "monospace" }}>
      <h1>Panel admina</h1>
      <p>Zalogowany jako: {session.user?.email}</p>
      <p>Rola: {(session.user as any)?.role}</p>
      <form action={logout}>
        <button
          type="submit"
          style={{
            marginTop: "1rem",
            padding: "0.5rem 1rem",
            cursor: "pointer",
          }}
        >
          Wyloguj
        </button>
      </form>
    </main>
  );
}
