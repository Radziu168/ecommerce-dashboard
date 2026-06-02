const WC_URL = process.env.WC_URL;
const WC_USERNAME = process.env.WC_USERNAME;
const WC_APP_PASSWORD = process.env.WC_APP_PASSWORD;

export async function updateProductPrice(
  productId: number,
  price: number,
): Promise<boolean> {
  if (!WC_URL || !WC_USERNAME || !WC_APP_PASSWORD) {
    throw new Error("Brak konfiguracji WooCommerce w zmiennych środowiskowych");
  }

  const credentials = Buffer.from(`${WC_USERNAME}:${WC_APP_PASSWORD}`).toString(
    "base64",
  );

  const response = await fetch(
    `${WC_URL}/wp-json/wc/v3/products/${productId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${credentials}`,
      },
      body: JSON.stringify({ regular_price: price.toString() }),
    },
  );

  return response.ok;
}
