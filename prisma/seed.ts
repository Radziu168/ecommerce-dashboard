import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { faker } from "@faker-js/faker";
import path from "path";

const dbPath = path.resolve(process.cwd(), "prisma/dev.db");
const adapter = new PrismaBetterSqlite3({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

const categories = [
  { name: "Elektronika", slug: "elektronika" },
  { name: "Odzież", slug: "odziez" },
  { name: "Dom i ogród", slug: "dom-i-ogrod" },
  { name: "Sport", slug: "sport" },
];

async function main() {
  console.log("Seeding...");

  await prisma.category.deleteMany();
  await prisma.product.deleteMany();

  for (const cat of categories) {
    const category = await prisma.category.create({ data: cat });

    for (let i = 0; i < 5; i++) {
      await prisma.product.create({
        data: {
          name: faker.commerce.productName(),
          sku: faker.string.alphanumeric(8).toUpperCase(),
          price: parseFloat(faker.commerce.price({ min: 10, max: 500 })),
          stock: faker.number.int({ min: 0, max: 100 }),
          description: faker.commerce.productDescription(),
          categoryId: category.id,
        },
      });
    }
  }

  console.log("Done — 4 kategorie, 20 produktów.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
