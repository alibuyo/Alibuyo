
const SUPABASE_URL = "https://kqszuasrabyztzxveyju.supabase.co";
const SUPABASE_KEY = "sb_publishable_6Ya7mrvaqMflCOpCVfBVLA_yZ74T1PV";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

document.getElementById("year").textContent =
  new Date().getFullYear();

async function loadProducts() {
  const grid = document.getElementById("products-grid");

  const { data, error } = await db
    .from("products")
    .select("id, name, price, description, image_url, category")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    grid.textContent = "Products could not be loaded. Please try again.";
    console.error(error);
    return;
  }

  if (!data || data.length === 0) {
    grid.textContent = "No products available yet.";
    return;
  }

  grid.innerHTML = "";

  data.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";

    const image = document.createElement("img");
    image.src = product.image_url;
    image.alt = product.name || "Product";
    image.loading = "lazy";

    const name = document.createElement("h3");
    name.textContent = product.name;

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = "PKR " + Number(product.price).toLocaleString("en-PK");

    const description = document.createElement("p");
    description.textContent = product.description || "";

    const category = document.createElement("p");
    category.textContent = product.category || "";

    const order = document.createElement("a");
    order.className = "primary-button";
    order.textContent = "Order on WhatsApp";
    order.href =
      "https://wa.me/923456820998?text=" +
      encodeURIComponent("I want to order: " + product.name);
    order.target = "_blank";
    order.rel = "noopener";

    card.append(image, name, price, description, category, order);
    grid.appendChild(card);
  });
}

loadProducts();
