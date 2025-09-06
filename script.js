// ===== VARIABLE GLOBAL ÚNICA PARA PRODUCTOS =====
const productos = {
    producto1: {
        precios: ["1. Unidad (S/ 35.00)", "2. Unidades (S/ 65.00)", "3. Unidades (S/ 100.00)", "5. Unidades (S/ 165.00)"],
        video: "./videos/producto 1.mp4"
    },
    producto2: {
        precios: ["1. Unidad (S/ 35.00)", "2. Unidades (S/ 65.00)", "3. Unidades (S/ 100.00)", "5. Unidades (S/ 165.00)"],
        video: "./videos/producto 2.mp4"
    },
    producto3: {
        precios: ["1. Unidad (S/ 55.00)", "2. Unidades (S/ 105.00)", "3. Unidades (S/ 155.00)", "5. Unidades (S/ 265.00)"],
        video: "./videos/producto 3.mp4"
    },
    producto4: {
        precios: ["1. Unidad (S/ 65.00)", "2. Unidades (S/ 125.00)", "3. Unidades (S/ 185.00)", "5. Unidades (S/ 315.00)"],
        video: "./videos/producto 4.mp4"
    }
};

// ===== ESPERAR A QUE EL DOM ESTÉ COMPLETAMENTE CARGADO =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM cargado - Inicializando todos los componentes...');
    
    // Inicializar todos los módulos
    initScrollSuave();
    initMenuHamburguesa();
    initCarrusel();
    initModales();
    initFlipCards();
    initFAQ();
    initFormspree();
    initProductosModal();
    
    console.log('Todos los componentes inicializados correctamente');
});

// ===== 1. SCROLL SUAVE =====
function initScrollSuave() {
    const nav = document.getElementById('nav');
    const hamburger = document.getElementById('hamburger');
    
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const headerHeight = document.querySelector('header').offsetHeight;
                const targetPosition = target.offsetTop - headerHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                // Cerrar menú hamburguesa si está abierto
                if (nav && nav.classList.contains('active')) {
                    nav.classList.remove('active');
                    if (hamburger) hamburger.classList.remove('active');
                }
            }
        });
    });
}

// ===== 2. MENÚ HAMBURGUESA =====
function initMenuHamburguesa() {
    const hamburger = document.getElementById('hamburger');
    const nav = document.getElementById('nav');
    
    if (!hamburger || !nav) {
        console.log('Elementos de menú hamburguesa no encontrados');
        return;
    }
    
    hamburger.addEventListener('click', () => {
        nav.classList.toggle('active');
        hamburger.classList.toggle('active');
    });
    
    document.querySelectorAll('nav a').forEach(link => {
        link.addEventListener('click', () => {
            nav.classList.remove('active');
            hamburger.classList.remove('active');
        });
    });
}

// ===== 3. CARRUSEL PRINCIPAL =====
function initCarrusel() {
    const heroBg = document.getElementById('heroBg');
    const thumbs = document.querySelectorAll('.thumb');
    const heroActions = document.getElementById('heroActions');
    
    if (!heroBg || thumbs.length === 0 || !heroActions) {
        console.error('Elementos del carrusel no encontrados');
        return;
    }
    
    let currentIndex = 0;
    let autoPlay;
    let resumeTimer;
    let currentMenu = null;
    let currentBtnGroup = null;

    // Función para construir menú de precios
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

    // Renderizar botones para cada slide
    function renderButtons(index){
        heroActions.innerHTML = '';
        if(index === 0){ return; } // No botones en el primer wallpaper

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
        btnDropdown.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';

        let menu = null;
        if(productKey && productos[productKey]){
            menu = buildPriceMenu(productos[productKey].precios);
            btnGroup.appendChild(menu);
        }

        // Toggle menu
        btnDropdown.addEventListener('click', (e) => {
            e.stopPropagation();
            if(!menu) return;
            const opening = !menu.classList.contains('open');
            // Cerrar menú anterior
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

        // Seleccionar opción
        if(menu){
            menu.addEventListener('click', (ev) => {
                const item = ev.target.closest('.price-menu__item');
                if(!item) return;
                
                const texto = item.textContent;
                const m = texto.match(/^(\d+)\. Unidad.*S\/\s*([\d.]+)/);
                if (m) {
                    const qty = m[1];
                    const precioTotal = parseFloat(m[2]);
                    
                    btnComprar.disabled = false;
                    btnComprar.textContent = qty ? `Comprar x${qty}` : 'Comprar';
                    btnGroup.classList.add('active');
                    
                    btnComprar.onclick = function() {
                        const modal = document.getElementById('pedidoModal');
                        const cantidadInput = document.getElementById('cantidad');
                        const montoInput = document.getElementById('monto');
                        
                        if (modal && cantidadInput && montoInput) {
                            modal.style.display = 'block';
                            cantidadInput.value = qty;
                            cantidadInput.disabled = true;
                            montoInput.value = `S/ ${precioTotal.toFixed(2)}`;
                        }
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

    // Cambiar slide
    function setSlide(index){
        const btn = thumbs[index];
        heroBg.style.backgroundImage = `url('${btn.dataset.img}')`;
        thumbs.forEach(t => t.removeAttribute('aria-current'));
        btn.setAttribute('aria-current','true');
        currentIndex = index;
        renderButtons(index);
    }

    // Siguiente slide
    function nextSlide(){
        let newIndex = (currentIndex + 1) % thumbs.length;
        setSlide(newIndex);
    }

    // Iniciar autoplay
    function startAutoPlay(){
        clearInterval(autoPlay);
        autoPlay = setInterval(nextSlide, 8000);
    }

    // Pausar autoplay
    function pauseAutoPlay(){
        clearInterval(autoPlay);
        clearTimeout(resumeTimer);
        resumeTimer = setTimeout(startAutoPlay, 15000);
    }

    // Event listeners para thumbs
    thumbs.forEach((btn, i) => {
        btn.addEventListener('click', () => {
            setSlide(i);
            pauseAutoPlay();
        });
    });

    // Cerrar menús al hacer clic fuera
    document.addEventListener('click', (e) => {
        if(currentMenu && currentBtnGroup && !currentBtnGroup.contains(e.target)){
            currentMenu.classList.remove('open');
            currentMenu = null;
            currentBtnGroup = null;
        }
    });

    // Cerrar menús al tocar fuera (móvil)
    document.addEventListener('touchstart', function(e) {
        if (!e.target.closest('.btn-group')) {
            document.querySelectorAll('.price-menu.open').forEach(menu => {
                menu.classList.remove('open');
            });
        }
    });

    // INICIAR CARRUSEL
    setSlide(0);
    startAutoPlay();
}

// ===== 4. MODALES =====
function initModales() {
    const modal = document.getElementById('pedidoModal');
    const closeBtn = document.querySelector('.close');
    const recojoSelect = document.getElementById('recojo');
    const courierOptions = document.getElementById('courierOptions');
    const enviarBtn = document.getElementById('enviarWhatsApp');
    
    if (!modal || !closeBtn) {
        console.log('Modal de pedido no encontrado');
        return;
    }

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

    // Mostrar/ocultar opciones de courier
    if (recojoSelect && courierOptions) {
        recojoSelect.addEventListener('change', function() {
            courierOptions.classList.toggle('hidden', this.value !== 'Courier');
        });
    }

    // Enviar por WhatsApp - CORREGIDO
    if (enviarBtn) {
        enviarBtn.addEventListener('click', function() {
            const nombre = document.getElementById('nombre');
            const celular = document.getElementById('celular');
            const cantidad = document.getElementById('cantidad');
            const monto = document.getElementById('monto');
            const recojo = document.getElementById('recojo');
            const agencia = document.getElementById('agencia');
            const departamento = document.getElementById('departamento');
            
            // Validar que los elementos existen
            if (!nombre || !celular || !cantidad || !monto || !recojo) {
                alert('Error: Campos no encontrados');
                return;
            }
            
            // Validaciones
            if (!nombre.value || !celular.value || !recojo.value) {
                alert('Por favor complete todos los campos obligatorios');
                return;
            }
            
            if (recojo.value === 'Courier' && (!agencia.value || !departamento.value)) {
                alert('Para envío por courier debe seleccionar agencia y departamento');
                return;
            }
            
            let mensaje = `*Pedido Producto:* ${cantidad.value} unidades (${monto.value}).%0A`;
            mensaje += `*Recojo:* ${recojo.value}`;
            
            if (recojo.value === 'Courier') {
                mensaje += ` - ${agencia.value}, ${departamento.value}`;
            }
            
            mensaje += `.%0A*Cliente:* ${nombre.value}.%0A`;
            mensaje += `*Celular:* ${celular.value}.%0A`;
            mensaje += `¿Dónde Yapeo?`;
            
            window.open(`https://wa.me/51926256200?text=${mensaje}`, '_blank');
            modal.style.display = 'none';
            setTimeout(() => {
                location.reload();
            }, 500);
        });
    }
}

// ===== 5. FLIP CARDS =====
function initFlipCards() {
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
}

// ===== 6. FAQ =====
function initFAQ() {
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
}

// ===== 7. FORMSPREE (CORREO) - CORREGIDO =====
function initFormspree() {
    const formContacto = document.getElementById('formContacto');
    
    if (!formContacto) {
        console.log('Formulario de contacto no encontrado');
        return;
    }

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
            
            // Usar Formspree
            const response = await fetch('https://formspree.io/f/xdklenjk', {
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
                const errorData = await response.json();
                throw new Error(errorData.error || 'Error en el envío');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('❌ Error al enviar. Por favor, intenta nuevamente.');
        } finally {
            // Restaurar botón y estado
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            isSubmitting = false;
        }
    });
}

// ===== 8. MODAL DE PRODUCTOS =====
function initProductosModal() {
    const productosModal = document.getElementById('productosModal');
    const closeProductosBtn = document.querySelector('.close[data-modal="productosModal"]');
    
    if (!productosModal || !closeProductosBtn) {
        console.log('Modal de productos no encontrado');
        return;
    }

    // Abrir modal
    document.querySelector('a[href="#productos"]').addEventListener('click', function(e) {
        e.preventDefault();
        productosModal.style.display = 'block';
        generarCardsProductos();
    });

    // Cerrar modal
    closeProductosBtn.addEventListener('click', function() {
        productosModal.style.display = 'none';
    });

    // Cerrar al hacer clic fuera
    productosModal.addEventListener('click', function(e) {
        if (e.target === this) this.style.display = 'none';
    });
}

// ===== FUNCIONES PARA MODAL DE PRODUCTOS =====
function generarCardsProductos() {
    const productosGrid = document.querySelector('.productos-grid');
    if (!productosGrid) return;

    productosGrid.innerHTML = '';

    Object.keys(productos).forEach((productKey, index) => {
        const card = document.createElement('div');
        card.className = 'producto-card';
        card.dataset.product = productKey;
        
        card.innerHTML = `
            <h3>Producto ${index + 1}</h3>
            <video autoplay loop muted playsinline>
                <source src="${productos[productKey].video}" type="video/mp4">
            </video>
            <div class="producto-actions">
                <button class="btn-ver">Ver Producto</button>
                <div class="btn-group">
                    <button class="btn btn-primary">Comprar</button>
                    <button class="btn-dropdown">▼</button>
                    <div class="price-menu"></div>
                </div>
            </div>
        `;
        
        productosGrid.appendChild(card);
    });

    setupProductosPrecios();
}

function setupProductosPrecios() {
    document.querySelectorAll('.producto-card').forEach(card => {
        const productKey = card.dataset.product;
        const priceMenu = card.querySelector('.price-menu');
        const btnComprar = card.querySelector('.btn-primary');
        const btnDropdown = card.querySelector('.btn-dropdown');
        
        if (productos[productKey]) {
            priceMenu.innerHTML = '';
            productos[productKey].precios.forEach(texto => {
                const item = document.createElement('button');
                item.type = 'button';
                item.className = 'price-menu__item';
                item.textContent = texto;
                priceMenu.appendChild(item);
                
                item.addEventListener('click', (ev) => {
                    priceMenu.classList.remove('open');
                    ev.stopPropagation();
                    
                    const match = texto.match(/^(\d+)\. Unidad.*S\/\s*([\d.]+)/);
                    if (match) {
                        const qty = match[1];
                        const precioTotal = parseFloat(match[2]);
                        
                        btnComprar.textContent = `Comprar x${qty}`;
                        btnComprar.disabled = false;
                        card.querySelector('.btn-group').classList.add('active');
                        
                        btnComprar.onclick = function() {
                            document.getElementById('productosModal').style.display = 'none';
                            document.getElementById('pedidoModal').style.display = 'block';
                            document.getElementById('cantidad').value = qty;
                            document.getElementById('cantidad').disabled = true;
                            document.getElementById('monto').value = `S/ ${precioTotal.toFixed(2)}`;
                        };
                    }
                });
            });
        }
        
        btnDropdown.addEventListener('click', (e) => {
            e.stopPropagation();
            priceMenu.classList.toggle('open');
        });
    });
}