// Cart, promo codes and checkout. Cash on delivery only.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const WHATSAPP = '917262053438';
const DELIVERY = 30, FREE_FROM = 399;
const PROMO_CODES = {
  WELCOME10: { type: 'percent', value: 10, minOrder: 0, desc: '10% off' },
  FIRST100: { type: 'flat', value: 100, minOrder: 599, desc: '₹100 off over ₹599' },
};
const PICS = { laddu: 'laddu-s', thepla: 'thepla', 'pure-roots-chips': 'chips', 'dryfruit-sukhdi': 'sukhdi' };

let cart = [], promo = null;
try { cart = (JSON.parse(localStorage.getItem('sjCart')) || []).filter(i => i && i.id && i.price > 0 && i.qty > 0); } catch { cart = []; }

const rs = n => '₹' + n.toLocaleString('en-IN');
const safe = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pic = i => { const k = Object.keys(PICS).find(k => i.id.startsWith(k)); return k ? `/public/food/${PICS[k]}.webp` : i.img; };
const getSubtotal = () => cart.reduce((n, i) => n + i.price * i.qty, 0);
const getDeliveryCharge = () => (getSubtotal() >= FREE_FROM ? 0 : DELIVERY);
const getDiscount = () => !promo ? 0 : promo.type === 'percent' ? Math.round(getSubtotal() * promo.value / 100) : promo.value;
const getTotal = () => getSubtotal() - getDiscount() + getDeliveryCharge();

function saveCart() {
  try { localStorage.setItem('sjCart', JSON.stringify(cart)); } catch { }
  const n = cart.reduce((n, i) => n + i.qty, 0), c = $('#cartCount');
  if (c) c.textContent = n || '';
  $('#cartButton')?.setAttribute('aria-label', n ? `Cart, ${n} item${n > 1 ? 's' : ''}` : 'Cart, empty');
}

/* ---- picking food ---- */
function pickSize(b) {
  const good = b.closest('.good');
  good.querySelectorAll('.sizes button').forEach(x => x.setAttribute('aria-pressed', x === b));
  good.querySelector('.price').textContent = rs(+b.dataset.price);
}
function addFrom(good, btn) {
  const d = good.dataset, size = good.querySelector('.sizes [aria-pressed=true]');
  const id = size ? `${d.id}-${size.dataset.size}` : d.id, name = size ? `${d.name} (${size.dataset.size})` : d.name, price = +(size ? size.dataset.price : d.price);
  const have = cart.find(i => i.id === id);
  have ? have.qty++ : cart.push({ id, name, price, img: d.img, qty: 1 });
  saveCart();
  btn.textContent = 'Added'; clearTimeout(btn.t); btn.t = setTimeout(() => btn.textContent = 'Add to cart', 1400);
  const c = $('#cartCount'); c.classList.add('pop'); setTimeout(() => c.classList.remove('pop'), 260);
  const t = $('#cartToast'); $('#toastText').textContent = name; t.classList.add('show'); clearTimeout(t.t); t.t = setTimeout(() => t.classList.remove('show'), 3200);
}

/* ---- cart ---- */
const lineHTML = (i, edit) => `<div class="line" data-id="${safe(i.id)}"><span class="pic"><img src="${safe(pic(i))}" alt=""></span>
  <div><b>${safe(i.name)}</b>${edit ? `<span class="qty"><button data-q="-1" aria-label="One less">−</button><span>${i.qty}</span><button data-q="1" aria-label="One more">+</button></span>` : `<span style="color:var(--soft)">${i.qty} × ${rs(i.price)}</span>`}</div>
  <div class="right">${rs(i.price * i.qty)}${edit ? '<br><button class="gone" data-q="0">Remove</button>' : ''}</div></div>`;
const rowsHTML = () => `<div><span>Subtotal</span><span>${rs(getSubtotal())}</span></div>${getDiscount() ? `<div><span>Discount, ${promo.code}</span><span>−${rs(getDiscount())}</span></div>` : ''}<div><span>Delivery</span><span>${getDeliveryCharge() ? rs(getDeliveryCharge()) : 'Free'}</span></div><div class="tot"><span>Total</span><span>${rs(getTotal())}</span></div>`;

function say(text) { const m = $('#promoMessage'); m.textContent = text; m.hidden = !text; }
function renderCart() {
  let dropped = '';
  if (promo && getSubtotal() < promo.minOrder) { dropped = `${promo.code} needs an order of ${rs(promo.minOrder)} or more, so it was removed.`; promo = null; }
  const has = cart.length > 0, left = FREE_FROM - getSubtotal();
  $('#cartItems').innerHTML = has ? cart.map(i => lineHTML(i, true)).join('') : '<div class="none"><p>Your cart is empty.</p><button class="txt" data-close>See the food</button></div>';
  $('#cartFooter').hidden = !has;
  if (!has) return;
  $('#free').innerHTML = `${left > 0 ? `Add ${rs(left)} more for free delivery` : 'You have free delivery'}<i style="--p:${Math.min(100, getSubtotal() / FREE_FROM * 100)}%"></i>`;
  $('#codeForm').hidden = !!promo; $('#codes').hidden = !!promo; $('#promoApplied').hidden = !promo;
  if (promo) $('#promoCodeText').textContent = `${promo.code}, ${promo.desc}`;
  if (dropped) say(dropped);
  $('#cartRows').innerHTML = rowsHTML();
}
function applyPromo(code) {
  code = (code || $('#promoInput').value).trim().toUpperCase(); const p = PROMO_CODES[code];
  if (!code) return say('Type a promo code first.');
  if (!p) return say(`${code} isn't a code we have. Check the spelling.`);
  if (getSubtotal() < p.minOrder) return say(`${code} works on orders of ${rs(p.minOrder)} or more.`);
  promo = { code, ...p }; $('#promoInput').value = ''; say(''); renderCart();
}
function openCart() { say(''); renderCart(); $('#cartToast').classList.remove('show'); if (!$('#cartSidebar').open) $('#cartSidebar').showModal(); }
function closeCart() { $('#cartSidebar').close(); }

/* ---- checkout ---- */
function proceedToCheckout() { if (!cart.length) return; closeCart(); $('#checkoutItems').innerHTML = cart.map(i => lineHTML(i)).join(''); $('#checkoutRows').innerHTML = rowsHTML(); $('#checkout').showModal(); $('#checkout').scrollTop = 0; }
const soon = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('timeout')), ms))]);
const orderText = o => ['Hi, I would like to order from Sesame & Jaggery.', '', ...o.items.map(i => `${i.qty} x ${i.name}: ${rs(i.price * i.qty)}`), '',
  `Subtotal: ${rs(o.subtotal)}`, ...(o.discount ? [`Discount (${o.promoCode}): -${rs(o.discount)}`] : []), `Delivery: ${o.delivery ? rs(o.delivery) : 'Free'}`, `Total: ${rs(o.total)}, cash on delivery`, '',
  `Name: ${o.name}`, `Phone: ${o.phone}`, ...(o.email ? [`Email: ${o.email}`] : []), `Address: ${o.address}`, ...(o.notes ? [`Notes: ${o.notes}`] : [])].join('\n');
function emptyCart() { cart = []; promo = null; saveCart(); $('#checkoutForm').reset(); }

async function placeOrder(e) {
  e.preventDefault();
  const f = new FormData(e.target), get = k => String(f.get(k) || '').trim(), btn = $('#placeOrder');
  const o = { name: get('name'), phone: get('phone'), email: get('email'), address: get('address'), notes: get('notes'), items: cart, subtotal: getSubtotal(), discount: getDiscount(), delivery: getDeliveryCharge(), total: getTotal(), promoCode: promo ? promo.code : null };
  btn.disabled = true; btn.textContent = 'One moment';
  let saved = null;
  // signed-in customers get the order saved to their account
  try { if (typeof sb !== 'undefined' && sb && await soon(getUser(), 5000)) saved = await soon(createOrder(o), 9000); } catch (err) { console.warn('Order not saved to the account:', err); }
  btn.disabled = false; btn.textContent = 'Place order';
  const done = $('#orderSuccessModal');
  if (saved) {
    done.innerHTML = `<h2>Order placed</h2><p>Your order number is ${safe(saved.order_id)}. We'll contact you to confirm delivery.</p><button class="btn" data-finish>Done</button>`;
    emptyCart();
  } else {
    // everyone else sends it on WhatsApp, so no order is ever lost
    done.innerHTML = `<h2>One last tap</h2><p>Your order is written out for you. Send it to us on WhatsApp and we'll confirm it there.</p><a class="btn" data-sent target="_blank" rel="noopener" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(orderText(o))}">Send order on WhatsApp</a><button class="txt" data-back>Go back and edit</button>`;
  }
  done.showModal();
}

/* ---- wiring ---- */
document.addEventListener('click', e => {
  const t = e.target, b = t.closest('button, a');
  if (t.matches('dialog') && t.id === 'cartSidebar') return closeCart();
  if (!b) return;
  if (b.matches('.sizes button')) return pickSize(b);
  if (b.matches('.good .btn')) return addFrom(b.closest('.good'), b);
  if (b.dataset.q !== undefined) {
    const i = cart.find(x => x.id === b.closest('.line').dataset.id), q = +b.dataset.q; if (!i) return;
    i.qty = q ? i.qty + q : 0; cart = cart.filter(x => x.qty > 0); saveCart(); return renderCart();
  }
  if (b.dataset.code) return applyPromo(b.dataset.code);
  if (b.matches('[data-close]')) { b.closest('dialog').close(); if (b.closest('.none')) $('#food').scrollIntoView(); return; }
  if (b.matches('[data-back]')) return $('#orderSuccessModal').close();
  if (b.matches('[data-finish]')) { $('#orderSuccessModal').close(); $('#checkout').close(); return; }
  if (b.matches('[data-sent]')) { setTimeout(() => { emptyCart(); $('#orderSuccessModal').innerHTML = '<h2>Thank you</h2><p>Once your message is sent, we\'ll reply on WhatsApp to confirm your order.</p><button class="btn" data-finish>Done</button>'; }, 400); }
});
$('#codeForm').addEventListener('submit', e => { e.preventDefault(); applyPromo(); });
$('#removePromo').addEventListener('click', () => { promo = null; renderCart(); });
$('#checkoutForm').addEventListener('submit', placeOrder);
saveCart();

// fill in what we know about a signed-in customer
document.addEventListener('DOMContentLoaded', () => {
  const t = setInterval(async () => {
    if (typeof sb === 'undefined' || !sb) return;
    clearInterval(t);
    const u = await getUser().catch(() => null); if (!u) return;
    const p = await getUserProfile().catch(() => null), f = $('#checkoutForm').elements;
    if (!f.email.value) f.email.value = u.email || '';
    if (p && !f.name.value) f.name.value = p.full_name || '';
    if (p && !f.phone.value) f.phone.value = p.phone || '';
  }, 400);
  setTimeout(() => clearInterval(t), 10000);
});
// "Cart" on the other pages links here
if (location.hash === '#cart') { history.replaceState(null, '', '/'); openCart(); }
