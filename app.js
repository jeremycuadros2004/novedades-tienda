// Catálogo con stock real y características técnicas
const productos = [
  {
    id: 1,
    nombre: "Pistola de Espuma para Lavado",
    categoria: "Autos",
    precio: 59.00,
    stock: 12,
    descripcion: "Genera espuma densa estilo car-wash para limpieza de autos, motos y bicicletas sin rayar la pintura.",
    caracteristicas: [
      "Depósito graduado de 900 ml de alta resistencia",
      "Boquilla regulable de abanico a chorro directo",
      "Dial de 5 niveles de concentración de espuma",
      "Conector rápido universal compatible con mangueras domésticas",
      "Garantía de 30 días por defectos de fábrica"
    ],
    imagen: "https://placehold.co/600x450/24203d/f8fafc?text=Pistola+de+Espuma"
  },
  {
    id: 2,
    nombre: "Manguera Expandible de Alta Presión",
    categoria: "Hogar",
    precio: 65.00,
    stock: 5,
    descripcion: "Se expande hasta 3 veces su tamaño al abrir el caño y vuelve a su forma compacta al cerrarlo.",
    caracteristicas: [
      "Alcance extendido de hasta 15 metros (50 pies)",
      "Núcleo interno de látex de doble capa anti-fugas",
      "Pistola multifunción con 7 modos de riego",
      "No se dobla, no se enreda y pesa menos de 1 kg",
      "Incluye adaptadores universales para grifo"
    ],
    imagen: "https://placehold.co/600x450/24203d/f8fafc?text=Manguera+Expandible"
  },
  {
    id: 3,
    nombre: "Exprimidor Manual de Alto Rendimiento",
    categoria: "Hogar",
    precio: 29.00,
    stock: 18,
    descripcion: "Extrae hasta la última gota de naranjas, limones o granadas con mínimo esfuerzo.",
    caracteristicas: [
      "Cuerpo reforzado de aleación metálica anticorrosión",
      "Sistema de palanca ergonómica antideslizante",
      "Filtro interno desmontable fácil de lavar",
      "Base estable que no maltrata el mesón de cocina"
    ],
    imagen: "https://placehold.co/600x450/24203d/f8fafc?text=Exprimidor+Manual"
  },
  {
    id: 4,
    nombre: "Kart / Vehículo Infantil de Paseo",
    categoria: "Infantil",
    precio: 240.00,
    stock: 2,
    descripcion: "Vehículo recreativo a pedales con estructura metálica estable para parques y exteriores.",
    caracteristicas: [
      "Chasis de acero reforzado con pintura electrostática",
      "Asiento ergonómico ajustable en 2 posiciones",
      "Freno de mano trasero y ruedas de alta tracción",
      "Recomendado para niños de 3 a 8 años (soporta hasta 35 kg)"
    ],
    imagen: "https://placehold.co/600x450/24203d/f8fafc?text=Kart+Infantil"
  }
];

const NUMERO_WHATSAPP = "51999999999"; // Reemplaza con tu número real en Perú
const STORAGE_CLIENTE_KEY = "novedades_cliente_v2";
const COOLDOWN_ENVIO_MS = 10000; // 10 segundos entre envíos para evitar spam accidental

let carrito = [];
let categoriaActual = "Todos";
let textoBusqueda = "";
let clienteActual = null;
let productoDetalleActual = null;
let cantidadDetalle = 1;
let ultimoEnvioTimestamp = 0;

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
const envioZonaSelect = document.getElementById("envio-zona");
const envioDetalleInput = document.getElementById("envio-detalle");
const checkAceptaCondiciones = document.getElementById("check-acepta-condiciones");
const carritoError = document.getElementById("carrito-error");

// Referencias DOM - Identificación Cliente
const btnAbrirAuth = document.getElementById("btn-abrir-auth");
const userMenu = document.getElementById("user-menu");
const userNombre = document.getElementById("user-nombre");
const btnEditarDatos = document.getElementById("btn-editar-datos");
const btnCerrarSesion = document.getElementById("btn-cerrar-sesion");
const overlayAuth = document.getElementById("overlay-auth");
const modalAuth = document.getElementById("modal-auth");
const btnCerrarAuth = document.getElementById("btn-cerrar-auth");
const btnInvitado = document.getElementById("btn-invitado");
const formAuth = document.getElementById("form-auth");
const authError = document.getElementById("auth-error");
const authDocTipo = document.getElementById("auth-doc-tipo");
const authDocNumero = document.getElementById("auth-doc-numero");
const authCelular = document.getElementById("auth-celular");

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

// === 1. IDENTIFICACIÓN DEL CLIENTE (NOMBRE, DNI/RUC, CELULAR, CORREO) ===
function cargarClienteGuardado() {
  try {
    const guardado = localStorage.getItem(STORAGE_CLIENTE_KEY);
    if (guardado) {
      clienteActual = JSON.parse(guardado);
    }
  } catch (e) {
    clienteActual = null;
  }
  actualizarUIUsuario();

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
      <strong>Cliente:</strong> ${clienteActual.nombre}<br>
      <strong>${clienteActual.docTipo}:</strong> ${clienteActual.docNumero} · <strong>Cel:</strong> ${clienteActual.celular}<br>
      <strong>Correo:</strong> ${clienteActual.email}
    `;
  } else {
    btnAbrirAuth.classList.remove("oculto");
    userMenu.classList.add("oculto");
    carritoClienteBox.innerHTML = `
      Comprando como <strong>Invitado</strong> ·
      <a href="#" id="link-identificar-carrito" style="color: var(--cyan);">Registrar DNI/RUC</a>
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
    authDocNumero.maxLength = clienteActual.docTipo === "DNI" ? 8 : 11;
    authDocNumero.value = clienteActual.docNumero;
    authCelular.value = clienteActual.celular || "";
    document.getElementById("auth-email").value = clienteActual.email;
  }
  modalAuth.classList.remove("oculto");
  overlayAuth.classList.remove("oculto");
}

function cerrarModalAuth() {
  modalAuth.classList.add("oculto");
  overlayAuth.classList.add("oculto");
}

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

authCelular.addEventListener("input", () => {
  authCelular.value = authCelular.value.replace(/\D/g, "").slice(0, 9);
});

formAuth.addEventListener("submit", (e) => {
  e.preventDefault();
  authError.classList.add("oculto");

  const nombre = document.getElementById("auth-nombre").value.trim();
  const docTipo = authDocTipo.value;
  const docNumero = authDocNumero.value.trim();
  const celular = authCelular.value.trim();
  const email = document.getElementById("auth-email").value.trim();

  if (nombre.length < 3) {
    authError.textContent = "Ingresa tu nombre completo o razón social.";
    authError.classList.remove("oculto");
    return;
  }

  if (docTipo === "DNI" && docNumero.length !== 8) {
    authError.textContent = "El DNI debe tener exactamente 8 dígitos.";
    authError.classList.remove("oculto");
    return;
  }

  if (docTipo === "RUC" && docNumero.length !== 11) {
    authError.textContent = "El RUC debe tener exactamente 11 dígitos.";
    authError.classList.remove("oculto");
    return;
  }

  if (celular.length !== 9) {
    authError.textContent = "El celular debe tener 9 dígitos (formato Perú).";
    authError.classList.remove("oculto");
    return;
  }

  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!emailValido) {
    authError.textContent = "Ingresa un correo electrónico válido.";
    authError.classList.remove("oculto");
    return;
  }

  clienteActual = { nombre, docTipo, docNumero, celular, email };
  localStorage.setItem(STORAGE_CLIENTE_KEY, JSON.stringify(clienteActual));
  actualizarUIUsuario();
  cerrarModalAuth();
});

btnEditarDatos.addEventListener("click", abrirModalAuth);

btnCerrarSesion.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_CLIENTE_KEY);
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
      p.categoria.toLowerCase().includes(termino) ||
      p.caracteristicas.some((c) => c.toLowerCase().includes(termino));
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
          <img src="${prod.imagen}" alt="${prod.nombre}" loading="lazy" />
        </div>
        <div class="card-body">
          <span class="card-cat">${prod.categoria}</span>
          <h3 class="card-titulo" data-ver="${prod.id}">${prod.nombre}</h3>
          <p class="card-desc">${prod.descripcion}</p>
          <div class="card-footer">
            <span class="card-precio">S/ ${prod.precio.toFixed(2)}</span>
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
  detalleImg.src = prod.imagen;
  detalleImg.alt = prod.nombre;
  detalleCat.textContent = prod.categoria;
  detalleStockBadge.textContent = stockInfo.texto;
  detalleStockBadge.className = `stock-badge ${stockInfo.clase}`;
  detalleTitulo.textContent = prod.nombre;
  detallePrecio.textContent = `S/ ${prod.precio.toFixed(2)}`;
  detalleDesc.textContent = prod.descripcion;
  detalleCantidadEl.textContent = cantidadDetalle;

  detalleCaracteristicas.innerHTML = prod.caracteristicas
    .map((item) => `<li>${item}</li>`)
    .join("");

  detalleBtnAgregar.disabled = prod.stock <= 0;
  detalleBtnAgregar.textContent = prod.stock <= 0 ? "Producto agotado" : "Agregar al carrito";

  modalDetalle.classList.remove("oculto");
  overlayDetalle.classList.remove("oculto");
}

function cerrarDetalleProducto() {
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

// === 3. CARRITO, ENVÍO Y CONFIRMACIÓN SEGURA ===
function mostrarErrorCarrito(msg) {
  carritoError.textContent = msg;
  carritoError.classList.remove("oculto");
}

function limpiarErrorCarrito() {
  carritoError.classList.add("oculto");
}

function agregarAlCarrito(id, cantidad = 1) {
  const prod = productos.find((p) => p.id === id);
  if (!prod || prod.stock <= 0) return;

  limpiarErrorCarrito();
  const existente = carrito.find((item) => item.id === id);
  const cantidadActualEnCarrito = existente ? existente.cantidad : 0;

  if (cantidadActualEnCarrito + cantidad > prod.stock) {
    alert(`Stock máximo alcanzado: solo tenemos ${prod.stock} unidades de "${prod.nombre}".`);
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

  limpiarErrorCarrito();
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
        <h4>${item.nombre}</h4>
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

document.getElementById("btn-enviar-whatsapp").addEventListener("click", () => {
  limpiarErrorCarrito();

  const ahora = Date.now();
  if (ahora - ultimoEnvioTimestamp < COOLDOWN_ENVIO_MS) {
    const faltan = Math.ceil((COOLDOWN_ENVIO_MS - (ahora - ultimoEnvioTimestamp)) / 1000);
    mostrarErrorCarrito(`Espera ${faltan}s antes de enviar otro pedido.`);
    return;
  }

  if (carrito.length === 0) {
    mostrarErrorCarrito("Agrega al menos un producto antes de confirmar tu pedido.");
    return;
  }

  // Revalidar stock actual en cada ítem antes de enviar
  for (const item of carrito) {
    const prodReal = productos.find((p) => p.id === item.id);
    if (!prodReal || item.cantidad > prodReal.stock) {
      mostrarErrorCarrito(`Revisa la cantidad de "${item.nombre}" según su stock disponible.`);
      return;
    }
  }

  const zonaEnvio = envioZonaSelect.value;
  const detalleEnvio = envioDetalleInput.value.trim();
  if (detalleEnvio.length < 4) {
    mostrarErrorCarrito("Indica tu distrito, dirección o agencia de envío.");
    envioDetalleInput.focus();
    return;
  }

  if (!checkAceptaCondiciones.checked) {
    mostrarErrorCarrito("Debes confirmar tus datos y aceptar las condiciones de compra.");
    return;
  }

  ultimoEnvioTimestamp = ahora;

  const datosCliente = clienteActual
    ? `*Cliente:* ${clienteActual.nombre}\n*${clienteActual.docTipo}:* ${clienteActual.docNumero}\n*Celular:* ${clienteActual.celular}\n*Correo:* ${clienteActual.email}`
    : `*Cliente:* Invitado`;

  let mensaje = `Hola *novedades*, quisiera confirmar el siguiente pedido:\n\n${datosCliente}\n*Entrega:* ${zonaEnvio} — ${detalleEnvio}\n\n*Detalle del pedido:*\n`;
  let subtotal = 0;

  carrito.forEach((item) => {
    const totalItem = item.precio * item.cantidad;
    subtotal += totalItem;
    mensaje += `• ${item.nombre} (x${item.cantidad}) - S/ ${totalItem.toFixed(2)}\n`;
  });

  mensaje += `\n*Subtotal: S/ ${subtotal.toFixed(2)}*\n*Comprobante:* ${clienteActual?.docTipo === "RUC" ? "Factura" : "Boleta / Nota"}`;

  const url = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
  window.open(url, "_blank");
});

// Inicializar tienda
cargarClienteGuardado();
renderProductos();
actualizarCarrito();
