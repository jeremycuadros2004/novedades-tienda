// Panel de gestión. Todo el texto se inserta con textContent (sin innerHTML).
const $ = (id) => document.getElementById(id);
const msg = (t) => { $("msg").textContent = t || ""; };
const el = (tag, props = {}, ...hijos) => { const n = Object.assign(document.createElement(tag), props); n.append(...hijos); return n; };
let intentos = 0, bloqueadoHasta = 0;

async function entrar(session) {
  const { data: perfil } = await sb.from("perfiles").select("nombre,rol").eq("id", session.user.id).single();
  if (!perfil || !["admin", "vendedor"].includes(perfil.rol)) {
    await sb.auth.signOut(); msg("Tu usuario no tiene acceso al panel."); return;
  }
  $("quien").textContent = `${perfil.nombre} (${perfil.rol})`;
  $("login").classList.add("oculto"); $("panel").classList.remove("oculto");
  msg(""); cargarProductos(); cargarPedidos();
}

$("form-login").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (Date.now() < bloqueadoHasta) { msg("Demasiados intentos. Espera 1 minuto."); return; }
  const { data, error } = await sb.auth.signInWithPassword({ email: $("email").value.trim(), password: $("clave").value });
  if (error) {
    if (++intentos >= 5) { bloqueadoHasta = Date.now() + 60000; intentos = 0; }
    msg("Correo o contraseña incorrectos."); return;
  }
  intentos = 0; $("clave").value = ""; entrar(data.session);
});

$("salir").addEventListener("click", async () => { await sb.auth.signOut(); location.reload(); });

async function cargarProductos() {
  const { data, error } = await sb.from("productos").select("*").order("id");
  if (error) return msg(error.message);
  const tb = $("tabla-prod"); tb.replaceChildren();
  data.forEach((p) => {
    const precio = el("input", { type: "number", step: "0.01", min: "0", value: p.precio });
    const stock = el("input", { type: "number", min: "0", value: p.stock });
    const activo = el("input", { type: "checkbox", checked: p.activo });
    const dest = el("input", { type: "checkbox", checked: p.destacado });
    const ok = el("button", { textContent: "Actualizar" });
    ok.onclick = async () => {
      const { error: er } = await sb.from("productos")
        .update({ precio: Number(precio.value), stock: parseInt(stock.value, 10), activo: activo.checked, destacado: dest.checked }).eq("id", p.id);
      msg(er ? er.message : "Producto actualizado ✔");
    };
    tb.append(el("tr", {}, el("td", { textContent: p.nombre }), el("td", {}, precio), el("td", {}, stock), el("td", {}, activo), el("td", {}, dest), el("td", {}, ok)));
  });
}

$("form-prod").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const fotos = f.get("imagenes").split(";").map((x) => x.trim()).filter((x) => /^https:\/\//i.test(x));
  const { error } = await sb.from("productos").insert({
    nombre: f.get("nombre").trim(), categoria: f.get("categoria"),
    precio: Number(f.get("precio")), stock: parseInt(f.get("stock"), 10),
    imagenes: fotos, imagen: fotos[0] || null, precio_anterior: f.get("precio_anterior") ? Number(f.get("precio_anterior")) : null, video_url: f.get("video_url") || null, destacado: f.get("destacado") === "on", descripcion: f.get("descripcion").trim(),
    caracteristicas: f.get("caracteristicas").split(";").map((s) => s.trim()).filter(Boolean)
  });
  if (error) return msg(error.message);
  e.target.reset(); msg("Producto creado ✔"); cargarProductos();
});

async function cargarPedidos() {
  const { data, error } = await sb.from("pedidos").select("*").order("creado", { ascending: false }).limit(50);
  if (error) return msg(error.message);
  const tb = $("tabla-ped"); tb.replaceChildren();
  data.forEach((p) => {
    const sel = el("select");
    ["nuevo", "confirmado", "enviado", "entregado", "cancelado"].forEach((s) => sel.append(el("option", { value: s, textContent: s, selected: s === p.estado })));
    sel.onchange = async () => { const { error: er } = await sb.from("pedidos").update({ estado: sel.value }).eq("id", p.id); msg(er ? er.message : "Estado actualizado ✔"); };
    tb.append(el("tr", {},
      el("td", { textContent: p.id }), el("td", { textContent: p.cliente_nombre }),
      el("td", { textContent: p.doc_numero ? `${p.doc_tipo} ${p.doc_numero}` : "—" }),
      el("td", { textContent: `S/ ${Number(p.total).toFixed(2)}` }), el("td", {}, sel)));
  });
}

sb.auth.getSession().then(({ data }) => data.session && entrar(data.session));
