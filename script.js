
const SUPABASE_URL = "https://kqszuasrabyztzxveyju.supabase.co";
const SUPABASE_KEY = "sb_publishable_6Ya7mrvaqMflCOpCVfBVLA_yZ74T1PV";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

document.getElementById("year").textContent = new Date().getFullYear();

let allProducts = [];
let selectedCategory = "";

// Show products using search and category filters
function renderProducts(query = "") {
  const grid = document.getElementById("products-grid");
  const message = document.getElementById("search-message");

  const search = String(query || "").trim().toLowerCase();

  const filteredProducts = allProducts.filter(product => {
    const searchableText = [
      product.name,
      product.description,
      product.category
    ].filter(Boolean).join(" ").toLowerCase();

    const matchesSearch = searchableText.includes(search);

    const matchesCategory = !selectedCategory ||
      String(product.category || "").trim().toLowerCase() ===
      selectedCategory.trim().toLowerCase();

    return matchesSearch && matchesCategory;
  });

  grid.innerHTML = "";

  if (filteredProducts.length === 0) {
    grid.textContent = search || selectedCategory
      ? "No matching products found."
      : "No products available yet.";

    message.textContent = "";
    return;
  }

  if (search && selectedCategory) {
    message.textContent =
      "Found " + filteredProducts.length +
      " product(s) in " + selectedCategory + ".";
  } else if (search) {
    message.textContent =
      "Found " + filteredProducts.length + " product(s).";
  } else if (selectedCategory) {
    message.textContent =
      "Showing " + selectedCategory + " products (" +
      filteredProducts.length + ").";
  } else {
    message.textContent = "";
  }

  filteredProducts.forEach(product => {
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
    price.textContent = "PKR " +
      Number(product.price).toLocaleString("en-PK");

    const delivery = document.createElement("p");
    delivery.textContent = "With Delivery";
    delivery.style.color = "#18794e";
    delivery.style.fontWeight = "bold";

    const description = document.createElement("p");
    description.textContent = product.description || "";

    const category = document.createElement("p");
    category.textContent = product.category || "";

    const stock = Number(product.stock_quantity ?? 0);
    const stockInfo = document.createElement("p");

    stockInfo.style.fontWeight = "bold";
    stockInfo.style.color = stock > 0 ? "#18794e" : "#b83232";
    stockInfo.textContent = stock > 0
      ? "Available Stock: " + stock
      : "Out of Stock";

    const detailsLink = document.createElement("a");
    detailsLink.className = "details-button";
    detailsLink.textContent = "View Details";
    detailsLink.href =
      "product.html?id=" + encodeURIComponent(product.id);

    let order;

    if (stock > 0) {
      order = document.createElement("a");
      order.className = "primary-button";
      order.textContent = "Order on WhatsApp";
      order.href = "https://wa.me/923456820998?text=" +
        encodeURIComponent("I want to order: " + product.name);
      order.target = "_blank";
      order.rel = "noopener";
    } else {
      order = document.createElement("button");
      order.className = "primary-button";
      order.textContent = "Out of Stock";
      order.disabled = true;
      order.style.background = "#888";
      order.style.cursor = "not-allowed";
    }

    card.append(
      image,
      name,
      price,
      delivery,
      description,
      category,
      stockInfo,
      detailsLink,
      order
    );

    grid.appendChild(card);
  });
}

// Load products from Supabase
async function loadProducts() {
  const grid = document.getElementById("products-grid");

  const { data, error } = await db
    .from("products")
    .select("id,name,price,description,image_url,category,stock_quantity")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    grid.textContent = "Products could not be loaded. Please try again.";
    console.error(error);
    return;
  }

  allProducts = data || [];

  renderProducts(searchInput.value);
}

// Search system
const searchInput = document.getElementById("product-search");
const searchButton = document.getElementById("search-button");

searchInput.addEventListener("input", function() {
  renderProducts(this.value);
});

searchButton.addEventListener("click", function() {
  renderProducts(searchInput.value);
});

searchInput.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    renderProducts(searchInput.value);
  }
});

// All Products button
document.getElementById("all-products-button")
  .addEventListener("click", function() {
    selectedCategory = "";
    searchInput.value = "";

    document.querySelectorAll(".category-card")
      .forEach(button => button.classList.remove("active"));

    renderProducts("");
  });

// Category buttons
document.querySelectorAll(".category-card")
  .forEach(button => {
    button.addEventListener("click", function() {
      selectedCategory = this.dataset.category || "";

      document.querySelectorAll(".category-card")
        .forEach(item => item.classList.remove("active"));

      this.classList.add("active");

      renderProducts(searchInput.value);

      document.getElementById("products")
        .scrollIntoView({ behavior: "smooth" });
    });
  });

loadProducts();

// Product image full-screen viewer
document.addEventListener("click", function(event) {
  const productImage = event.target.closest(
    "#products-grid .product-card img"
  );

  if (!productImage) return;

  const viewer = document.createElement("div");
  viewer.className = "image-viewer";

  const close = document.createElement("button");
  close.className = "viewer-close";
  close.textContent = "×";

  const preview = document.createElement("img");
  preview.src = productImage.src;
  preview.alt = productImage.alt;

  const controls = document.createElement("div");
  controls.className = "viewer-controls";

  const zoomOut = document.createElement("button");
  zoomOut.textContent = "−";

  const zoomIn = document.createElement("button");
  zoomIn.textContent = "+";

  let zoom = 1;

  function updateZoom() {
    preview.style.width = (90 * zoom) + "vw";
  }

  zoomIn.onclick = () => {
    zoom = Math.min(zoom + 0.25, 3);
    updateZoom();
  };

  zoomOut.onclick = () => {
    zoom = Math.max(zoom - 0.25, 1);
    updateZoom();
  };

  close.onclick = () => viewer.remove();

  controls.append(zoomOut, zoomIn);
  viewer.append(close, preview, controls);

  viewer.onclick = (e) => {
    if (e.target === viewer) viewer.remove();
  };

  document.body.appendChild(viewer);
});
