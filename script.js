/* =========================================================
   1. 데이터 — 나중에 데이터베이스 표로 옮길 부분
   ========================================================= */

// 상품 분류
const CATEGORIES = ["모루인형", "모루꽃", "터프팅 키링", "소품"];

// 상품 (가격은 쉼표 없이 숫자로만 적습니다. 화면에는 12,000원으로 보입니다)
const PRODUCTS = [
  { id: 1, name: "리본 곰돌이 모루인형", category: "모루인형", price: 12000, stock: 30, image: "img/product-1.jpg", size: "높이 약 11cm", description: "도톰한 갈색 모루를 돌돌 감아 만든 곰돌이예요. 목에는 주황 리본을 묶었어요. 팔다리에 철사가 들어 있어 앉은 자세를 바꿀 수 있어요." },
  { id: 2, name: "귤 모자 토끼 모루인형", category: "모루인형", price: 14000, stock: 20, image: "img/product-2.jpg", size: "높이 약 14cm (귀 포함)", description: "머리에 귤을 얹고 품에도 귤을 안은 아이보리 토끼예요. 긴 귀는 원하는 방향으로 구부릴 수 있어요." },
  { id: 3, name: "오렌지 튤립 한 송이", category: "모루꽃", price: 6500, stock: 50, image: "img/product-3.jpg", size: "길이 약 30cm", description: "꽃잎을 겹겹이 감아 봉오리를 만든 튤립이에요. 줄기를 구부려 꽃병에도, 책상 위에도 세워 둘 수 있어요." },
  { id: 4, name: "튤립 데이지 꽃다발", category: "모루꽃", price: 28000, stock: 10, image: "img/product-4.jpg", size: "높이 약 35cm", description: "튤립 세 송이와 데이지 네 송이를 아이보리 종이로 감쌌어요. 시들지 않아서 졸업식이나 생일 선물로 오래 남아요." },
  { id: 5, name: "오렌지 한 조각 키링", category: "터프팅 키링", price: 9800, stock: 40, image: "img/product-5.jpg", size: "지름 약 8cm", description: "과육 한 칸 한 칸을 다른 색 실로 심은 오렌지 키링이에요. 도톰해서 가방에 달면 눈에 잘 띄어요." },
  { id: 6, name: "달걀프라이 키링", category: "터프팅 키링", price: 9800, stock: 35, image: "img/product-6.jpg", size: "너비 약 9cm", description: "노른자가 방긋 웃는 달걀프라이 키링이에요. 흰자 가장자리를 둥글게 깎아 만질 때 폭신해요." },
  { id: 7, name: "모루 머리핀 3종 세트", category: "소품", price: 8500, stock: 25, image: "img/product-7.jpg", size: "핀 길이 약 6cm", description: "데이지, 폼폼, 튤립 머리핀이 하나씩 들어 있어요. 하나만 꽂아도, 셋을 나란히 꽂아도 잘 어울려요." },
  { id: 8, name: "꽃잎 손거울", category: "소품", price: 16500, stock: 15, image: "img/product-8.jpg", size: "길이 약 22cm", description: "둥근 거울 둘레에 주황 꽃잎 열 장을 둘렀어요. 손잡이까지 모루를 감아 잡는 느낌이 부드러워요." }
];

// 회원 등급 (minSpent: 지금까지 결제한 금액, rate: 적립률 %)
const GRADES = [
  { id: 1, name: "솜털", minSpent: 0, rate: 1 },
  { id: 2, name: "몽글", minSpent: 50000, rate: 3 },
  { id: 3, name: "포근", minSpent: 150000, rate: 5 },
  { id: 4, name: "플러피", minSpent: 300000, rate: 7 }
];

// 가입 축하 포인트, 슬라이드가 바뀌는 간격(밀리초)
const JOIN_POINT = 3000;
const SLIDE_INTERVAL = 6000;


/* =========================================================
   2. 저장소 — 지금은 브라우저(localStorage)에 저장
      데이터베이스를 연결할 때는 이 부분을 바꾸면 됩니다.

      members : { id, name, email, salt, pwHash, joinedAt }
      orders  : { id, memberId, items, subtotal, usedPoint, paid, earned, rate, shipName, shipAddress, createdAt }
      points  : { memberId, amount, reason, createdAt }
      carts   : { 회원번호 또는 "guest": [{ productId, qty }] }
      sold    : { 상품번호: 팔린 수량 }
      session : 로그인한 회원번호
   ========================================================= */
const STORE_PREFIX = "fluffymood.";
const memoryStore = {}; // 브라우저가 저장을 막아 둔 경우에 쓰는 임시 저장소

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(STORE_PREFIX + key);
    return raw === null ? (key in memoryStore ? memoryStore[key] : fallback) : JSON.parse(raw);
  } catch (e) {
    return key in memoryStore ? memoryStore[key] : fallback;
  }
}

function save(key, value) {
  memoryStore[key] = value;
  try {
    localStorage.setItem(STORE_PREFIX + key, JSON.stringify(value));
  } catch (e) { /* 저장이 막힌 브라우저에서는 창을 닫을 때까지만 유지 */ }
}


/* =========================================================
   3. 자주 쓰는 도구
   ========================================================= */
const $ = (id) => document.getElementById(id);
const won = (n) => n.toLocaleString("ko-KR") + "원";
const pt = (n) => n.toLocaleString("ko-KR") + "P";
const dateText = (iso) => new Date(iso).toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric" });

// 사용자가 입력한 글자가 HTML 로 실행되지 않게 바꿉니다
function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

let toastTimer;
function toast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("is-on"), 2600);
}


/* =========================================================
   4. 회원 · 등급 · 포인트
   ========================================================= */
function currentMember() {
  const id = load("session", null);
  return load("members", []).find((m) => m.id === id) || null;
}

function pointBalance(memberId) {
  return load("points", []).filter((p) => p.memberId === memberId).reduce((sum, p) => sum + p.amount, 0);
}

function addPoint(memberId, amount, reason) {
  if (!amount) return;
  const points = load("points", []);
  points.push({ memberId, amount, reason, createdAt: new Date().toISOString() });
  save("points", points);
}

function ordersOf(memberId) {
  return load("orders", []).filter((o) => o.memberId === memberId);
}

function spentOf(memberId) {
  return ordersOf(memberId).reduce((sum, o) => sum + o.paid, 0);
}

function gradeOf(spent) {
  return [...GRADES].reverse().find((g) => spent >= g.minSpent);
}

function memberGrade(member) {
  return gradeOf(member ? spentOf(member.id) : 0);
}

function earnPoint(paid, rate) {
  return Math.floor(paid * rate / 100);
}

// 비밀번호는 원래 글자 그대로 저장하지 않고 알아볼 수 없게 바꿔 저장합니다
async function hashPassword(password, salt) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: encoder.encode(salt), iterations: 100000 }, key, 256);
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function newId() {
  return [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const canHash = () => Boolean(window.crypto && crypto.subtle);
const HTTPS_MESSAGE = "이 주소에서는 비밀번호를 안전하게 저장할 수 없어요. https 로 시작하는 주소로 열어 주세요.";

// 로그인 뒤 돌아갈 화면
let afterLogin = "#/mypage";

function startSession(memberId) {
  mergeGuestCart(memberId);
  save("session", memberId);
  updateHeader();
  const next = afterLogin;
  afterLogin = "#/mypage";
  go(next);
}

async function handleJoin(event) {
  event.preventDefault();
  const name = $("joinName").value.trim();
  const email = $("joinEmail").value.trim().toLowerCase();
  const pw = $("joinPw").value;
  const fail = (message, field) => { $("joinError").textContent = message; if (field) $(field).focus(); };

  if (!name) return fail("이름을 적어 주세요.", "joinName");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("이메일을 name@example.com 형태로 적어 주세요.", "joinEmail");
  if (pw.length < 8) return fail("비밀번호를 8자 이상으로 적어 주세요.", "joinPw");
  if (pw !== $("joinPw2").value) return fail("비밀번호 확인이 위의 비밀번호와 달라요.", "joinPw2");
  if (load("members", []).some((m) => m.email === email)) return fail("이미 가입한 이메일이에요. 로그인해 주세요.", "joinEmail");
  if (!canHash()) return fail(HTTPS_MESSAGE);

  $("joinSubmit").disabled = true;
  try {
    const salt = newId();
    const member = { id: newId(), name, email, salt, pwHash: await hashPassword(pw, salt), joinedAt: new Date().toISOString() };
    save("members", [...load("members", []), member]);
    addPoint(member.id, JOIN_POINT, "가입 축하");
    event.target.reset();
    $("joinError").textContent = "";
    startSession(member.id);
    toast(`가입했어요. ${pt(JOIN_POINT)}를 드렸어요.`);
  } finally {
    $("joinSubmit").disabled = false;
  }
}

async function handleLogin(event) {
  event.preventDefault();
  const email = $("loginEmail").value.trim().toLowerCase();
  const pw = $("loginPw").value;
  if (!email || !pw) { $("loginError").textContent = "이메일과 비밀번호를 모두 적어 주세요."; return; }
  if (!canHash()) { $("loginError").textContent = HTTPS_MESSAGE; return; }

  const member = load("members", []).find((m) => m.email === email);
  if (!member || await hashPassword(pw, member.salt) !== member.pwHash) {
    $("loginError").textContent = "이메일이나 비밀번호가 맞지 않아요. 다시 확인해 주세요.";
    return;
  }
  event.target.reset();
  $("loginError").textContent = "";
  startSession(member.id);
  toast(`${member.name}님, 반가워요.`);
}

function handleLogout() {
  save("session", null);
  updateHeader();
  go("#/");
  toast("로그아웃했어요.");
}


/* =========================================================
   5. 상품 · 재고 · 장바구니
   ========================================================= */
const findProduct = (id) => PRODUCTS.find((p) => p.id === Number(id));
const stockOf = (product) => Math.max(0, product.stock - (load("sold", {})[product.id] || 0));
const cartKey = () => { const m = currentMember(); return m ? m.id : "guest"; };

// 재고보다 많이 담긴 상품은 재고만큼으로 맞춥니다
function cleanItems(items) {
  return (items || []).map((i) => {
    const product = findProduct(i.productId);
    return product ? { productId: i.productId, qty: Math.min(i.qty, stockOf(product)) } : null;
  }).filter((i) => i && i.qty > 0);
}

const getCart = () => cleanItems(load("carts", {})[cartKey()]);

function setCart(items) {
  save("carts", { ...load("carts", {}), [cartKey()]: items });
  updateHeader();
}

function mergeGuestCart(memberId) {
  const carts = load("carts", {});
  const mine = carts[memberId] || [];
  (carts.guest || []).forEach((g) => {
    const same = mine.find((i) => i.productId === g.productId);
    if (same) same.qty += g.qty; else mine.push(g);
  });
  carts[memberId] = cleanItems(mine);
  carts.guest = [];
  save("carts", carts);
}

function addToCart(productId, qty) {
  const product = findProduct(productId);
  const cart = getCart();
  const line = cart.find((i) => i.productId === productId);
  const already = line ? line.qty : 0;
  if (already + qty > stockOf(product)) {
    toast(`재고가 ${stockOf(product)}개예요. 장바구니에 이미 ${already}개 담겨 있어요.`);
    return false;
  }
  if (line) line.qty += qty; else cart.push({ productId, qty });
  setCart(cart);
  return true;
}

const cartTotal = (items) => items.reduce((sum, i) => sum + findProduct(i.productId).price * i.qty, 0);
const cartQty = (items) => items.reduce((sum, i) => sum + i.qty, 0);


/* =========================================================
   6. 화면 그리기
   ========================================================= */
function updateHeader() {
  const loggedIn = Boolean(currentMember());
  document.querySelectorAll("[data-guest]").forEach((el) => { el.hidden = loggedIn; });
  document.querySelectorAll("[data-member]").forEach((el) => { el.hidden = !loggedIn; });
  $("cartCount").textContent = cartQty(getCart());
}

function productCard(product) {
  return `
    <li>
      <a class="product" href="#/product/${product.id}">
        <img src="${product.image}" alt="${esc(product.name)}" width="900" height="900" loading="lazy">
        <span class="product-cat">${esc(product.category)}</span>
        <span class="product-name">${esc(product.name)}</span>
        <span class="product-price">${stockOf(product) ? won(product.price) : "품절"}</span>
      </a>
    </li>`;
}

function renderHome() {
  $("homeProducts").innerHTML = CATEGORIES.map((c) => PRODUCTS.find((p) => p.category === c)).filter(Boolean).map(productCard).join("");
  $("joinPointText").textContent = pt(JOIN_POINT);
  $("gradeList").innerHTML = GRADES.map((g) => `
    <li>
      <strong class="grade-rate">${g.rate}%</strong>
      <span class="grade-name">${esc(g.name)}</span>
      <span>${g.minSpent ? `누적 결제 ${won(g.minSpent)}부터` : "가입하면 바로"}</span>
    </li>`).join("");
}

function shopHash(category, query) {
  return "#/shop" + (category ? "/" + encodeURIComponent(category) : "") + (query ? "?q=" + encodeURIComponent(query) : "");
}

function renderShop(category, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const list = PRODUCTS.filter((p) =>
    (!category || p.category === category) &&
    words.every((w) => `${p.name} ${p.category}`.toLowerCase().includes(w)));

  $("shopTitle").textContent = category || "전체 상품";
  $("searchInput").value = query;
  $("filters").innerHTML = ["", ...CATEGORIES].map((c) =>
    `<a class="chip" href="${shopHash(c, query)}"${c === category ? ' aria-current="true"' : ""}>${esc(c || "전체")}</a>`).join("");
  $("resultCount").textContent = query ? `'${query}' 검색 결과 ${list.length}개` : `상품 ${list.length}개`;
  $("shopProducts").innerHTML = list.map(productCard).join("");
  $("shopEmpty").hidden = list.length > 0;
}

function renderProduct(product) {
  const stock = stockOf(product);
  const grade = memberGrade(currentMember());
  $("productDetail").innerHTML = `
    <img class="detail-img" src="${product.image}" alt="${esc(product.name)}" width="900" height="900">
    <div class="detail-info">
      <a href="${shopHash(product.category, "")}">${esc(product.category)}</a>
      <h1>${esc(product.name)}</h1>
      <p class="detail-price">${won(product.price)}</p>
      <p class="detail-desc">${esc(product.description)}</p>
      <dl class="spec">
        <div><dt>크기</dt><dd>${esc(product.size)}</dd></div>
        <div><dt>적립</dt><dd>${pt(earnPoint(product.price, grade.rate))} (${esc(grade.name)} 등급 ${grade.rate}%)</dd></div>
        <div><dt>재고</dt><dd>${stock ? stock + "개" : "품절"}</dd></div>
      </dl>
      ${stock ? `
      <div class="buy">
        ${stepper(1, product.name)}
        <button type="button" class="btn btn-line" id="addBtn">장바구니 담기</button>
        <button type="button" class="btn" id="buyBtn">바로 주문하기</button>
      </div>` : `<p class="notice">지금은 모두 팔렸어요.</p>`}
    </div>`;
  if (!stock) return;

  const box = $("productDetail").querySelector(".stepper");
  let qty = 1;
  const show = () => updateStepper(box, qty, stock);
  show();
  box.addEventListener("click", (e) => {
    const step = Number(e.target.dataset.step || 0);
    qty = Math.min(stock, Math.max(1, qty + step));
    show();
  });
  $("addBtn").addEventListener("click", () => {
    if (addToCart(product.id, qty)) toast(`${product.name} ${qty}개를 담았어요.`);
  });
  $("buyBtn").addEventListener("click", () => {
    if (addToCart(product.id, qty)) go("#/checkout");
  });
}

function stepper(qty, name) {
  return `
    <div class="stepper" role="group" aria-label="${esc(name)} 수량">
      <button type="button" data-step="-1" aria-label="하나 빼기">−</button>
      <output>${qty}</output>
      <button type="button" data-step="1" aria-label="하나 더하기">+</button>
    </div>`;
}

function updateStepper(box, qty, stock) {
  box.querySelector("output").textContent = qty;
  box.querySelector('[data-step="-1"]').disabled = qty <= 1;
  box.querySelector('[data-step="1"]').disabled = qty >= stock;
}

function renderCart() {
  const items = getCart();
  $("cartEmpty").hidden = items.length > 0;
  $("cartBody").hidden = items.length === 0;
  $("cartList").innerHTML = items.map((i) => {
    const p = findProduct(i.productId);
    return `
      <li data-id="${p.id}">
        <a href="#/product/${p.id}"><img src="${p.image}" alt="" width="900" height="900"></a>
        <div class="cart-info">
          <a href="#/product/${p.id}">${esc(p.name)}</a>
          <span>${won(p.price)}</span>
          ${stepper(i.qty, p.name)}
        </div>
        <div class="cart-side">
          <strong>${won(p.price * i.qty)}</strong>
          <button type="button" class="text-btn" data-remove aria-label="${esc(p.name)} 삭제">삭제</button>
        </div>
      </li>`;
  }).join("");
  items.forEach((i) => updateStepper($("cartList").querySelector(`[data-id="${i.productId}"] .stepper`), i.qty, stockOf(findProduct(i.productId))));
  $("cartQty").textContent = cartQty(items) + "개";
  $("cartTotal").textContent = won(cartTotal(items));
}

function handleCartClick(event) {
  const row = event.target.closest("li[data-id]");
  if (!row) return;
  const id = Number(row.dataset.id);
  const step = Number(event.target.dataset.step || 0);
  let items = getCart();
  if (step) {
    items.find((i) => i.productId === id).qty += step;
  } else if ("remove" in event.target.dataset) {
    items = items.filter((i) => i.productId !== id);
    toast("장바구니에서 뺐어요.");
  } else {
    return;
  }
  setCart(items);
  renderCart();
  // 다시 그린 뒤에도 키보드 위치를 유지합니다
  if (step) {
    const buttons = $("cartList").querySelector(`[data-id="${id}"] .stepper`);
    (buttons.querySelector(`[data-step="${step}"]:not(:disabled)`) || buttons.querySelector("button:not(:disabled)"))?.focus();
  }
}

/* ---------- 체험 결제 ---------- */
function usablePoint() {
  const member = currentMember();
  return Math.min(pointBalance(member.id), cartTotal(getCart()));
}

function typedPoint() {
  return Number($("usePoint").value.replace(/\D/g, "")) || 0;
}

function updateCheckoutTotal() {
  const member = currentMember();
  const subtotal = cartTotal(getCart());
  const use = Math.min(typedPoint(), usablePoint());
  const grade = memberGrade(member);
  $("coSubtotal").textContent = won(subtotal);
  $("coPoint").textContent = use ? "-" + pt(use) : pt(0);
  $("coTotal").textContent = won(subtotal - use);
  $("coEarnLabel").textContent = `적립 예정 (${grade.name} ${grade.rate}%)`;
  $("coEarn").textContent = pt(earnPoint(subtotal - use, grade.rate));
  return use;
}

function itemRows(items) {
  return items.map((i) => `<li><span>${esc(i.name)} × ${i.qty}</span><span>${won(i.price * i.qty)}</span></li>`).join("");
}

function cartSnapshot() {
  return getCart().map((i) => {
    const p = findProduct(i.productId);
    return { productId: p.id, name: p.name, price: p.price, qty: i.qty };
  });
}

function renderCheckout() {
  const member = currentMember();
  $("checkoutItems").innerHTML = itemRows(cartSnapshot());
  $("shipName").value = member.name;
  $("shipAddress").value = "";
  $("usePoint").value = "0";
  $("myPoint").textContent = `(보유 ${pt(pointBalance(member.id))})`;
  $("checkoutError").textContent = "";
  updateCheckoutTotal();
}

function handleCheckout(event) {
  event.preventDefault();
  const member = currentMember();
  const items = cartSnapshot();
  if (!member || !items.length) { route(); return; }

  const shipName = $("shipName").value.trim();
  const shipAddress = $("shipAddress").value.trim();
  if (!shipName) { $("checkoutError").textContent = "받는 분 이름을 적어 주세요."; $("shipName").focus(); return; }
  if (!shipAddress) { $("checkoutError").textContent = "주소를 적어 주세요."; $("shipAddress").focus(); return; }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const usedPoint = updateCheckoutTotal();
  const paid = subtotal - usedPoint;
  const rate = memberGrade(member).rate; // 주문하는 순간의 등급으로 적립
  const earned = earnPoint(paid, rate);
  const order = {
    id: "FM" + Date.now(), memberId: member.id, items, subtotal, usedPoint, paid, earned, rate,
    shipName, shipAddress, createdAt: new Date().toISOString()
  };

  save("orders", [...load("orders", []), order]);
  const sold = load("sold", {});
  items.forEach((i) => { sold[i.productId] = (sold[i.productId] || 0) + i.qty; });
  save("sold", sold);
  addPoint(member.id, -usedPoint, "주문에 사용");
  addPoint(member.id, earned, `주문 적립 ${rate}%`);
  setCart([]);
  go("#/done/" + order.id);
}

function orderTotals(o) {
  return `
    <dl class="order-total">
      <div><dt>상품 금액</dt><dd>${won(o.subtotal)}</dd></div>
      <div><dt>포인트 사용</dt><dd>${o.usedPoint ? "-" : ""}${pt(o.usedPoint)}</dd></div>
      <div class="total"><dt>체험 결제 금액</dt><dd>${won(o.paid)}</dd></div>
      <div><dt>적립 (${o.rate}%)</dt><dd>${pt(o.earned)}</dd></div>
    </dl>`;
}

function renderDone(order) {
  const member = currentMember();
  const before = gradeOf(spentOf(member.id) - order.paid);
  const now = memberGrade(member);
  $("doneBody").innerHTML = `
    <p class="lead">주문번호 ${esc(order.id)}. 실제로 결제된 금액은 없어요.</p>
    ${now.id > before.id ? `<p class="notice">${esc(now.name)} 등급이 됐어요. 다음 주문부터 ${now.rate}%가 쌓여요.</p>` : ""}
    <ul class="order-items">${itemRows(order.items)}</ul>
    ${orderTotals(order)}`;
}

/* ---------- 마이페이지 ---------- */
function renderMypage() {
  const member = currentMember();
  const spent = spentOf(member.id);
  const grade = gradeOf(spent);
  const next = GRADES.find((g) => g.minSpent > spent);
  const percent = next ? Math.floor((spent - grade.minSpent) / (next.minSpent - grade.minSpent) * 100) : 100;

  $("myTitle").textContent = `${member.name}님의 마이페이지`;
  $("myGrade").textContent = `${grade.name} 등급, ${grade.rate}% 적립`;
  $("myBar").setAttribute("aria-valuenow", percent);
  $("myBar").firstElementChild.style.width = percent + "%";
  $("myNext").textContent = next
    ? `${won(next.minSpent - spent)} 더 결제하면 ${next.name} 등급이 되고 ${next.rate}%가 쌓여요.`
    : "가장 높은 등급이에요.";
  $("myPointTotal").textContent = pt(pointBalance(member.id));
  $("myInfo").textContent = `${member.email}, ${dateText(member.joinedAt)} 가입`;

  const orders = ordersOf(member.id).reverse();
  $("myOrders").innerHTML = orders.length ? orders.map((o, index) => `
    <details class="order"${index === 0 ? " open" : ""}>
      <summary>
        <span>${esc(o.items[0].name)}${o.items.length > 1 ? ` 외 ${o.items.length - 1}종` : ""}</span>
        <strong>${won(o.paid)}</strong>
        <small>${dateText(o.createdAt)}, 체험 결제 완료</small>
      </summary>
      <ul class="order-items">${itemRows(o.items)}</ul>
      ${orderTotals(o)}
      <p class="order-ship">주문번호 ${esc(o.id)}<br>받는 분 ${esc(o.shipName)}, ${esc(o.shipAddress)}</p>
    </details>`).join("")
    : `<div class="empty"><p>아직 주문한 상품이 없어요.</p><a class="btn" href="#/shop">상품 보러 가기</a></div>`;

  $("myPoints").innerHTML = load("points", []).filter((p) => p.memberId === member.id).reverse().map((p) => `
    <li><span>${esc(p.reason)}<small>${dateText(p.createdAt)}</small></span><strong>${p.amount > 0 ? "+" : ""}${pt(p.amount)}</strong></li>`).join("");
}


/* =========================================================
   7. 화면 이동 — 주소의 # 뒤를 보고 알맞은 화면을 보여 줍니다
   ========================================================= */
function go(hash) {
  if (location.hash === hash) route(); else location.hash = hash;
}

function showView(name, title) {
  document.querySelectorAll(".view").forEach((v) => { v.hidden = v.id !== "view-" + name; });
  document.title = (title ? title + " | " : "") + "fluffy mood";
}

function safeDecode(text) {
  try { return decodeURIComponent(text); } catch (e) { return text; }
}

function route() {
  if (location.hash === "#main") return; // 본문 건너뛰기 링크
  const [path, search = ""] = location.hash.replace(/^#\/?/, "").split("?");
  const [page, rawArg = ""] = path.split("/");
  const arg = safeDecode(rawArg);
  const member = currentMember();

  // 로그인이 필요한 화면
  if (["checkout", "mypage", "done"].includes(page) && !member) {
    afterLogin = page === "checkout" ? "#/checkout" : "#/mypage";
    toast("로그인하면 이어서 볼 수 있어요.");
    location.replace("#/login");
    return;
  }
  if (["login", "join"].includes(page) && member) { location.replace("#/mypage"); return; }
  if (page === "checkout" && !getCart().length) { location.replace("#/cart"); return; }

  if (page === "") {
    showView("home");
    renderHome();
  } else if (page === "shop" && (!arg || CATEGORIES.includes(arg))) {
    showView("shop", arg || "전체 상품");
    renderShop(arg, (new URLSearchParams(search).get("q") || "").trim());
  } else if (page === "product" && findProduct(arg)) {
    showView("product", findProduct(arg).name);
    renderProduct(findProduct(arg));
  } else if (page === "cart") {
    showView("cart", "장바구니");
    renderCart();
  } else if (page === "checkout") {
    showView("checkout", "체험 결제");
    renderCheckout();
  } else if (page === "done" && ordersOf(member.id).some((o) => o.id === arg)) {
    showView("done", "체험 결제 완료");
    renderDone(ordersOf(member.id).find((o) => o.id === arg));
  } else if (page === "login") {
    showView("login", "로그인");
  } else if (page === "join") {
    showView("join", "회원가입");
  } else if (page === "mypage") {
    showView("mypage", "마이페이지");
    renderMypage();
  } else {
    showView("none", "페이지 없음");
  }

  document.querySelectorAll("#navList a").forEach((a) => {
    const on = page === "shop" && a.dataset.category === arg;
    if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  updateHeader();
  window.scrollTo(0, 0);
}


/* =========================================================
   8. 첫 화면 슬라이드 — 6초마다 교차
   ========================================================= */
function startSlider() {
  const slides = [...document.querySelectorAll(".slide")];
  let index = 0;
  let timer = null;
  let playing = true;

  $("slideDots").innerHTML = slides.map((_, i) => `<button type="button" aria-label="${i + 1}번째 사진"></button>`).join("");
  const dots = [...$("slideDots").children];

  function show(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((s, i) => { s.classList.toggle("is-on", i === index); s.inert = i !== index; });
    dots.forEach((d, i) => { if (i === index) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
  }
  function restart() {
    clearInterval(timer);
    if (playing) timer = setInterval(() => show(index + 1), SLIDE_INTERVAL);
  }

  dots.forEach((d, i) => d.addEventListener("click", () => { show(i); restart(); }));
  $("slidePause").addEventListener("click", () => {
    playing = !playing;
    $("slidePause").textContent = playing ? "멈춤" : "재생";
    restart();
  });
  show(0);
  restart();
}


/* =========================================================
   9. 시작
   ========================================================= */
$("navList").innerHTML = ["", ...CATEGORIES].map((c) =>
  `<li><a href="${shopHash(c, "")}" data-category="${esc(c)}">${esc(c || "전체")}</a></li>`).join("");

$("logoutBtn").addEventListener("click", handleLogout);
$("joinForm").addEventListener("submit", handleJoin);
$("loginForm").addEventListener("submit", handleLogin);
$("cartList").addEventListener("click", handleCartClick);
$("checkoutForm").addEventListener("submit", handleCheckout);
$("searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  go(shopHash("", $("searchInput").value.trim())); // 분류와 상관없이 전체 상품에서 찾습니다
});
$("usePoint").addEventListener("input", updateCheckoutTotal);
$("usePoint").addEventListener("change", () => { $("usePoint").value = updateCheckoutTotal(); });
$("useAllPoint").addEventListener("click", () => { $("usePoint").value = usablePoint(); updateCheckoutTotal(); });

window.addEventListener("hashchange", route);
startSlider();
route();
