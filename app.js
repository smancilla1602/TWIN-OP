// Configuración del producto y WhatsApp (cambia el número por el tuyo con código de país)
const WHATSAPP_NUMBER = '523141977775';

const PRODUCT = {
  name: 'CREAZY KING OF-DESINGN TEE',
  price: 699,
  image: 'img/modelo-azotea-frente.jpg'
};

let selectedSize = 'L';
let cart = [];

// Elementos DOM principales
const scrollProgress = document.getElementById('scrollProgress');
const heroMainImage = document.getElementById('heroMainImage');
const mediaSpecTag = document.getElementById('mediaSpecTag');
const thumbBtns = document.querySelectorAll('.thumb-btn');
const sizeBtns = document.querySelectorAll('.size-btn');
const selectedSizeLabel = document.getElementById('selectedSizeLabel');
const addToCartBtn = document.getElementById('addToCartBtn');

const overlay = document.getElementById('overlay');
const cartDrawer = document.getElementById('cartDrawer');
const openCartBtn = document.getElementById('openCartBtn');
const closeCartBtn = document.getElementById('closeCartBtn');
const cartItemsContainer = document.getElementById('cartItemsContainer');
const cartCount = document.getElementById('cartCount');
const drawerCount = document.getElementById('drawerCount');
const cartSubtotal = document.getElementById('cartSubtotal');
const checkoutWhatsappBtn = document.getElementById('checkoutWhatsappBtn');

const sizeModal = document.getElementById('sizeModal');
const openSizeModal = document.getElementById('openSizeModal');
const openSizeModalSpecs = document.getElementById('openSizeModalSpecs');
const closeSizeModal = document.getElementById('closeSizeModal');

const lightboxModal = document.getElementById('lightboxModal');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCode = document.getElementById('lightboxCode');
const lightboxDesc = document.getElementById('lightboxDesc');
const closeLightboxBtn = document.getElementById('closeLightboxBtn');
const galleryCards = document.querySelectorAll('.gallery-card');

// 1. Barra de progreso al hacer scroll
function updateScrollProgress() {
  if (!scrollProgress) return;
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const percent = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
  scrollProgress.style.width = `${percent}%`;
}

window.addEventListener('scroll', updateScrollProgress, { passive: true });
updateScrollProgress();

// 2. Animaciones de revelado al hacer scroll
const revealItems = document.querySelectorAll('.reveal-on-scroll');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  revealItems.forEach((el) => el.classList.add('is-visible'));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  revealItems.forEach((el) => observer.observe(el));
}

// 3. Galería de miniaturas en el Hero
thumbBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    thumbBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    heroMainImage.style.opacity = '0.35';
    setTimeout(() => {
      heroMainImage.src = btn.dataset.img;
      heroMainImage.alt = btn.dataset.label;
      mediaSpecTag.textContent = btn.dataset.label;
      heroMainImage.style.opacity = '1';
    }, 120);
  });
});

// 4. Selector de Tallas
sizeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    sizeBtns.forEach((b) => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedSize = btn.dataset.size;
    selectedSizeLabel.textContent = selectedSize;
  });
});

// 5. Control de Drawer, Guía de Tallas y Lightbox
function closeAllModals() {
  cartDrawer.classList.remove('open');
  sizeModal.classList.remove('open');
  lightboxModal.classList.remove('open');
  overlay.classList.remove('open');
  document.body.style.overflow = '';
}

function openDrawer() {
  closeAllModals();
  cartDrawer.classList.add('open');
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function openSizeGuide() {
  closeAllModals();
  sizeModal.classList.add('open');
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function openLightbox(card) {
  closeAllModals();
  lightboxImg.src = card.dataset.src;
  lightboxImg.alt = card.dataset.code || 'Fotografía TWIN-OP';
  lightboxCode.textContent = card.dataset.code || 'ARCHIVE';
  lightboxDesc.textContent = card.dataset.desc || '';
  lightboxModal.classList.add('open');
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

openCartBtn.addEventListener('click', openDrawer);
closeCartBtn.addEventListener('click', closeAllModals);
overlay.addEventListener('click', closeAllModals);

openSizeModal.addEventListener('click', openSizeGuide);
if (openSizeModalSpecs) {
  openSizeModalSpecs.addEventListener('click', openSizeGuide);
}
closeSizeModal.addEventListener('click', closeAllModals);
closeLightboxBtn.addEventListener('click', closeAllModals);

galleryCards.forEach((card) => {
  card.addEventListener('click', () => openLightbox(card));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeAllModals();
  }
});

// 6. Lógica de la Bolsa / Carrito
function renderCart() {
  const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);
  const totalMoney = cart.reduce((acc, item) => acc + item.qty * item.price, 0);

  cartCount.textContent = totalItems;
  drawerCount.textContent = totalItems;
  cartSubtotal.textContent = `$${totalMoney.toLocaleString('es-MX')} MXN`;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `<p class="empty-cart-msg text-micro">Tu bolsa está vacía. Selecciona una talla para agregar.</p>`;
    return;
  }

  cartItemsContainer.innerHTML = cart.map((item, idx) => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" />
      <div>
        <p class="text-caption">${item.name}</p>
        <p class="cart-item-size text-micro">TALLA: ${item.size}</p>
        <div class="qty-controls">
          <button type="button" onclick="updateQty(${idx}, -1)" aria-label="Disminuir cantidad">−</button>
          <span>${item.qty}</span>
          <button type="button" onclick="updateQty(${idx}, 1)" aria-label="Aumentar cantidad">+</button>
        </div>
      </div>
      <div class="cart-item-right">
        <p class="text-caption">$${(item.price * item.qty).toLocaleString('es-MX')}</p>
        <button type="button" onclick="removeItem(${idx})" class="cart-remove-btn text-micro">QUITAR</button>
      </div>
    </div>
  `).join('');
}

window.updateQty = (index, delta) => {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  renderCart();
};

window.removeItem = (index) => {
  cart.splice(index, 1);
  renderCart();
};

addToCartBtn.addEventListener('click', () => {
  const existing = cart.find((item) => item.size === selectedSize);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...PRODUCT, size: selectedSize, qty: 1 });
  }
  renderCart();
  openDrawer();
});

// 7. Finalizar pedido por WhatsApp
checkoutWhatsappBtn.addEventListener('click', () => {
  if (cart.length === 0) {
    alert('Agrega al menos una playera a tu bolsa antes de continuar.');
    return;
  }

  const lines = cart.map((i) => `• ${i.qty}x ${i.name} (Talla ${i.size}) — $${i.qty * i.price} MXN`);
  const total = cart.reduce((acc, i) => acc + i.qty * i.price, 0);
  const message = encodeURIComponent(
    `¡Hola TWIN-OP! Quiero hacer el siguiente pedido:\n\n${lines.join('\n')}\n\nTotal: $${total} MXN\n¿Me confirman disponibilidad y datos de envío?`
  );

  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, '_blank', 'noopener,noreferrer');
});