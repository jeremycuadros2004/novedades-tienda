
// Capa de datos: toda la comunicación con el servidor pasa por aquí
(() => {
  const sb = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true }
  });
  window.sb = sb;
  window.API = {
    async listarProductos() {
      const { data, error } = await sb.from("productos")
        .select("id,nombre,categoria,precio,precio_anterior,stock,descripcion,caracteristicas,imagen,imagenes,video_url,vendidos,destacado")
        .eq("activo", true).order("id");
      if (error) throw error;
      return data.map((p) => ({ ...p, precio: Number(p.precio), precio_anterior: p.precio_anterior == null ? null : Number(p.precio_anterior) }));
    },
    async crearPedido(cliente, carrito) {
      const items = carrito.map((i) => ({ id: i.id, cantidad: i.cantidad }));
      const { data, error } = await sb.rpc("crear_pedido", { p_cliente: cliente || {}, p_items: items });
      if (error) throw error;
      return data;
    }
  };
})();
