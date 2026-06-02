-- CreateTable
CREATE TABLE "competitor_products" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "source" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "price_history" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "product_id" INTEGER NOT NULL,
    "price" REAL NOT NULL,
    "in_stock" INTEGER NOT NULL,
    "scraped_at" TEXT NOT NULL,
    CONSTRAINT "price_history_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "competitor_products" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "price_recommendations" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "product_id" INTEGER NOT NULL,
    "product_name" TEXT NOT NULL,
    "current_price" REAL NOT NULL,
    "action" TEXT NOT NULL,
    "suggested_price" REAL NOT NULL,
    "confidence" TEXT NOT NULL,
    "reasoning" TEXT NOT NULL,
    "market_position" TEXT NOT NULL,
    "created_at" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending'
);

-- CreateIndex
CREATE UNIQUE INDEX "competitor_products_url_key" ON "competitor_products"("url");
