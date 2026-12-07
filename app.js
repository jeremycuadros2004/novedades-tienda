// Catálogo con stock real y características técnicas
let productos = []; // se cargan desde la base de datos

// Escapa texto para insertarlo de forma segura en HTML (previene XSS)
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const urlSegura = (u) => (/^https:\/\//i.test(u) ? u : "");
const descuento = (p) => (p.precio_anterior && p.precio_anterior > p.precio ? Math.round((1 - p.precio / p.precio_anterior) * 100) : 0);
const precioHTML = (p) => {
  const d = descuento(p);
  return (d ? `<s class="precio-antes">S/ ${Number(p.precio_anterior).toFixed(0)}</s> ` : "") +
    `S/ ${p.precio.toFixed(2)}` + (d ? ` <span class="badge-off">${d}% OFF</span>` : "");
};
const detalleThumbs = document.getElementById("detalle-thumbs");
const detalleVideo = document.getElementById("detalle-video");

function videoEmbed(url) {
  if (!/^https:\/\//i.test(url || "")) return null;
  const yt = url.match(/^https:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/i);
  if (yt) return { tipo: "yt", src: `https://www.youtube-nocookie.com/embed/${yt[1]}` };
  if (/\.(mp4|webm)(\?.*)?$/i.test(url)) return { tipo: "file", src: url };
  return null;
}

function armarGaleria(prod) {
  const fotos = (prod.imagenes && prod.imagenes.length ? prod.imagenes : [prod.imagen]).map(urlSegura).filter(Boolean);
  const video = videoEmbed(prod.video_url);
  const nuevaThumb = (contenido, etiqueta, clase, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = clase; b.setAttribute("aria-label", etiqueta);
    b.append(contenido); b.onclick = () => mostrar(i); detalleThumbs.append(b);
  };
  const mostrar = (i) => {
    const esVideo = video && i === fotos.length;
    detalleVideo.replaceChildren();
    detalleVideo.classList.toggle("oculto", !esVideo);
    detalleImg.classList.toggle("oculto", !!esVideo);
    if (esVideo) {
      const m = document.createElement(video.tipo === "yt" ? "iframe" : "video");
      m.src = video.src;
      if (video.tipo === "yt") {
        m.title = `Video de ${prod.nombre}`; m.loading = "lazy"; m.allowFullscreen = true;
        m.allow = "encrypted-media; picture-in-picture"; m.referrerPolicy = "strict-origin-when-cross-origin";
      } else { m.controls = true; m.playsInline = true; m.preload = "metadata"; }
      detalleVideo.append(m);
    } else { detalleImg.src = fotos[i] || ""; detalleImg.alt = prod.nombre; }
    [...detalleThumbs.children].forEach((b, k) => b.classList.toggle("activa", k === i));
  };
  detalleThumbs.replaceChildren();
  fotos.forEach((src, i) => {
    const im = document.createElement("img"); im.src = src; im.alt = "";
    nuevaThumb(im, `Ver imagen ${i + 1}`, "thumb", i);
  });
  if (video) nuevaThumb(document.createTextNode("▶"), "Ver video del producto", "thumb thumb-video", fotos.length);
  mostrar(0);
}

// === BANNER DE OFERTAS (productos marcados como "destacado" en el panel) ===
function renderBanner() {
  const slidesEl = document.getElementById("banner-slides");
  const dotsEl = document.getElementById("banner-dots");
  const destacados = productos.filter((p) => p.destacado && p.stock > 0);
  const slides = [`<div class="banner-slide"><div class="banner-txt"><h1>Novedades para tu hogar</h1>
      <p>Lo último, lo mejor, lo tuyo · Envíos a todo el Perú</p><a href="#catalogo" class="btn-primario">Explorar catálogo</a></div></div>`];
  destacados.forEach((p) => {
    const d = descuento(p);
    slides.push(`<div class="banner-slide"><div class="banner-txt"><h2>${esc(p.nombre)}</h2>
      <p>${esc(p.categoria)}${d ? ` · ${d}% de descuento` : ""}</p>
      <div class="banner-oferta"><div class="oferta-precio">S/ ${p.precio.toFixed(2)}<small>Precio oferta</small></div>
      ${d ? `<div class="oferta-normal">P. Normal: S/ ${Number(p.precio_anterior).toFixed(2)}</div>` : ""}</div>
      <p style="margin-top:16px"><button type="button" class="btn-primario" data-ver="${p.id}">Ver detalle</button></p></div>
      <img class="banner-img" src="${esc(urlSegura(p.imagen))}" alt="${esc(p.nombre)}" /></div>`);
  });
  slidesEl.innerHTML = slides.join("");
  dotsEl.replaceChildren();
  const nodos = [...slidesEl.children];
  let actual = 0, timer = null;
  const ir = (i) => {
    actual = (i + nodos.length) % nodos.length;
    nodos.forEach((n, k) => n.classList.toggle("activa", k === actual));
    [...dotsEl.children].forEach((b, k) => b.classList.toggle("activa", k === actual));
  };
  nodos.forEach((_, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.setAttribute("aria-label", `Ir a la diapositiva ${i + 1}`); b.onclick = () => ir(i);
    dotsEl.append(b);
  });
  ir(0);
  dotsEl.hidden = nodos.length < 2;
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const iniciar = () => { if (!reducido && nodos.length > 1 && !timer) timer = setInterval(() => ir(actual + 1), 6000); };
  const parar = () => { clearInterval(timer); timer = null; };
  slidesEl.parentElement.addEventListener("mouseenter", parar);
  slidesEl.parentElement.addEventListener("mouseleave", iniciar);
  slidesEl.parentElement.addEventListener("focusin", parar);
  iniciar();
  slidesEl.addEventListener("click", (e) => {
    const v = e.target.closest("[data-ver]");
    if (v) abrirDetalleProducto(Number(v.dataset.ver));
  });
}

const NUMERO_WHATSAPP = "51999999999"; // Reemplaza con tu número real en Perú
const STORAGE_CLIENTE_KEY = "novedades_cliente_v1";

let carrito = [];
let categoriaActual = "Todos";
let textoBusqueda = "";
let clienteActual = null;
let productoDetalleActual = null;
let cantidadDetalle = 1;

// Referencias DOM - Catálogo y Carrito
const gridProductos = document.getElementById("grid-productos");
const filtrosContainer = document.getElementById("filtros-categorias");
const buscadorInput = document.getElementById("buscador-productos");
const panelCarrito = document.getElementById("panel-carrito");
const overlayCarrito = document.getElementById("overlay-carrito");
const itemsCarritoEl = document.getElementById("items-carrito");
const carritoClienteBox = document.getElementById("carrito-cliente-box");
const subtotalEl = document.getElementById("subtotal-carrito");
const contadorEl = document.getElementById("contador-carrito");

// Referencias DOM - Identificación Cliente
const btnAbrirAuth = document.getElementById("btn-abrir-auth");
const userMenu = document.getElementById("user-menu");
const userNombre = document.getElementById("user-nombre");
const btnCerrarSesion = document.getElementById("btn-cerrar-sesion");
const overlayAuth = document.getElementById("overlay-auth");
const modalAuth = document.getElementById("modal-auth");
const btnCerrarAuth = document.getElementById("btn-cerrar-auth");
const btnInvitado = document.getElementById("btn-invitado");
const formAuth = document.getElementById("form-auth");
const authError = document.getElementById("auth-error");
const authDocTipo = document.getElementById("auth-doc-tipo");
const authDocNumero = document.getElementById("auth-doc-numero");

// Referencias DOM - Detalle de Producto
const overlayDetalle = document.getElementById("overlay-detalle");
const modalDetalle = document.getElementById("modal-detalle");
const btnCerrarDetalle = document.getElementById("btn-cerrar-detalle");
const detalleImg = document.getElementById("detalle-img");
const detalleCat = document.getElementById("detalle-cat");
const detalleStockBadge = document.getElementById("detalle-stock-badge");
const detalleTitulo = document.getElementById("detalle-titulo");
const detallePrecio = document.getElementById("detalle-precio");
const detalleDesc = document.getElementById("detalle-desc");
const detalleCaracteristicas = document.getElementById("detalle-caracteristicas");
const detalleMenos = document.getElementById("detalle-menos");
const detalleMas = document.getElementById("detalle-mas");
const detalleCantidadEl = document.getElementById("detalle-cantidad");
const detalleBtnAgregar = document.getElementById("detalle-btn-agregar");

// === 1. IDENTIFICACIÓN DEL CLIENTE (DNI/RUC + CORREO + NOMBRE) ===
function cargarClienteGuardado() {
  try {
    const guardado = sessionStorage.getItem(STORAGE_CLIENTE_KEY);
    if (guardado) {
      clienteActual = JSON.parse(guardado);
    }
  } catch (e) {
    clienteActual = null;
  }
  actualizarUIUsuario();

  // Si aún no tiene datos guardados, abrir la ventana de bienvenida primero
  if (!clienteActual) {
    abrirModalAuth();
  }
}

function actualizarUIUsuario() {
  if (clienteActual) {
    btnAbrirAuth.classList.add("oculto");
    userMenu.classList.remove("oculto");
    const primerNombre = clienteActual.nombre.trim().split(" ")[0];
    userNombre.textContent = `${primerNombre} · ${clienteActual.docTipo}`;
    carritoClienteBox.innerHTML = `
      <strong>Cliente:</strong> ${esc(clienteActual.nombre)}<br>
      <strong>${esc(clienteActual.docTipo)}:</strong> ${esc(clienteActual.docNumero)} · ${esc(clienteActual.email)}
    `;
  } else {
    btnAbrirAuth.classList.remove("oculto");
    userMenu.classList.add("oculto");
    carritoClienteBox.innerHTML = `
      Comprando como <strong>Invitado</strong> ·
      <a href="#" id="link-identificar-carrito" style="color: var(--cyan);">Ingresar DNI/RUC</a>
    `;
    const link = document.getElementById("link-identificar-carrito");
    if (link) {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        cerrarCarrito();
        abrirModalAuth();
      });
    }
  }
}

function abrirModalAuth() {
  authError.classList.add("oculto");
  if (clienteActual) {
    document.getElementById("auth-nombre").value = clienteActual.nombre;
    authDocTipo.value = clienteActual.docTipo;
    authDocNumero.value = clienteActual.docNumero;
    document.getElementById("auth-email").value = clienteActual.email;
  }
  modalAuth.classList.remove("oculto");
  overlayAuth.classList.remove("oculto");
}

function cerrarModalAuth() {
  modalAuth.classList.add("oculto");
  overlayAuth.classList.add("oculto");
}

// Solo permitir números en DNI/RUC
authDocNumero.addEventListener("input", () => {
  const max = authDocTipo.value === "DNI" ? 8 : 11;
  authDocNumero.value = authDocNumero.value.replace(/\D/g, "").slice(0, max);
});

authDocTipo.addEventListener("change", () => {
  const max = authDocTipo.value === "DNI" ? 8 : 11;
  authDocNumero.maxLength = max;
  authDocNumero.placeholder = authDocTipo.value === "DNI" ? "Ej. 74859612" : "Ej. 20601234567";
  authDocNumero.value = authDocNumero.value.slice(0, max);
});

formAuth.addEventListener("submit", (e) => {
  e.preventDefault();
  authError.classList.add("oculto");

  const nombre = document.getElementById("auth-nombre").value.trim();
  const docTipo = authDocTipo.value;
  const docNumero = authDocNumero.value.trim();
  const email = document.getElementById("auth-email").value.trim();

  if (nombre.length < 3) {
    authError.textContent = "Por favor ingresa tu nombre completo.";
    authError.classList.remove("oculto");
    return;
  }

  if (docTipo === "DNI" && docNumero.length !== 8) {
    authError.textContent = "El DNI debe tener exactamente 8 dígitos.";
    authError.classList.remove("oculto");
    return;
  }

  if (docTipo === "RUC" && !/^(10|20)\d{9}$/.test(docNumero)) {
    authError.textContent = "El RUC debe tener 11 dígitos y empezar con 10 o 20.";
    authError.classList.remove("oculto");
    return;
  }

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 160) {
    authError.textContent = "Ingresa un correo electrónico válido.";
    authError.classList.remove("oculto");
    return;
  }

  clienteActual = { nombre, docTipo, docNumero, email };
  sessionStorage.setItem(STORAGE_CLIENTE_KEY, JSON.stringify(clienteActual));
  actualizarUIUsuario();
  cerrarModalAuth();
});

btnCerrarSesion.addEventListener("click", () => {
  sessionStorage.removeItem(STORAGE_CLIENTE_KEY);
  clienteActual = null;
  formAuth.reset();
  actualizarUIUsuario();
  abrirModalAuth();
});

btnAbrirAuth.addEventListener("click", abrirModalAuth);
btnCerrarAuth.addEventListener("click", cerrarModalAuth);
btnInvitado.addEventListener("click", cerrarModalAuth);
overlayAuth.addEventListener("click", cerrarModalAuth);

// === 2. CATÁLOGO Y VISTA DETALLADA DE PRODUCTO ===
function obtenerStockInfo(stock) {
  if (stock <= 0) {
    return { texto: "Agotado", clase: "stock-agotado" };
  }
  if (stock <= 5) {
    return { texto: `¡Últimas ${stock} unid.!`, clase: "stock-bajo" };
  }
  return { texto: `Stock: ${stock} unid.`, clase: "stock-ok" };
}

function renderProductos() {
  const filtrados = productos.filter((p) => {
    const coincideCat = categoriaActual === "Todos" || p.categoria === categoriaActual;
    const termino = textoBusqueda.toLowerCase();
    const coincideTexto =
      p.nombre.toLowerCase().includes(termino) ||
      p.descripcion.toLowerCase().includes(termino) ||
      p.categoria.toLowerCase().includes(termino);
    return coincideCat && coincideTexto;
  });

  if (filtrados.length === 0) {
    gridProductos.innerHTML = `<p style="color: var(--muted);">No encontramos productos con ese filtro o búsqueda.</p>`;
    return;
  }

  gridProductos.innerHTML = filtrados.map((prod) => {
    const stockInfo = obtenerStockInfo(prod.stock);
    return `
      <article class="card-producto">
        <div class="card-img-wrap" data-ver="${prod.id}">
          <span class="card-stock-pill ${stockInfo.clase}">${stockInfo.texto}</span>
          <img src="${esc(urlSegura(prod.imagen))}" alt="${esc(prod.nombre)}" loading="lazy" />
        </div>
        <div class="card-body">
          <span class="card-cat">${esc(prod.categoria)}</span>
          <h3 class="card-titulo" data-ver="${prod.id}">${esc(prod.nombre)}</h3>
          <p class="card-desc">${esc(prod.descripcion)}</p>
          <div class="card-footer">
            <span class="card-precio">${precioHTML(prod)}</span>
            <div class="card-acciones">
              <button class="btn-ver" type="button" data-ver="${prod.id}">Ver detalle</button>
              <button class="btn-agregar" type="button" data-id="${prod.id}" ${prod.stock <= 0 ? "disabled" : ""}>
                ${prod.stock <= 0 ? "Agotado" : "Agregar"}
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function abrirDetalleProducto(id) {
  const prod = productos.find((p) => p.id === id);
  if (!prod) return;

  productoDetalleActual = prod;
  cantidadDetalle = 1;

  const stockInfo = obtenerStockInfo(prod.stock);
  armarGaleria(prod);
  detalleCat.textContent = prod.categoria;
  detalleStockBadge.textContent = stockInfo.texto;
  detalleStockBadge.className = `stock-badge ${stockInfo.clase}`;
  detalleTitulo.textContent = prod.nombre;
  detallePrecio.innerHTML = precioHTML(prod);
  document.getElementById("detalle-meta").textContent = "Nuevo" + (prod.vendidos > 0 ? ` | ${prod.vendidos} vendidos` : "");
  detalleDesc.textContent = prod.descripcion;
  detalleCantidadEl.textContent = cantidadDetalle;

  detalleCaracteristicas.innerHTML = prod.caracteristicas
    .map((item) => `<li>${esc(item)}</li>`)
    .join("");

  detalleBtnAgregar.disabled = prod.stock <= 0;
  detalleBtnAgregar.textContent = prod.stock <= 0 ? "Producto agotado" : "Agregar al carrito";

  modalDetalle.classList.remove("oculto");
  overlayDetalle.classList.remove("oculto");
}

function cerrarDetalleProducto() {
  detalleVideo.replaceChildren(); // detiene el video al cerrar
  modalDetalle.classList.add("oculto");
  overlayDetalle.classList.add("oculto");
  productoDetalleActual = null;
}

detalleMenos.addEventListener("click", () => {
  if (cantidadDetalle > 1) {
    cantidadDetalle -= 1;
    detalleCantidadEl.textContent = cantidadDetalle;
  }
});

detalleMas.addEventListener("click", () => {
  if (!productoDetalleActual) return;
  if (cantidadDetalle < productoDetalleActual.stock) {
    cantidadDetalle += 1;
    detalleCantidadEl.textContent = cantidadDetalle;
  } else {
    alert(`Solo hay ${productoDetalleActual.stock} unidades disponibles en stock.`);
  }
});

detalleBtnAgregar.addEventListener("click", () => {
  if (!productoDetalleActual) return;
  agregarAlCarrito(productoDetalleActual.id, cantidadDetalle);
  cerrarDetalleProducto();
});

btnCerrarDetalle.addEventListener("click", cerrarDetalleProducto);
overlayDetalle.addEventListener("click", cerrarDetalleProducto);

gridProductos.addEventListener("click", (e) => {
  const verEl = e.target.closest("[data-ver]");
  if (verEl) {
    abrirDetalleProducto(Number(verEl.dataset.ver));
    return;
  }

  if (e.target.classList.contains("btn-agregar")) {
    const id = Number(e.target.dataset.id);
    agregarAlCarrito(id, 1);
  }
});

// === 3. CARRITO CON VALIDACIÓN DE STOCK ===
function agregarAlCarrito(id, cantidad = 1) {
  const prod = productos.find((p) => p.id === id);
  if (!prod || prod.stock <= 0) return;

  const existente = carrito.find((item) => item.id === id);
  const cantidadActualEnCarrito = existente ? existente.cantidad : 0;

  if (cantidadActualEnCarrito + cantidad > prod.stock) {
    alert(`Stock máximo alcanzado: solo tenemos ${prod.stock} unidades de "${esc(prod.nombre)}".`);
    return;
  }

  if (existente) {
    existente.cantidad += cantidad;
  } else {
    carrito.push({ ...prod, cantidad });
  }

  actualizarCarrito();
  abrirCarrito();
}

function cambiarCantidad(id, delta) {
  const item = carrito.find((i) => i.id === id);
  const prod = productos.find((p) => p.id === id);
  if (!item || !prod) return;

  if (delta > 0 && item.cantidad + delta > prod.stock) {
    alert(`Solo quedan ${prod.stock} unidades disponibles.`);
    return;
  }

  item.cantidad += delta;
  if (item.cantidad <= 0) {
    carrito = carrito.filter((i) => i.id !== id);
  }
  actualizarCarrito();
}

function actualizarCarrito() {
  const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const subtotal = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  contadorEl.textContent = totalUnidades;
  subtotalEl.textContent = `S/ ${subtotal.toFixed(2)}`;

  if (carrito.length === 0) {
    itemsCarritoEl.innerHTML = `<p style="color: var(--muted); font-size: 0.9rem;">Tu carrito está vacío.</p>`;
    return;
  }

  itemsCarritoEl.innerHTML = carrito.map((item) => `
    <div class="item-carrito">
      <div class="item-info">
        <h4>${esc(item.nombre)}</h4>
        <p>S/ ${(item.precio * item.cantidad).toFixed(2)} · (Stock: ${item.stock})</p>
      </div>
      <div class="item-controles">
        <button class="btn-cant" type="button" data-id="${item.id}" data-delta="-1">-</button>
        <span>${item.cantidad}</span>
        <button class="btn-cant" type="button" data-id="${item.id}" data-delta="1">+</button>
      </div>
    </div>
  `).join("");
}

itemsCarritoEl.addEventListener("click", (e) => {
  if (!e.target.classList.contains("btn-cant")) return;
  const id = Number(e.target.dataset.id);
  const delta = Number(e.target.dataset.delta);
  cambiarCantidad(id, delta);
});

function abrirCarrito() {
  panelCarrito.classList.remove("oculto");
  overlayCarrito.classList.remove("oculto");
}

function cerrarCarrito() {
  panelCarrito.classList.add("oculto");
  overlayCarrito.classList.add("oculto");
}

filtrosContainer.addEventListener("click", (e) => {
  if (!e.target.classList.contains("filtro-btn")) return;

  document.querySelectorAll(".filtro-btn").forEach((btn) => btn.classList.remove("activo"));
  e.target.classList.add("activo");
  categoriaActual = e.target.dataset.categoria;
  renderProductos();
});

buscadorInput.addEventListener("input", (e) => {
  textoBusqueda = e.target.value.trim();
  renderProductos();
});

document.getElementById("btn-abrir-carrito").addEventListener("click", abrirCarrito);
document.getElementById("btn-cerrar-carrito").addEventListener("click", cerrarCarrito);
overlayCarrito.addEventListener("click", cerrarCarrito);

document.getElementById("btn-enviar-whatsapp").addEventListener("click", async (ev) => {
  if (carrito.length === 0) {
    alert("Agrega al menos un producto antes de enviar tu pedido.");
    return;
  }

  const btn = ev.currentTarget;
  const ventana = window.open("", "_blank");
  btn.disabled = true;
  let pedidoId;
  try {
    pedidoId = await API.crearPedido(clienteActual, carrito);
  } catch (err) {
    if (ventana) ventana.close();
    btn.disabled = false;
    alert("No se pudo registrar el pedido: " + (err.message || "intenta de nuevo") + ". Actualizamos el stock.");
    productos = await API.listarProductos(); carrito = []; renderProductos(); actualizarCarrito();
    return;
  }
  btn.disabled = false;

  const datosCliente = clienteActual
    ? `*Cliente:* ${esc(clienteActual.nombre)}\n*${esc(clienteActual.docTipo)}:* ${esc(clienteActual.docNumero)}\n*Correo:* ${clienteActual.email}`
    : `*Cliente:* Invitado`;

  let mensaje = `Hola *novedades*, quisiera confirmar mi pedido *#${pedidoId}*:\n\n${datosCliente}\n\n*Detalle del pedido:*\n`;
  let subtotal = 0;

  carrito.forEach((item) => {
    const totalItem = item.precio * item.cantidad;
    subtotal += totalItem;
    mensaje += `• ${esc(item.nombre)} (x${item.cantidad}) - S/ ${totalItem.toFixed(2)}\n`;
  });

  mensaje += `\n*Subtotal: S/ ${subtotal.toFixed(2)}*\nEnvío: A coordinar (Lima / Provincia)`;

  const url = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
  if (ventana) ventana.location.href = url;
  carrito = [];
  productos = await API.listarProductos();
  renderProductos(); actualizarCarrito(); cerrarCarrito();
});

// Inicializar tienda
(async () => {
  try {
    productos = await API.listarProductos();
  } catch (e) {
    gridProductos.innerHTML = '<p style="color: var(--muted);">No pudimos cargar el catálogo. Intenta de nuevo en unos minutos.</p>';
  }
  cargarClienteGuardado();
  renderBanner();
  renderProductos();
  actualizarCarrito();
})();
