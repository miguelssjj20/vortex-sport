const cartStorageKey = "vortexCart";
const ordersStorageKey = "vortexOrders";

const formatCurrency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL"
});

let productsCache = window.vortexProducts || [];
let cartCache = loadCart();

const selectors = {
  productsList: document.querySelector("[data-products-list]"),
  featuredProducts: document.querySelector("[data-featured-products]"),
  cartList: document.querySelector("[data-cart-list]"),
  cartTotal: document.querySelector("[data-cart-total]"),
  cartItemsTotal: document.querySelector("[data-cart-items-total]"),
  cartCount: document.querySelectorAll("[data-cart-count]"),
  categoryFilter: document.querySelector("[data-category-filter]"),
  contactForm: document.querySelector("[data-contact-form]"),
  checkoutButton: document.querySelector("[data-checkout]"),
  pixForm: document.querySelector("[data-pix-form]"),
  cancelPaymentButton: document.querySelector("[data-cancel-payment]"),
  paymentSuccess: document.querySelector("[data-payment-success]"),
  orderCode: document.querySelector("[data-order-code]"),
  toast: document.querySelector("[data-toast]"),
  menuToggle: document.querySelector(".menu-toggle"),
  mainNav: document.querySelector(".main-nav")
};

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[character]));
}

function showToast(message) {
  if (!selectors.toast) return;
  selectors.toast.textContent = message;
  selectors.toast.classList.add("show");
  setTimeout(() => selectors.toast.classList.remove("show"), 2800);
}

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(cartStorageKey)) || [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(cartStorageKey, JSON.stringify(cartCache));
}

function getCartTotal() {
  return cartCache.reduce((sum, item) => (
    sum + Number(item.preco || 0) * Number(item.quantidade || 0)
  ), 0);
}

function onlyNumbers(value) {
  return String(value || "").replace(/\D/g, "");
}

function maskCpf(value) {
  return onlyNumbers(value)
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function maskPhone(value) {
  return onlyNumbers(value)
    .slice(0, 11)
    .replace(/(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d{1,4})$/, "$1-$2");
}

function saveOrder(order) {
  const orders = JSON.parse(localStorage.getItem(ordersStorageKey) || "[]");
  orders.push(order);
  localStorage.setItem(ordersStorageKey, JSON.stringify(orders));
}

function getProductCategory(product) {
  const source = `${product.categoria || ""} ${product.nome || ""} ${product.imagem || ""}`.toLowerCase();

  if (source.includes("camiseta") || source.includes("camisa") || source.includes("regata")) return "camisetas";
  if (source.includes("tenis") || source.includes("tênis") || source.includes("calcado") || source.includes("calçado")) return "calcados";
  if (source.includes("calca") || source.includes("calça")) return "calcas";
  if (source.includes("whey") || source.includes("creatina") || source.includes("suplemento") || source.includes("treino")) return "suplementos";

  return product.categoria || "produto";
}

function getCategoryLabel(category) {
  const labels = {
    camisetas: "Camisetas",
    calcas: "Calcas",
    calcados: "Calcados",
    suplementos: "Suplementos"
  };

  return labels[category] || category;
}

function productCard(product) {
  const productCategory = getProductCategory(product);
  const card = document.createElement("article");
  card.className = "product-card";
  card.innerHTML = `
    <img class="product-image" src="${escapeHtml(product.imagem)}" alt="${escapeHtml(product.nome)}">
    <div class="product-body">
      <span class="product-category">${escapeHtml(getCategoryLabel(productCategory))}</span>
      <h3>${escapeHtml(product.nome)}</h3>
      <p>Produto esportivo Vortex para treinos com conforto e presença.</p>
      <strong class="price">${formatCurrency.format(Number(product.preco || 0))}</strong>
      <button class="btn btn-primary" type="button" data-add-cart="${escapeHtml(product.id)}">Adicionar ao carrinho</button>
    </div>
  `;
  return card;
}

function renderProducts(target, productList) {
  if (!target) return;
  target.innerHTML = "";

  if (!productList.length) {
    target.innerHTML = '<div class="empty-state">Nenhum produto encontrado.</div>';
    return;
  }

  productList.forEach((product) => target.appendChild(productCard(product)));
}

function renderStore() {
  const category = selectors.categoryFilter?.value || "todos";
  const filteredProducts = category === "todos"
    ? productsCache
    : productsCache.filter((product) => getProductCategory(product) === category);

  renderProducts(selectors.productsList, filteredProducts);
  renderProducts(selectors.featuredProducts, productsCache.slice(0, 3));
}

function renderCart(items = cartCache) {
  const totalItems = items.reduce((sum, item) => sum + Number(item.quantidade || 0), 0);
  const total = items.reduce((sum, item) => sum + Number(item.preco || 0) * Number(item.quantidade || 0), 0);

  selectors.cartCount.forEach((counter) => { counter.textContent = totalItems; });
  if (selectors.cartItemsTotal) selectors.cartItemsTotal.textContent = totalItems;
  if (selectors.cartTotal) selectors.cartTotal.textContent = formatCurrency.format(total);
  if (!selectors.cartList) return;

  selectors.cartList.innerHTML = "";

  if (!items.length) {
    selectors.cartList.innerHTML = '<div class="empty-state">Seu carrinho está vazio.</div>';
    return;
  }

  items.forEach((item) => {
    const subtotal = Number(item.preco || 0) * Number(item.quantidade || 0);
    const cartItem = document.createElement("article");
    cartItem.className = "cart-item";
    cartItem.innerHTML = `
      <img src="${escapeHtml(item.imagem)}" alt="${escapeHtml(item.nome)}">
      <div>
        <h3>${escapeHtml(item.nome)}</h3>
        <p>${formatCurrency.format(Number(item.preco || 0))} cada</p>
        <div class="quantity-control" aria-label="Quantidade">
          <button type="button" data-qty-minus="${escapeHtml(item.id)}" aria-label="Diminuir quantidade">-</button>
          <strong>${Number(item.quantidade || 0)}</strong>
          <button type="button" data-qty-plus="${escapeHtml(item.id)}" aria-label="Aumentar quantidade">+</button>
        </div>
      </div>
      <div class="cart-actions">
        <strong>${formatCurrency.format(subtotal)}</strong>
        <button class="btn btn-danger" type="button" data-remove-item="${escapeHtml(item.id)}">Remover</button>
      </div>
    `;
    selectors.cartList.appendChild(cartItem);
  });
}

function addProductToCart(product) {
  const existingItem = cartCache.find((item) => item.id === product.id);

  if (existingItem) {
    existingItem.quantidade += 1;
  } else {
    cartCache.push({
      id: product.id,
      nome: product.nome,
      preco: Number(product.preco),
      imagem: product.imagem,
      quantidade: 1
    });
  }

  saveCart();
  renderCart();
}

function updateCartQuantity(itemId, quantity) {
  if (quantity <= 0) {
    cartCache = cartCache.filter((item) => item.id !== itemId);
  } else {
    const item = cartCache.find((cartItem) => cartItem.id === itemId);
    if (item) item.quantidade = quantity;
  }

  saveCart();
  renderCart();
}

function bindMenu() {
  selectors.menuToggle?.addEventListener("click", () => {
    const isOpen = selectors.mainNav.classList.toggle("open");
    selectors.menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

function bindProducts() {
  document.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add-cart]");
    if (!addButton) return;

    const product = productsCache.find((currentProduct) => currentProduct.id === addButton.dataset.addCart);
    if (!product) return;

    addProductToCart(product);
    showToast("Produto adicionado ao carrinho.");
  });

  selectors.categoryFilter?.addEventListener("change", renderStore);
}

function bindCart() {
  selectors.cartList?.addEventListener("click", (event) => {
    const minusButton = event.target.closest("[data-qty-minus]");
    const plusButton = event.target.closest("[data-qty-plus]");
    const removeButton = event.target.closest("[data-remove-item]");

    if (minusButton) {
      const item = cartCache.find((cartItem) => cartItem.id === minusButton.dataset.qtyMinus);
      if (item) updateCartQuantity(item.id, Number(item.quantidade) - 1);
    }

    if (plusButton) {
      const item = cartCache.find((cartItem) => cartItem.id === plusButton.dataset.qtyPlus);
      if (item) updateCartQuantity(item.id, Number(item.quantidade) + 1);
    }

    if (removeButton) {
      updateCartQuantity(removeButton.dataset.removeItem, 0);
      showToast("Item removido.");
    }
  });

  selectors.checkoutButton?.addEventListener("click", () => {
    if (!cartCache.length) {
      showToast("Adicione produtos antes de finalizar.");
      return;
    }

    selectors.paymentSuccess.hidden = true;
    selectors.pixForm.hidden = false;
    selectors.pixForm.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

function bindPixPayment() {
  if (!selectors.pixForm) return;

  const cpfInput = selectors.pixForm.elements.cpf;
  const phoneInput = selectors.pixForm.elements.telefone;

  cpfInput?.addEventListener("input", () => {
    cpfInput.value = maskCpf(cpfInput.value);
  });

  phoneInput?.addEventListener("input", () => {
    phoneInput.value = maskPhone(phoneInput.value);
  });

  selectors.cancelPaymentButton?.addEventListener("click", () => {
    selectors.pixForm.hidden = true;
    selectors.pixForm.reset();
  });

  selectors.pixForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const cpf = onlyNumbers(cpfInput.value);
    const telefone = onlyNumbers(phoneInput.value);

    if (cpf.length !== 11) {
      showToast("Digite um CPF com 11 números.");
      cpfInput.focus();
      return;
    }

    if (telefone.length < 10) {
      showToast("Digite um telefone válido.");
      phoneInput.focus();
      return;
    }

    const order = {
      codigo: `VS-${Date.now().toString().slice(-6)}`,
      pagamento: "PIX",
      cpf: maskCpf(cpf),
      telefone: maskPhone(telefone),
      total: getCartTotal(),
      itens: cartCache,
      criadoEm: new Date().toISOString()
    };

    saveOrder(order);
    cartCache = [];
    saveCart();
    renderCart();

    selectors.pixForm.hidden = true;
    selectors.pixForm.reset();
    selectors.orderCode.textContent = order.codigo;
    selectors.paymentSuccess.hidden = false;
    showToast("Pagamento PIX confirmado.");
  });
}

function bindContactForm() {
  selectors.contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    selectors.contactForm.reset();
    showToast("Mensagem fictícia enviada com sucesso.");
  });
}

bindMenu();
bindProducts();
bindCart();
bindPixPayment();
bindContactForm();
renderStore();
renderCart();
