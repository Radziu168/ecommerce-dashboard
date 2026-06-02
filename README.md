# E-commerce Intelligence Dashboard

Next.js 15 frontend z tRPC, Prisma i panelem rekomendacji cenowych AI.

## Architektura

```
ecommerce-dashboard/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/   ← NextAuth handlers
│   │   ├── notify/               ← Webhook od Pythona (triggeruje SSE)
│   │   ├── stream/               ← SSE endpoint (real-time updates)
│   │   └── trpc/[trpc]/          ← tRPC HTTP handler
│   ├── admin/                    ← Panel admina (chroniony)
│   ├── dashboard/                ← Dashboard cen (chroniony)
│   │   ├── actions.ts            ← Server Actions: zatwierdź/odrzuć cenę
│   │   └── page.tsx
│   └── login/                    ← Strona logowania
├── components/
│   ├── PriceChart.tsx            ← Recharts wykres historii cen
│   └── RecommendationsTable.tsx  ← TanStack Table z akcjami
├── lib/
│   ├── prisma.ts                 ← Singleton Prisma Client (better-sqlite3)
│   ├── woocommerce.ts            ← WooCommerce REST API client
│   ├── useSSE.ts                 ← Hook do Server-Sent Events
│   └── trpc/
│       ├── server.ts             ← Inicjalizacja tRPC + context
│       ├── router.ts             ← Routery: product, price
│       └── client.ts             ← tRPC React Query client
├── prisma/
│   ├── schema.prisma             ← Modele: Product, Category, PriceHistory...
│   ├── seed.ts                   ← Seed 20 produktów (Faker.js)
│   └── dev.db                    ← SQLite (zawiera też dane z Pythona)
├── proxy.ts                      ← Middleware: ochrona /admin i /dashboard
└── auth.ts                       ← NextAuth v5: Credentials provider
```

### Przepływ danych

```
Python pipeline (Ecommerce-Pricescrapper-Automation)
        │
        ├── zapisuje → price_history.db
        │
        └── POST /api/notify → SSE broadcast → dashboard odświeża się
                                      ↓
                             tRPC price.recommendations
                                      ↓
                          RecommendationsTable (TanStack)
                                      ↓
                    Zatwierdź → Server Action → WooCommerce PUT
                    Odrzuć   → Server Action → status: dismissed
```

---

## Wymagania

- Node.js 18+
- npm 9+
- WooCommerce (lokalnie przez LocalWP lub hosting)

---

## Setup od zera

### 1. Klonuj repo i zainstaluj zależności

```bash
git clone <repo-url> ecommerce-dashboard
cd ecommerce-dashboard
npm install
```

### 2. Zmienne środowiskowe

Skopiuj przykładowy plik i uzupełnij wartości:

```bash
cp .env.example .env
```

```env
# Generuj przez: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
AUTH_SECRET="wygenerowany_sekret"

# Ścieżka do bazy SQLite
DATABASE_URL="file:./prisma/dev.db"

# WooCommerce — Application Password (nie consumer key!)
# WP Admin → Użytkownicy → Profil → Application Passwords
WC_URL="http://twoj-sklep.local"
WC_USERNAME="twoja_nazwa_uzytkownika_wp"
WC_APP_PASSWORD="xxxx xxxx xxxx xxxx xxxx xxxx"

# Sekret dla webhooka od Pythona
NOTIFY_SECRET="losowy_string_min_16_znakow"
```

### 3. Baza danych

```bash
# Inicjalizuj schemat
npx prisma migrate dev --name init

# Wygeneruj Prisma Client
npx prisma generate

# Wypełnij bazę danymi testowymi (20 produktów)
npm run seed
```

### 4. Uruchom dev server

```bash
npm run dev
```

Aplikacja dostępna na `http://localhost:3000`

---

## Synchronizacja danych z Pythona

Po uruchomieniu `Ecommerce-Pricescrapper-Automation` pipeline, zsynchronizuj dane cenowe do bazy Next.js:

```bash
node scripts/sync_prices.js
```

Skrypt kopiuje tabele `competitor_products`, `price_history` i `price_recommendations` z bazy Pythona do `prisma/dev.db`.

---

## Dostęp do paneli

| URL                               | Opis                            | Dostęp           |
| --------------------------------- | ------------------------------- | ---------------- |
| `http://localhost:3000`           | Lista produktów                 | Publiczny        |
| `http://localhost:3000/dashboard` | Dashboard cen + rekomendacje AI | Wymaga logowania |
| `http://localhost:3000/admin`     | Panel admina                    | Wymaga logowania |
| `http://localhost:3000/login`     | Logowanie                       | Publiczny        |

**Dane logowania (development):**

- Email: `admin@example.com`
- Hasło: `admin123`

> ⚠️ Przed deployem na produkcję zmień credentials w `auth.ts` na weryfikację z bazy danych.

---

## API Endpoints

### tRPC

| Endpoint                           | Typ                  | Opis                           |
| ---------------------------------- | -------------------- | ------------------------------ |
| `product.list`                     | query                | Lista produktów z kategorią    |
| `product.byId`                     | query                | Pojedynczy produkt             |
| `product.create`                   | mutation (protected) | Utwórz produkt                 |
| `product.update`                   | mutation (protected) | Zaktualizuj produkt            |
| `product.delete`                   | mutation (protected) | Usuń produkt                   |
| `price.recommendations`            | query                | Oczekujące rekomendacje cenowe |
| `price.competitorHistory`          | query                | Historia cen konkurencji       |
| `price.updateRecommendationStatus` | mutation (protected) | Zmień status rekomendacji      |

### REST

| Endpoint      | Metoda | Opis                                |
| ------------- | ------ | ----------------------------------- |
| `/api/notify` | POST   | Webhook od Pythona — triggeruje SSE |
| `/api/stream` | GET    | SSE stream dla real-time updates    |

**Webhook przykład:**

```bash
curl -X POST http://localhost:3000/api/notify \
  -H "Content-Type: application/json" \
  -H "x-notify-secret: TWOJ_NOTIFY_SECRET" \
  -d '{"message": "new_recommendations", "count": 3}'
```

---

## Stack technologiczny

| Technologia    | Wersja  | Zastosowanie           |
| -------------- | ------- | ---------------------- |
| Next.js        | 15      | Framework (App Router) |
| TypeScript     | 5       | Typowanie end-to-end   |
| tRPC           | 11      | Typowane API           |
| Prisma         | 7       | ORM (better-sqlite3)   |
| NextAuth       | v5 beta | Autentykacja           |
| Recharts       | 2       | Wykresy                |
| TanStack Table | v8      | Tabele z sortowaniem   |
| Zod            | 3       | Walidacja schematów    |
| Tailwind CSS   | 3       | Styling                |

---

## Znane ograniczenia (development)

- **SQLite** — do developmentu. Na produkcji zamień na PostgreSQL (Supabase) przez zmianę `provider` w `schema.prisma`
- **better-sqlite3 na Windows** — wymaga `file:E:/bezwzgledna/sciezka` (jeden ukośnik, nie trzy)
- **WooCommerce auth** — wymaga Application Passwords (nie consumer_key/secret) gdy nginx LocalWP nie przepuszcza Basic Auth bez dodatkowej konfiguracji
- **SSE** — in-memory clients set, nie działa przy wielu instancjach serwera. Na produkcji użyj Redis pub/sub

---

## Deployment (produkcja)

### Next.js → Vercel

```bash
# Połącz repo z Vercel
vercel --prod

# Ustaw zmienne środowiskowe w Vercel Dashboard:
# AUTH_SECRET, DATABASE_URL (Supabase), WC_URL, WC_USERNAME, WC_APP_PASSWORD, NOTIFY_SECRET
```

### Baza danych → Supabase (PostgreSQL)

```prisma
// prisma/schema.prisma
datasource db {
  provider = "postgresql"
}
```

```bash
npx prisma migrate deploy
```
