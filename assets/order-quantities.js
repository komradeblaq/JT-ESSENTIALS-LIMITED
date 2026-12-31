/* JT Essentials — quantity-aware cart and WhatsApp order form.
 * Quantities are explicit per material; kg and bags are not interchangeable.
 * The source catalogue and existing WhatsApp recipient remain unchanged.
 */
(() => {
  "use strict";
  const catalogue = new Map(products.map(product => [product.name, product]));
  const cartModal = document.getElementById("cart-modal");
  const orderModal = document.getElementById("order-modal");
  const cartList = document.getElementById("cart-items");
  const orderList = document.getElementById("order-summary-content");
  const orderForm = document.getElementById("order-form");
  const floatingCart = document.getElementById("floating-cart");
  if (!cartModal || !orderModal || !cartList || !orderList || !orderForm || !floatingCart) return;
  const validUnit = unit => unit === "kg" || unit === "bag";
  const defaultUnit = name => /\/bag\s*$/i.test(catalogue.get(name)?.price || "") ? "bag" : "kg";
  const validQty = (qty, unit) => Number.isFinite(qty) && (unit === "bag" ? Number.isSafeInteger(qty) && qty >= 1 : qty >= 0.001);
  const makeItem = name => ({ name, qty: 1, unit: defaultUnit(name) });
  const fmtQty = item => `${item.qty} ${item.unit === "bag" ? (item.qty === 1 ? "bag" : "bags") : "kg"}`;
  const summary = items => items.map(item => `${item.name} — ${fmtQty(item)}`).join("\n");
  let cart = [];
  try {
    const stored = JSON.parse(localStorage.getItem("cart") || "[]");
    if (Array.isArray(stored)) {
      const seen = new Set();
      for (const entry of stored) {
        if (!entry || !catalogue.has(entry.name) || seen.has(entry.name)) continue;
        const unit = validUnit(entry.unit) ? entry.unit : defaultUnit(entry.name);
        const qty = Number(entry.qty);
        cart.push({ name: entry.name, qty: validQty(qty, unit) ? qty : 1, unit });
        seen.add(entry.name);
      }
    }
  } catch (_) { /* Checkout remains usable if browser storage is unavailable. */ }
  let activeItems = [];
  let cartCheckout = false;
  let cartTrigger = null, orderTrigger = null;

  function save() {
    try { localStorage.setItem("cart", JSON.stringify(cart)); } catch (_) {}
    document.getElementById("count").textContent = String(cart.length);
    document.getElementById("cart-total-count").textContent = String(cart.length);
    floatingCart.setAttribute("aria-label", "Open cart, " + cart.length + (cart.length === 1 ? " material" : " materials"));
    const proceed = cartModal.querySelector(".proceed");
    if (proceed) proceed.disabled = cart.length === 0;
  }
  function el(tag, cls, content) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (content !== undefined) node.textContent = content;
    return node;
  }
  // This enhancement adds/arranges the existing DOM nodes without rewriting
  // the original document. The legacy form fields, labels and handlers remain
  // available as a fallback if the enhancement never loads.
  function enhanceLayout() {
    const cartHeader = cartModal.querySelector(".cart-header");
    const orderHeader = orderModal.querySelector(".order-header");
    const orderSummary = orderModal.querySelector(".order-summary");
    const cartFooter = cartModal.querySelector(".cart-footer");
    if (!cartHeader || !orderHeader || !orderSummary || !cartFooter) return;

    cartModal.setAttribute("role", "dialog");
    cartModal.setAttribute("aria-modal", "true");
    cartModal.setAttribute("aria-labelledby", "jt-premium-cart-title");
    const cartTitle = cartHeader.querySelector("strong");
    cartTitle.id = "jt-premium-cart-title";
    cartTitle.textContent = "Your cart";
    const cartCopy = el("div", "jt-commerce-header-copy");
    cartCopy.append(cartTitle, el("p", null, "Review your selected raw materials"));
    cartHeader.prepend(cartCopy);
    const cartClose = cartHeader.querySelector(".cart-close");
    cartClose.type = "button";
    cartClose.setAttribute("aria-label", "Close cart");
    cartList.before(el("p", "jt-cart-quantity-help", "Enter the quantity and choose kilograms or bags for each item."));
    const cartCountLabel = cartFooter.querySelector(".cart-total span");
    if (cartCountLabel) cartCountLabel.textContent = "Materials selected";
    const proceed = cartFooter.querySelector(".proceed");
    proceed.type = "button";
    proceed.before(el("p", "jt-cart-confirmation-note", "Bag sizes, final pricing and delivery will be confirmed by our team on WhatsApp."));
    const continueShopping = cartFooter.querySelector(".close-cart");
    continueShopping.type = "button";
    continueShopping.textContent = "Continue shopping";

    orderModal.setAttribute("role", "dialog");
    orderModal.setAttribute("aria-modal", "true");
    orderModal.setAttribute("aria-labelledby", "order-title");
    const orderTitle = orderHeader.querySelector("h2");
    orderTitle.id = "order-title";
    orderTitle.tabIndex = -1;
    const orderCopy = el("div", "jt-commerce-header-copy");
    orderCopy.append(orderTitle, orderHeader.querySelector("p"));
    orderHeader.prepend(orderCopy);
    const orderClose = el("button", "jt-checkout-close", "×");
    orderClose.type = "button";
    orderClose.setAttribute("aria-label", "Close order form");
    orderClose.addEventListener("click", closeOrderForm);
    orderHeader.append(orderClose);
    const orderHint = el("p", "jt-quantity-help", "Choose kg or bags for each material. Bag sizes and final prices are confirmed before your order is accepted.");
    orderList.before(orderHint);

    // Move the existing order summary into the existing form so its required
    // quantities are validated alongside all original customer inputs.
    const contactDetails = el("div", "jt-checkout-details");
    contactDetails.append(el("h3", "jt-checkout-details-title", "Contact & delivery details"), ...Array.from(orderForm.children));
    orderForm.append(orderSummary, contactDetails);
    const note = document.getElementById("quantityNote");
    note.placeholder = "Preferred bag size, packaging or additional quantity instructions.";
    const noteLabel = orderForm.querySelector('label[for="quantityNote"]');
    if (noteLabel) noteLabel.textContent = "Quantity / Order Details (optional)";
    const submit = orderForm.querySelector(".submit-order");
    if (submit) submit.textContent = "Submit & continue to WhatsApp";
  }
  function updateModalState() {
    const cartOpen = cartModal.style.display === "flex";
    const orderOpen = orderModal.style.display === "flex";
    document.body?.classList.toggle("jt-commerce-open", cartOpen || orderOpen);
    cartModal.setAttribute("aria-hidden", String(!cartOpen));
    orderModal.setAttribute("aria-hidden", String(!orderOpen));
  }
  // Keep keyboard focus inside an open order dialog; the original Escape
  // and backdrop listeners continue to close it.
  document.addEventListener?.("keydown", event => {
    if (event.key !== "Tab") return;
    const modal = orderModal.style.display === "flex" ? orderModal : cartModal.style.display === "flex" ? cartModal : null;
    if (!modal) return;
    const focusables = [...modal.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]')].filter(node => node.getClientRects().length);
    if (!focusables.length) return;
    const first = focusables[0], last = focusables[focusables.length - 1];
    if (event.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && (document.activeElement === last || !modal.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
  });
  function updateConstraints(input, unit) {
    input.min = unit === "bag" ? "1" : "0.001";
    input.step = unit === "bag" ? "1" : "any";
    input.inputMode = unit === "bag" ? "numeric" : "decimal";
  }
  function readRow(row, report = false) {
    const input = row.querySelector(".jt-quantity-input");
    const select = row.querySelector(".jt-unit-select");
    updateConstraints(input, select.value);
    input.setCustomValidity("");
    const qty = input.valueAsNumber;
    if (input.value && !validQty(qty, select.value)) {
      input.setCustomValidity(select.value === "bag"
        ? "Enter a whole number of bags (at least 1)."
        : "Enter a positive quantity of at least 0.001 kg.");
    }
    if (!input.checkValidity()) {
      if (report) { input.focus(); input.reportValidity(); }
      return null;
    }
    return { qty, unit: select.value };
  }
  function syncRow(row, item, persist, report = false) {
    const value = readRow(row, report);
    if (!value) return false;
    item.qty = value.qty;
    item.unit = value.unit;
    if (persist) save();
    return true;
  }
  function validateRows(list, items, persist) {
    const rows = [...list.querySelectorAll(".jt-quantity-line")];
    if (rows.length !== items.length || !items.length) return false;
    for (let i = 0; i < rows.length; i++) {
      if (!syncRow(rows[i], items[i], persist, true)) return false;
    }
    return true;
  }
  function renderRows(list, items, isCart) {
    list.replaceChildren();
    const persist = isCart || cartCheckout;
    items.forEach((item, index) => {
      const id = (isCart ? "cart" : "order") + "-material-" + index;
      const row = el("div", "jt-quantity-line" + (isCart ? " cart-item" : ""));
      const top = el("div", "jt-quantity-heading");
      const name = el("div", "jt-quantity-name", item.name);
      const info = el("div", "jt-quantity-product");
      info.append(name, el("span", "jt-quantity-price", "Listed price: " + catalogue.get(item.name).price));
      const itemMain = el("div", "jt-quantity-item-main");
      const picture = el("img", "jt-quantity-photo");
      const photoPath = catalogue.get(item.name).img;
      picture.src = "images/optimized/" + photoPath + ".webp";
      picture.alt = "";
      picture.loading = "lazy";
      picture.decoding = "async";
      let fallback = false;
      picture.addEventListener("error", () => {
        if (!fallback) { fallback = true; picture.src = "images/" + photoPath; }
        else picture.hidden = true;
      });
      itemMain.append(picture, info);
      top.append(itemMain);
      if (isCart) {
        const remove = el("button", "remove-btn jt-quantity-remove", "×");
        remove.type = "button";
        remove.setAttribute("aria-label", "Remove " + item.name + " from cart");
        remove.addEventListener("click", () => removeItem(index));
        top.append(remove);
      }
      const fields = el("div", "jt-quantity-fields");
      const qtyField = el("div", "jt-quantity-field");
      const qtyLabel = el("label", null, "Quantity");
      qtyLabel.htmlFor = id + "-qty";
      const quantity = el("input", "jt-quantity-input");
      quantity.id = qtyLabel.htmlFor;
      quantity.type = "number";
      quantity.required = true;
      quantity.autocomplete = "off";
      quantity.value = String(item.qty);
      quantity.setAttribute("aria-label", "Quantity for " + item.name);
      updateConstraints(quantity, item.unit);
      const quantityWrap = el("div", "jt-quantity-stepper" + (isCart ? " qty-controls" : ""));
      if (isCart) {
        const minus = el("button", "jt-quantity-step", "−");
        minus.type = "button";
        minus.setAttribute("aria-label", "Decrease quantity for " + item.name);
        minus.addEventListener("click", () => {
          if (!syncRow(row, item, true, true)) return;
          if (item.qty <= 1) { removeItem(index); return; }
          quantity.value = String(Number((item.qty - 1).toFixed(6)));
          if (!validQty(Number(quantity.value), item.unit)) quantity.value = String(item.unit === "bag" ? 1 : 0.001);
          syncRow(row, item, true);
        });
        quantityWrap.append(minus);
      }
      quantityWrap.append(quantity);
      if (isCart) {
        const plus = el("button", "jt-quantity-step", "+");
        plus.type = "button";
        plus.setAttribute("aria-label", "Increase quantity for " + item.name);
        plus.addEventListener("click", () => {
          if (!syncRow(row, item, true, true)) return;
          const next = Number((item.qty + 1).toFixed(6));
          if (validQty(next, item.unit)) { quantity.value = String(next); syncRow(row, item, true); }
        });
        quantityWrap.append(plus);
      }
      qtyField.append(qtyLabel, quantityWrap);
      const unitField = el("div", "jt-quantity-field");
      const unitLabel = el("label", null, "Order unit");
      unitLabel.htmlFor = id + "-unit";
      const unit = el("select", "jt-unit-select");
      unit.id = unitLabel.htmlFor;
      unit.setAttribute("aria-label", "Order unit for " + item.name);
      [["kg", "Kilograms (kg)"], ["bag", "Bags"]].forEach(([value, label]) => {
        const option = el("option", null, label);
        option.value = value;
        unit.append(option);
      });
      unit.value = item.unit;
      unitField.append(unitLabel, unit);
      fields.append(qtyField, unitField);
      row.append(top, fields);
      quantity.addEventListener("input", () => syncRow(row, item, persist));
      unit.addEventListener("change", () => {
        updateConstraints(quantity, unit.value);
        syncRow(row, item, persist);
      });
      list.append(row);
    });
  }

  function add(name) {
    if (!catalogue.has(name)) return;
    const item = cart.find(i => i.name === name);
    if (item) {
      const next = Number((item.qty + 1).toFixed(6));
      if (validQty(next, item.unit)) item.qty = next;
    } else cart.push(makeItem(name));
    save();
    floatingCart.style.transform = "scale(1.08)";
    setTimeout(() => { floatingCart.style.transform = "scale(1)"; }, 250);
  }
  function openCart() {
    if (cartModal.style.display !== "flex") cartTrigger = document.activeElement;
    cartModal.style.display = "flex";
    updateModalState();
    refreshCart();
    cartModal.querySelector(".cart-close")?.focus();
  }
  function refreshCart() {
    if (cart.length) {
      renderRows(cartList, cart, true);
    } else {
      const empty = el("div", "empty-cart");
      const icon = el("div", "jt-empty-cart-icon", "🛒");
      empty.append(icon, el("h3", null, "Your cart is empty"), el("p", null, "Add products to your cart to continue."));
      cartList.replaceChildren(empty);
    }
    save();
  }
  function removeItem(i) {
    if (i < 0 || i >= cart.length) return;
    cart.splice(i, 1);
    refreshCart();
    const firstControl = cartList.querySelector(".jt-quantity-input");
    (firstControl || cartModal.querySelector(".cart-close"))?.focus();
  }
  function closeCart(restore = true) {
    if (cartModal.style.display !== "flex") return;
    cartModal.style.display = "none";
    updateModalState();
    if (restore) cartTrigger?.focus?.();
  }
  function openOrder(items, fromCart) {
    activeItems = items;
    cartCheckout = fromCart;
    orderTrigger = fromCart ? (cartTrigger || floatingCart) : document.activeElement;
    closeCart(false);
    renderRows(orderList, activeItems, false);
    orderModal.style.display = "flex";
    updateModalState();
    // Start at quantity selection so customers don't miss the new controls.
    orderModal.querySelector(".order-box").scrollTop = 0;
    document.getElementById("order-title")?.focus({ preventScroll: true });
  }
  function orderNow(name) {
    if (catalogue.has(name)) openOrder([makeItem(name)], false);
  }
  function sendCart() {
    if (!cart.length) {
      alert("Your cart is empty. Please add a product first.");
      return;
    }
    if (!validateRows(cartList, cart, true)) return;
    openOrder(cart, true);
  }
  function closeOrderForm() {
    if (orderModal.style.display !== "flex") return;
    orderModal.style.display = "none";
    updateModalState();
    orderTrigger?.focus?.();
  }

  // Capture the event before the original form's legacy submit handler.
  // Only one WhatsApp message is opened; the old source code is preserved.
  orderForm.addEventListener("submit", e => {
    e.preventDefault();
    e.stopImmediatePropagation?.();
    if (!validateRows(orderList, activeItems, cartCheckout)) return;

    const value = id => document.getElementById(id).value.trim();
    const fullName = value("fullName");
    const phone = value("phone");
    const country = value("country");
    const state = value("state");
    const deliveryLocation = value("deliveryLocation");
    const customerType = value("customerType");
    const quantityNote = value("quantityNote");
    const notes = value("notes");
    const orderItems = summary(activeItems);

    const message = `Hello JT ESSENTIALS LIMITED,

I would like to place an order.

━━━━━━━━━━━━━━━━━━
CUSTOMER DETAILS
━━━━━━━━━━━━━━━━━━

Full Name: ${fullName}
Phone / WhatsApp: ${phone}
Country: ${country}
State / Region: ${state || "Not specified"}
Delivery Location: ${deliveryLocation}
Customer Type: ${customerType}

━━━━━━━━━━━━━━━━━━
ORDER DETAILS
━━━━━━━━━━━━━━━━━━

${orderItems}

Quantity / Order Note:
${quantityNote || "Not specified"}

Additional Message:
${notes || "None"}

━━━━━━━━━━━━━━━━━━

Please confirm availability, total cost, bag sizes (if applicable) and delivery arrangements.

Thank you.`;

    window.open("https://wa.me/2348050232371?text=" + encodeURIComponent(message), "_blank", "noopener");
  }, { capture: true });

  enhanceLayout();
  updateModalState();
  Object.assign(window, { save, add, openCart, closeCart, orderNow, sendCart, closeOrderForm, removeItem, getCartSummary: () => cart.length ? summary(cart) : "No cart items selected." });
  save();
})();
