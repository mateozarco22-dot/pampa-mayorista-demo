const WHATSAPP_NUMBER = "12232240100";

const products = [
  { id: 1, name: "Aceite de girasol 1.5 litros", category: "Almacen", price: 2450, emoji: "🫙", unit: "1 unidad" },
  { id: 2, name: "Yerba mate tradicional 1 kg", category: "Almacen", price: 3200, emoji: "🧉", unit: "1 unidad" },
  { id: 3, name: "Gaseosa cola 2.25 litros", category: "Bebidas", price: 1980, emoji: "🥤", unit: "1 unidad" },
  { id: 4, name: "Agua mineral 2 litros", category: "Bebidas", price: 950, emoji: "💧", unit: "1 unidad" },
  { id: 5, name: "Arroz largo fino 1 kg", category: "Almacen", price: 1550, emoji: "🍚", unit: "1 unidad" },
  { id: 6, name: "Harina de trigo 000 1 kg", category: "Almacen", price: 980, emoji: "🌾", unit: "1 unidad" },
  { id: 7, name: "Detergente líquido 750 ml", category: "Limpieza", price: 1250, emoji: "🧴", unit: "1 unidad" },
  { id: 8, name: "Lavandina concentrada 2 litros", category: "Limpieza", price: 1100, emoji: "🧼", unit: "1 unidad" },
  { id: 9, name: "Galletitas dulces surtidas", category: "Snacks", price: 1750, emoji: "🍪", unit: "1 paquete" },
  { id: 10, name: "Jugo en caja sabor naranja", category: "Bebidas", price: 1050, emoji: "🧃", unit: "1 unidad" },
  { id: 11, name: "Papas fritas saborizadas", category: "Snacks", price: 1450, emoji: "🥔", unit: "1 paquete" },
  { id: 12, name: "Atún en aceite 170 gramos", category: "Almacen", price: 2200, emoji: "🥫", unit: "1 lata" }
];

let activeCategory = "Todos";
const cart = new Map();

const formatPrice = (value) => new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0
}).format(value);

function renderCategories() {
  const categories = ["Todos", ...new Set(products.map((product) => product.category))];
  document.getElementById("categoryPills").innerHTML = categories.map((category) =>
    `<button class="pill ${category === activeCategory ? "active" : ""}" data-category="${category}" type="button">${category}</button>`
  ).join("");

  document.querySelectorAll(".pill").forEach((button) => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      renderCategories();
      renderProducts();
    });
  });
}

function renderProducts() {
  const filtered = activeCategory === "Todos"
    ? products
    : products.filter((product) => product.category === activeCategory);

  document.getElementById("productGrid").innerHTML = filtered.map((product) => `
    <article class="product-card">
      <div class="product-image">
        <span class="product-tag">${product.category}</span>
        <span>${product.emoji}</span>
      </div>
      <div class="product-info">
        <h3>${product.name}</h3>
        <div class="product-meta">
          <div class="price">
            <strong>${formatPrice(product.price)}</strong>
            <small>${product.unit}</small>
          </div>
          <button class="add-button" type="button" data-id="${product.id}" aria-label="Agregar ${product.name}">+</button>
        </div>
      </div>
    </article>
  `).join("");

  document.querySelectorAll(".add-button").forEach((button) => {
    button.addEventListener("click", () => addToCart(Number(button.dataset.id)));
  });
}

function addToCart(id) {
  cart.set(id, (cart.get(id) || 0) + 1);
  renderCart();
  openCart();
}

function updateCart(id, change) {
  const nextQuantity = (cart.get(id) || 0) + change;
  if (nextQuantity <= 0) cart.delete(id);
  else cart.set(id, nextQuantity);
  renderCart();
}

function renderCart() {
  const entries = [...cart.entries()];
  const count = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const total = entries.reduce((sum, [id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return sum + product.price * quantity;
  }, 0);

  document.getElementById("cartCount").textContent = count;
  document.getElementById("cartTotal").textContent = formatPrice(total);
  document.getElementById("checkoutButton").disabled = count === 0;

  if (!entries.length) {
    document.getElementById("cartItems").innerHTML = `
      <div class="empty-cart"><div><span>🛒</span><p>Tu pedido está vacío</p></div></div>
    `;
    return;
  }

  document.getElementById("cartItems").innerHTML = entries.map(([id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return `
      <div class="cart-item">
        <div class="cart-thumb">${product.emoji}</div>
        <div>
          <h3>${product.name}</h3>
          <strong>${formatPrice(product.price * quantity)}</strong>
        </div>
        <div class="quantity">
          <button type="button" data-id="${id}" data-change="-1" aria-label="Restar">−</button>
          <span>${quantity}</span>
          <button type="button" data-id="${id}" data-change="1" aria-label="Sumar">+</button>
        </div>
      </div>
    `;
  }).join("");

  document.querySelectorAll(".quantity button").forEach((button) => {
    button.addEventListener("click", () => updateCart(Number(button.dataset.id), Number(button.dataset.change)));
  });
}

function openCart() {
  document.getElementById("cartDrawer").classList.add("open");
  document.getElementById("cartDrawer").setAttribute("aria-hidden", "false");
  document.getElementById("overlay").classList.add("open");
}

function closeCart() {
  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("cartDrawer").setAttribute("aria-hidden", "true");
  document.getElementById("overlay").classList.remove("open");
}

function checkout() {
  if (!cart.size) return;
  const lines = ["Hola! Quiero hacer el siguiente pedido:", ""];
  let total = 0;
  cart.forEach((quantity, id) => {
    const product = products.find((item) => item.id === id);
    const subtotal = product.price * quantity;
    total += subtotal;
    lines.push(`• ${quantity} x ${product.name} — ${formatPrice(subtotal)}`);
  });
  lines.push("", `Total estimado: ${formatPrice(total)}`, "", "¿Me pasan disponibilidad y forma de entrega?");
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
}

document.getElementById("cartButton").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
document.getElementById("overlay").addEventListener("click", closeCart);
document.getElementById("checkoutButton").addEventListener("click", checkout);

renderCategories();
renderProducts();
renderCart();
