"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { updateProductPrice } from "@/lib/woocommerce";
import { revalidatePath } from "next/cache";

export async function approveRecommendation(
  id: number,
  productId: number,
  suggestedPrice: number,
) {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");

  await prisma.priceRecommendation.update({
    where: { id },
    data: { status: "approved" },
  });

  try {
    await updateProductPrice(productId, suggestedPrice);
  } catch (e) {
    console.error("WooCommerce error:", e);
  }

  revalidatePath("/dashboard");
}

export async function dismissRecommendation(id: number) {
  const session = await auth();
  if (!session) throw new Error("Unauthorized");

  await prisma.priceRecommendation.update({
    where: { id },
    data: { status: "dismissed" },
  });

  revalidatePath("/dashboard");
}
