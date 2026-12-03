// Productos temporales de referencia (luego los cambiamos por los tuyos y sus fotos)
const productos = [
  {
    id: 1,
    nombre: "Pistola de Espuma para Lavado",
    categoria: "Autos",
    precio: 59.00,
    descripcion: "Genera espuma densa para limpieza de autos y motos con conexión práctica.",
    imagen: "https://placehold.co/600x450/e2e8f0/1e293b?text=Producto+Autos+1"
  },
  {
    id: 2,
    nombre: "Manguera Expandible de Alta Presión",
    categoria: "Hogar",
    precio: 65.00,
    descripcion: "Ligera, no se enreda y se expande al abrir el agua para patio o jardín.",
    imagen: "https://placehold.co/600x450/e2e8f0/1e293b?text=Producto+Hogar+1"
  },
  {
    id: 3,
    nombre: "Exprimidor Manual de Alto Rendimiento",
    categoria: "Hogar",
    precio: 29.00,
    descripcion: "Extrae el jugo rápido y sin esfuerzo, ideal para cocina diaria.",
    imagen: "https://placehold.co/600x450/e2e8f0/1e293b?text=Producto+Hogar+2"
  },
  {
    id: 4,
    nombre: "Kart / Vehículo Infantil de Paseo",
    categoria: "Infantil",
    precio: 240.00,
    descripcion: "Diseño estable y resistente para uso recreativo al aire libre.",
    imagen: "https://placehold.co/600x450/e2e8f0/1e293b?text=Producto+Infantil+1"
  }
];

const NUMERO_WHATSAPP = "51999999999"; // Reemplaza con tu número (51 + número en Perú)
let carrito = [];
let categoriaActual = "Todos";

const gridProductos = document.getElementById("grid-productos");
const filtrosContainer = document.getElementById("filtros-categorias");
const panelCarrito = document.getElementById("panel-carrito");
const overlayCarrito = document.getElementById("overlay-carrito");
const itemsCarritoEl = document.getElementById("items-carrito");
const subtotalEl = document.getElementById("subtotal-carrito");
const contadorEl = document.getElementById("contador-carrito");

function renderProductos() {
  const filtrados = categoriaActual === "Todos"
    ? productos
    : productos.filter(p => p.categoria === categoriaActual);

  gridProductos.innerHTML = filtrados.map(prod => `
    <article class="card-producto">
      <div class="card-img-wrap">
        <img src="${prod.imagen}" alt="${prod.nombre}" loading="lazy" />
      </div>
      <div class="card-body">
        <span class="card-cat">${prod.categoria}</span>
        <h3 class="card-titulo">${prod.nombre}</h3>
        <p class="card-desc">${prod.descripcion}</p>
        <div class="card-footer">
          <span class="card-precio">S/ ${prod.precio.toFixed(2)}</span>
          <button class="btn-agregar" onclick="agregarAlCarrito(${prod.id})">Agregar</button>
        </div>
      </div>
    </article>
  `).join("");
}

function agregarAlCarrito(id) {
  const prod = productos.find(p => p.id === id);
  if (!prod) return;

  const existente = carrito.find(item => item.id === id);
  if (existente) {
    existente.cantidad += 1;
  } else {
    carrito.push({ ...prod, cantidad: 1 });
  }
  actualizarCarrito();
  abrirCarrito();
}

function cambiarCantidad(id, delta) {
  const item = carrito.find(i => i.id === id);
  if (!item) return;

  item.cantidad += delta;
  if (item.cantidad <= 0) {
    carrito = carrito.filter(i => i.id !== id);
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

  itemsCarritoEl.innerHTML = carrito.map(item => `
    <div class="item-carrito">
      <div class="item-info">
        <h4>${item.nombre}</h4>
        <p>S/ ${(item.precio * item.cantidad).toFixed(2)}</p>
      </div>
      <div class="item-controles">
        <button class="btn-cant" onclick="cambiarCantidad(${item.id}, -1)">-</button>
        <span>${item.cantidad}</span>
        <button class="btn-cant" onclick="cambiarCantidad(${item.id}, 1)">+</button>
      </div>
    </div>
  `).join("");
}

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

  document.querySelectorAll(".filtro-btn").forEach(btn => btn.classList.remove("activo"));
  e.target.classList.add("activo");
  categoriaActual = e.target.dataset.categoria;
  renderProductos();
});

document.getElementById("btn-abrir-carrito").addEventListener("click", abrirCarrito);
document.getElementById("btn-cerrar-carrito").addEventListener("click", cerrarCarrito);
overlayCarrito.addEventListener("click", cerrarCarrito);

document.getElementById("btn-enviar-whatsapp").addEventListener("click", () => {
  if (carrito.length === 0) {
    alert("Agrega al menos un producto antes de enviar tu pedido.");
    return;
  }

  let mensaje = "Hola, quisiera realizar el siguiente pedido:\n\n";
  let subtotal = 0;

  carrito.forEach(item => {
    const totalItem = item.precio * item.cantidad;
    subtotal += totalItem;
    mensaje += `• ${item.nombre} (x${item.cantidad}) - S/ ${totalItem.toFixed(2)}\n`;
  });

  mensaje += `\n*Subtotal: S/ ${subtotal.toFixed(2)}*\nEnvío: A coordinar (Lima / Provincia)`;

  const url = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
  window.open(url, "_blank");
});

renderProductos();
actualizarCarrito();