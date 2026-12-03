import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyA8qBBVvd-ai_HhEicuS41CNJWL3JUuXCE",
  authDomain: "novedades-tienda.firebaseapp.com",
  projectId: "novedades-tienda",
  storageBucket: "novedades-tienda.firebasestorage.app",
  messagingSenderId: "163590457528",
  appId: "1:163590457528:web:430dee38f35c09ddfb0c4d",
  measurementId: "G-DWHK50N6BS"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

const productos = [
  {
    id: 1,
    nombre: "Pistola de Espuma para Lavado",
    categoria: "Autos",
    precio: 59.00,
    descripcion: "Genera espuma densa para limpieza de autos y motos con conexión práctica.",
    imagen: "https://placehold.co/600x450/24203d/f8fafc?text=Producto+Autos+1"
  },
  {
    id: 2,
    nombre: "Manguera Expandible de Alta Presión",
    categoria: "Hogar",
    precio: 65.00,
    descripcion: "Ligera, no se enreda y se expande al abrir el agua para patio o jardín.",
    imagen: "https://placehold.co/600x450/24203d/f8fafc?text=Producto+Hogar+1"
  },
  {
    id: 3,
    nombre: "Exprimidor Manual de Alto Rendimiento",
    categoria: "Hogar",
    precio: 29.00,
    descripcion: "Extrae el jugo rápido y sin esfuerzo, ideal para cocina diaria.",
    imagen: "https://placehold.co/600x450/24203d/f8fafc?text=Producto+Hogar+2"
  },
  {
    id: 4,
    nombre: "Kart / Vehículo Infantil de Paseo",
    categoria: "Infantil",
    precio: 240.00,
    descripcion: "Diseño estable y resistente para uso recreativo al aire libre.",
    imagen: "https://placehold.co/600x450/24203d/f8fafc?text=Producto+Infantil+1"
  }
];

const NUMERO_WHATSAPP = "51999999999"; // Reemplaza con tu número real de WhatsApp en Perú
let carrito = [];
let categoriaActual = "Todos";
let modoRegistro = false;
let usuarioActual = null;
let sesionVerificadaInicial = false;

// Referencias DOM - Catálogo y Carrito
const gridProductos = document.getElementById("grid-productos");
const filtrosContainer = document.getElementById("filtros-categorias");
const panelCarrito = document.getElementById("panel-carrito");
const overlayCarrito = document.getElementById("overlay-carrito");
const itemsCarritoEl = document.getElementById("items-carrito");
const subtotalEl = document.getElementById("subtotal-carrito");
const contadorEl = document.getElementById("contador-carrito");

// Referencias DOM - Autenticación
const btnAbrirAuth = document.getElementById("btn-abrir-auth");
const userMenu = document.getElementById("user-menu");
const userNombre = document.getElementById("user-nombre");
const btnCerrarSesion = document.getElementById("btn-cerrar-sesion");
const overlayAuth = document.getElementById("overlay-auth");
const modalAuth = document.getElementById("modal-auth");
const btnCerrarAuth = document.getElementById("btn-cerrar-auth");
const btnInvitado = document.getElementById("btn-invitado");
const tabLogin = document.getElementById("tab-login");
const tabRegistro = document.getElementById("tab-registro");
const grupoNombre = document.getElementById("grupo-nombre");
const formAuth = document.getElementById("form-auth");
const btnSubmitAuth = document.getElementById("btn-submit-auth");
const authError = document.getElementById("auth-error");
const btnGoogle = document.getElementById("btn-google");

function abrirModalAuth() {
  authError.classList.add("oculto");
  modalAuth.classList.remove("oculto");
  overlayAuth.classList.remove("oculto");
}

function cerrarModalAuth() {
  modalAuth.classList.add("oculto");
  overlayAuth.classList.add("oculto");
}

function mostrarErrorAuth(codigo) {
  const mensajes = {
    "auth/invalid-credential": "Correo o contraseña incorrectos.",
    "auth/user-not-found": "No existe una cuenta con ese correo.",
    "auth/wrong-password": "Contraseña incorrecta.",
    "auth/email-already-in-use": "Ese correo ya está registrado. Inicia sesión.",
    "auth/weak-password": "La contraseña debe tener al menos 6 caracteres.",
    "auth/popup-closed-by-user": "Se cerró la ventana de Google antes de completar el acceso.",
    "auth/unauthorized-domain": "Agrega jeremycuadros2004.github.io en Firebase > Authentication > Settings."
  };
  authError.textContent = mensajes[codigo] || "Ocurrió un error al autenticar. Revisa tus datos.";
  authError.classList.remove("oculto");
}

tabLogin.addEventListener("click", () => {
  modoRegistro = false;
  tabLogin.classList.add("activo");
  tabRegistro.classList.remove("activo");
  grupoNombre.classList.add("oculto");
  btnSubmitAuth.textContent = "Iniciar sesión";
  authError.classList.add("oculto");
});

tabRegistro.addEventListener("click", () => {
  modoRegistro = true;
  tabRegistro.classList.add("activo");
  tabLogin.classList.remove("activo");
  grupoNombre.classList.remove("oculto");
  btnSubmitAuth.textContent = "Crear mi cuenta";
  authError.classList.add("oculto");
});

btnGoogle.addEventListener("click", async () => {
  try {
    authError.classList.add("oculto");
    await signInWithPopup(auth, googleProvider);
    cerrarModalAuth();
  } catch (error) {
    mostrarErrorAuth(error.code);
  }
});

formAuth.addEventListener("submit", async (e) => {
  e.preventDefault();
  authError.classList.add("oculto");

  const email = document.getElementById("auth-email").value.trim();
  const password = document.getElementById("auth-password").value;
  const nombre = document.getElementById("auth-nombre").value.trim();

  try {
    if (modoRegistro) {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (nombre) {
        await updateProfile(cred.user, { displayName: nombre });
      }
      userNombre.textContent = (nombre || email.split("@")[0]).split(" ")[0];
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }
    formAuth.reset();
    cerrarModalAuth();
  } catch (error) {
    mostrarErrorAuth(error.code);
  }
});

btnCerrarSesion.addEventListener("click", async () => {
  await signOut(auth);
  abrirModalAuth();
});

onAuthStateChanged(auth, (user) => {
  usuarioActual = user;
  if (user) {
    btnAbrirAuth.classList.add("oculto");
    userMenu.classList.remove("oculto");
    const nombreMostrar = user.displayName || user.email.split("@")[0];
    userNombre.textContent = nombreMostrar.split(" ")[0];
    cerrarModalAuth();
  } else {
    btnAbrirAuth.classList.remove("oculto");
    userMenu.classList.add("oculto");
    // Mostrar el login al cargar por primera vez si no hay sesión activa
    if (!sesionVerificadaInicial) {
      abrirModalAuth();
    }
  }
  sesionVerificadaInicial = true;
});

btnAbrirAuth.addEventListener("click", abrirModalAuth);
btnCerrarAuth.addEventListener("click", cerrarModalAuth);
btnInvitado.addEventListener("click", cerrarModalAuth);
overlayAuth.addEventListener("click", cerrarModalAuth);

// === CATÁLOGO Y CARRITO ===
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
          <button class="btn-agregar" type="button" data-id="${prod.id}">Agregar</button>
        </div>
      </div>
    </article>
  `).join("");
}

gridProductos.addEventListener("click", (e) => {
  if (!e.target.classList.contains("btn-agregar")) return;
  const id = Number(e.target.dataset.id);
  agregarAlCarrito(id);
});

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

  const cliente = usuarioActual
    ? `${usuarioActual.displayName || "Cliente registrado"} (${usuarioActual.email})`
    : "Invitado";

  let mensaje = `Hola, quisiera realizar el siguiente pedido:\n*Cliente:* ${cliente}\n\n`;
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
