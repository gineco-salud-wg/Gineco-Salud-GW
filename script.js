// Scroll suave con offset para header fixed
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      const headerHeight = document.querySelector('header').offsetHeight;
      const targetPosition = target.offsetTop - headerHeight - 20; // 20px extra de espacio
      
      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
      
      // Cerrar menú hamburguesa
      if (nav.classList.contains('active')) {
        nav.classList.remove('active');
        hamburger.classList.remove('active');
      }
    }
  });
});

// Menú hamburguesa
const hamburger = document.getElementById('hamburger');
const nav = document.getElementById('nav');

hamburger.addEventListener('click', () => {
  nav.classList.toggle('active');
  hamburger.classList.toggle('active');
});

// Cerrar menú al hacer clic en un enlace
document.querySelectorAll('nav a').forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('active');
    hamburger.classList.remove('active');
  });
});

const heroBg = document.getElementById('heroBg');
const thumbs = document.querySelectorAll('.thumb');
const heroActions = document.getElementById('heroActions');
let currentIndex = 0;
let autoPlay;
let resumeTimer;

const productos = {
  producto1: [
    "1. Unidad (S/ 35.00)",
    "2. Unidades (S/ 65.00)",
    "3. Unidades (S/ 100.00)",
    "5. Unidades (S/ 165.00)"
  ],
  producto2: [
    "1. Unidad (S/ 35.00)",
    "2. Unidades (S/ 65.00)",
    "3. Unidades (S/ 100.00)",
    "5. Unidades (S/ 165.00)"
  ],
  producto3: [
    "1. Unidad (S/ 55.00)",
    "2. Unidades (S/ 105.00)",
    "3. Unidades (S/ 155.00)",
    "5. Unidades (S/ 265.00)"
  ],
  producto4: [
    "1. Unidad (S/ 65.00)",
    "2. Unidades (S/ 125.00)",
    "3. Unidades (S/ 185.00)",
    "5. Unidades (S/ 315.00)"
  ]
};

let currentMenu = null;
let currentBtnGroup = null;
let selectedProduct = null;
let selectedPrice = null;
let pricePerUnit = 0;

// Modal elements
const modal = document.getElementById('pedidoModal');
const closeBtn = document.querySelector('.close');
const cantidadInput = document.getElementById('cantidad');
const montoInput = document.getElementById('monto');
const recojoSelect = document.getElementById('recojo');
const courierOptions = document.getElementById('courierOptions');
const enviarBtn = document.getElementById('enviarWhatsApp');

function buildPriceMenu(list){
  const menu = document.createElement('div');
  menu.className = 'price-menu';
  list.forEach((txt) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'price-menu__item';
    item.textContent = txt;
    menu.appendChild(item);
  });
  return menu;
}

// Mostrar u ocultar opciones de courier
recojoSelect.addEventListener('change', function() {
  courierOptions.classList.toggle('hidden', this.value !== 'Courier');
});

// Cerrar modal
closeBtn.addEventListener('click', function() {
  modal.style.display = 'none';
});

// Cerrar modal al hacer clic fuera
window.addEventListener('click', function(event) {
  if (event.target === modal) {
    modal.style.display = 'none';
  }
});

// Enviar por WhatsApp - función actualizada
enviarBtn.addEventListener('click', function() {
  const nombre = document.getElementById('nombre').value;
  const celular = document.getElementById('celular').value;
  const cantidad = cantidadInput.value;
  const monto = montoInput.value;
  const recojo = recojoSelect.value;
  const agencia = document.getElementById('agencia').value;
  const departamento = document.getElementById('departamento').value;
  
  // Validaciones
  if (!nombre || !celular || !recojo) {
    alert('Por favor complete todos los campos obligatorios');
    return;
  }
  
  if (recojo === 'Courier' && (!agencia || !departamento)) {
    alert('Para envío por courier debe seleccionar agencia y departamento');
    return;
  }
  
  let mensaje = `*Pedido Producto:* ${cantidad} unidades (${monto}).%0A`;
  mensaje += `*Recojo:* ${recojo}`;
  
  if (recojo === 'Courier') {
    mensaje += ` - ${agencia}, ${departamento}`;
  }
  
  mensaje += `.%0A*Cliente:* ${nombre}.%0A`;
  mensaje += `*Celular:* ${celular}.%0A`;
  mensaje += `¿Dónde Yapeo?`;
  
  // Abrir WhatsApp - REEMPLAZA 123456789 con tu número real (sin + ni espacios)
  window.open(`https://wa.me/51926256200?text=${mensaje}`, '_blank');

  // Cerrar el modal y recargar la página
  modal.style.display = 'none';
  setTimeout(() => {
    location.reload();
  }, 500);
});

// close menu if click outside
document.addEventListener('click', (e) => {
  if(currentMenu && currentBtnGroup && !currentBtnGroup.contains(e.target)){
    currentMenu.classList.remove('open');
    currentMenu = null;
    currentBtnGroup = null;
  }
});

function renderButtons(index){
  heroActions.innerHTML = '';
  if(index === 0){ return; } // No botones en el primer wallpaper (anuncio)

  const thumb = thumbs[index];
  const productKey = thumb.dataset.product;

  const btnVer = document.createElement('button');
  btnVer.className = 'btn btn-secondary';
  btnVer.textContent = 'Ver Producto';

  const btnGroup = document.createElement('div');
  btnGroup.className = 'btn-group';

  const btnComprar = document.createElement('button');
  btnComprar.className = 'btn btn-primary';
  btnComprar.textContent = 'Comprar';
  btnComprar.disabled = true;

  const btnDropdown = document.createElement('button');
  btnDropdown.className = 'btn-dropdown';
  btnDropdown.setAttribute('aria-expanded','false');
  btnDropdown.setAttribute('aria-label','Abrir lista de precios');
  btnDropdown.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';

  let menu = null;
  if(productKey && productos[productKey]){
    menu = buildPriceMenu(productos[productKey]);
    btnGroup.appendChild(menu);
  }

  // toggle menu
  btnDropdown.addEventListener('click', (e) => {
    e.stopPropagation();
    if(!menu) return;
    const opening = !menu.classList.contains('open');
    // close previous
    if(currentMenu && currentMenu !== menu){
      currentMenu.classList.remove('open');
    }
    if(opening){
      menu.classList.add('open');
      currentMenu = menu;
      currentBtnGroup = btnGroup;
    } else {
      menu.classList.remove('open');
      currentMenu = null;
      currentBtnGroup = null;
    }
    pauseAutoPlay();
  });

  // select option
  if(menu){
    menu.addEventListener('click', (ev) => {
      const item = ev.target.closest('.price-menu__item');
      if(!item) return;
      
      // Extraer información del precio seleccionado
      const texto = item.textContent;
      // Modificar la expresión regular para capturar el precio TOTAL
      const m = texto.match(/^(\d+)\. Unidad.*S\/\s*([\d.]+)/);
      if (m) {
        const qty = m[1];
        // Este es el precio TOTAL, no unitario
        const precioTotal = parseFloat(m[2]);
        
        btnComprar.disabled = false;
        btnComprar.textContent = qty ? `Comprar x${qty}` : 'Comprar';
        btnGroup.classList.add('active');
        
        // Guardar información del producto seleccionado
        selectedProduct = productKey;
        selectedPrice = texto;
        // Guardar el precio TOTAL, no unitario
        pricePerUnit = precioTotal;
        
        // Configurar evento de clic para el botón Comprar
        btnComprar.onclick = function() {
          modal.style.display = 'block';
          cantidadInput.value = qty;
          cantidadInput.disabled = true; // Deshabilitar campo cantidad
          
          // Mostrar el precio TOTAL directamente, sin multiplicar
          montoInput.value = `S/ ${precioTotal.toFixed(2)}`;
        };
      }
      
      menu.classList.remove('open');
      currentMenu = null;
      currentBtnGroup = null;
      pauseAutoPlay();
    });
  }

  btnGroup.appendChild(btnComprar);
  btnGroup.appendChild(btnDropdown);

  heroActions.appendChild(btnVer);
  heroActions.appendChild(btnGroup);
}

function setSlide(index){
  const btn = thumbs[index];
  heroBg.style.backgroundImage = `url('${btn.dataset.img}')`;
  thumbs.forEach(t => t.removeAttribute('aria-current'));
  btn.setAttribute('aria-current','true');
  currentIndex = index;
  renderButtons(index);
}

function nextSlide(){
  let newIndex = (currentIndex+1) % thumbs.length;
  setSlide(newIndex);
}

function startAutoPlay(){
  clearInterval(autoPlay);
  autoPlay = setInterval(nextSlide,8000); // cada 8s
}

function pauseAutoPlay(){
  clearInterval(autoPlay);
  clearTimeout(resumeTimer);
  resumeTimer = setTimeout(startAutoPlay,15000); // reanuda tras 15s sin interacción
}

thumbs.forEach((btn,i) => {
  btn.addEventListener('click', () => {
    setSlide(i);
    pauseAutoPlay();
  });
});

// Control de flip cards para desktop y móvil
document.querySelectorAll('.flip-card').forEach(card => {
  // Para desktop (hover)
  card.addEventListener('mouseenter', function() {
    if (window.innerWidth > 768) {
      this.classList.add('flipped');
    }
  });
  
  card.addEventListener('mouseleave', function() {
    if (window.innerWidth > 768) {
      this.classList.remove('flipped');
    }
  });
  
  // Para móvil (touch)
  card.addEventListener('click', function(e) {
    if (window.innerWidth <= 768) {
      this.classList.toggle('flipped');
      e.preventDefault();
    }
  });
});

// Funcionalidad para el FAQ
document.querySelectorAll('.faq-pregunta').forEach(pregunta => {
  pregunta.addEventListener('click', () => {
    const faqItem = pregunta.parentElement;
    const isActive = faqItem.classList.contains('active');
    
    // Cerrar todos los items
    document.querySelectorAll('.faq-item').forEach(item => {
      item.classList.remove('active');
    });
    
    // Abrir el item clickeado si no estaba activo
    if (!isActive) {
      faqItem.classList.add('active');
    }
  });
});

// Cerrar FAQ al hacer click fuera
document.addEventListener('click', (e) => {
  if (!e.target.closest('.faq-item')) {
    document.querySelectorAll('.faq-item').forEach(item => {
      item.classList.remove('active');
    });
  }
});

// Configuración Formspree con prevención de doble registro
const formContacto = document.getElementById('formContacto');

// Verificar si el form ya tiene el event listener
if (formContacto && !formContacto.hasAttribute('data-formspree-bound')) {
  // Marcar que ya tiene el listener
  formContacto.setAttribute('data-formspree-bound', 'true');
  
  let isSubmitting = false;
  
  formContacto.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Prevenir doble envío
    if (isSubmitting) return;
    isSubmitting = true;
    
    const submitBtn = this.querySelector('.btn-enviar');
    const originalText = submitBtn.textContent;
    
    try {
      submitBtn.textContent = 'Enviando...';
      submitBtn.disabled = true;
      
      const response = await fetch(this.action, {
        method: 'POST',
        body: new FormData(this),
        headers: {
          'Accept': 'application/json'
        }
      });
      
      if (response.ok) {
        alert('✅ Mensaje enviado. Te contactaremos pronto.');
        this.reset();
      } else {
        throw new Error('Error en el envío');
      }
    } catch (error) {
      alert('❌ Error al enviar. Por favor, intenta nuevamente.');
    } finally {
      // Restaurar botón y estado
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
      isSubmitting = false;
    }
  });
}

// init
setSlide(0);
startAutoPlay();