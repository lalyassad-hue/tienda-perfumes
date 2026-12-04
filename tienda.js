(function () {
  const pesos = (n) => "$" + n.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const precioDe = (p) => (typeof p.precio === "number" ? p.precio : TIENDA.precio);
  const $ = (id) => document.getElementById(id);
  const sinAcentos = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const el = (tag, props) => Object.assign(document.createElement(tag), props || {});

  // Datos de la tienda
  document.title = TIENDA.nombre;
  $("nombre-tienda").textContent = TIENDA.nombre;
  $("nombre-pie").textContent = TIENDA.nombre;
  $("lema").textContent = TIENDA.lema;
  $("precio-general").textContent = pesos(TIENDA.precio);
  $("anio").textContent = new Date().getFullYear();

  ["avisos", "avisos-pedido"].forEach((id) =>
    (TIENDA.avisos || []).forEach((t) => $(id).append(el("li", { textContent: t }))));
  if (!(TIENDA.avisos || []).length) document.querySelector(".como-comprar").hidden = true;

  const ordenados = PRODUCTOS.slice().sort((a, b) =>
    a.marca.localeCompare(b.marca, "es", { sensitivity: "base" }) || a.nombre.localeCompare(b.nombre, "es"));
  ordenados.forEach((p) => (p._busca = sinAcentos(p.nombre + " " + p.marca + " " + p.para)));
  const buscar = (id) => PRODUCTOS.find((p) => p.id === id);

  // Pedido guardado en el navegador
  let pedido = {};
  try { pedido = JSON.parse(localStorage.getItem("pedido") || "{}"); } catch (e) { pedido = {}; }
  const guardar = () => { try { localStorage.setItem("pedido", JSON.stringify(pedido)); } catch (e) {} };

  let filtro = "Todos";
  let texto = "";

  function etiquetas(p) {
    return (p.etiquetas || []).map((t) => {
      const s = el("span", { className: "etiqueta " + (t === "Sugerencia de otoño" ? "Otono" : t) });
      s.textContent = t === "Top" ? "★ Más pedido" : t;
      return s;
    });
  }

  function pasaFiltro(p) {
    if (filtro === "Top" || filtro === "Nuevo") return (p.etiquetas || []).includes(filtro);
    return filtro === "Todos" || p.para === filtro;
  }

  function pintarLista() {
    const lista = $("lista");
    lista.innerHTML = "";
    const palabras = sinAcentos(texto).split(/\s+/).filter(Boolean);
    const visibles = ordenados.filter((p) => pasaFiltro(p) && palabras.every((w) => p._busca.includes(w)));
    $("conteo").textContent = visibles.length === 1 ? "1 perfume" : visibles.length + " perfumes";
    if (!visibles.length) {
      lista.append(el("p", { className: "vacio", textContent: "No encontramos ese perfume. Prueba con otra palabra o pregúntanos por WhatsApp." }));
      return;
    }
    let marca = null;
    const frag = document.createDocumentFragment();
    visibles.forEach((p) => {
      if (p.marca !== marca) {
        marca = p.marca;
        frag.append(el("h2", { className: "marca", textContent: marca }));
      }
      const fila = el("div", { className: "fila" });
      const t = el("div", { className: "texto" });
      const n = el("span", { className: "nombre", textContent: p.nombre });
      n.append(...etiquetas(p));
      t.append(n, el("span", { className: "detalle-fila", textContent: p.para + " · " + pesos(precioDe(p)) }));
      const b = el("button", { type: "button", className: "agregar" });
      const cant = pedido[p.id] || 0;
      b.textContent = cant ? "✓ " + cant : "Agregar";
      b.classList.toggle("listo", cant > 0);
      b.setAttribute("aria-label", (cant ? "Agregar otro " : "Agregar ") + p.nombre + " al pedido");
      b.addEventListener("click", () => cambiar(p.id, 1));
      fila.append(t, b);
      frag.append(fila);
    });
    lista.append(frag);
  }

  function idsPedido() { return Object.keys(pedido).filter((id) => pedido[id] > 0 && buscar(id)); }

  function pintarPedido() {
    const ids = idsPedido();
    $("pedido").hidden = ids.length === 0;
    const ul = $("pedido-lista");
    ul.innerHTML = "";
    let total = 0, piezas = 0;
    ids.forEach((id) => {
      const p = buscar(id);
      total += precioDe(p) * pedido[id];
      piezas += pedido[id];
      const li = el("li");
      const nombre = el("span", { textContent: p.nombre + " (" + p.para + ")" });
      const c = el("span", { className: "cantidad" });
      const menos = el("button", { type: "button", textContent: "−" });
      menos.setAttribute("aria-label", "Quitar uno de " + p.nombre);
      menos.addEventListener("click", () => cambiar(id, -1));
      const mas = el("button", { type: "button", textContent: "+" });
      mas.setAttribute("aria-label", "Agregar uno de " + p.nombre);
      mas.addEventListener("click", () => cambiar(id, 1));
      c.append(menos, el("strong", { textContent: pedido[id] }), mas);
      li.append(nombre, c);
      ul.append(li);
    });
    $("piezas").textContent = piezas === 1 ? "1 perfume" : piezas + " perfumes";
    $("total").textContent = pesos(total);
  }

  function cambiar(id, delta) {
    pedido[id] = Math.max(0, (pedido[id] || 0) + delta);
    if (pedido[id] === 0) delete pedido[id];
    guardar();
    pintarLista();
    pintarPedido();
  }

  function mensaje() {
    let total = 0;
    const lineas = idsPedido().map((id) => {
      const p = buscar(id);
      const sub = precioDe(p) * pedido[id];
      total += sub;
      return "• " + pedido[id] + " × " + p.nombre + " (" + p.marca + ", " + p.para + ") — " + pesos(sub);
    });
    const nombre = $("nombre-cliente").value.trim();
    return "Hola " + TIENDA.nombre + ", quiero hacer este pedido:\n\n" + lineas.join("\n") +
      "\n\nTotal: " + pesos(total) + " MXN (envío gratis en el área metropolitana de Ciudad Victoria; fuera de ella, el envío es aparte)" + (nombre ? "\n\nNombre: " + nombre : "");
  }

  $("ver-pedido").addEventListener("click", () => {
    const d = $("detalle");
    d.hidden = !d.hidden;
    $("ver-pedido").setAttribute("aria-expanded", String(!d.hidden));
  });

  $("enviar").addEventListener("click", () => {
    const aviso = $("aviso");
    const numero = String(TIENDA.whatsapp || "").replace(/\D/g, "");
    if (!numero) {
      aviso.textContent = "Muy pronto podrás enviar tu pedido por WhatsApp. ¡Gracias por tu paciencia!";
      aviso.hidden = false;
      return;
    }
    aviso.hidden = true;
    const url = "https://wa.me/" + numero + "?text=" + encodeURIComponent(mensaje());
    const a = el("a", { href: url, target: "_blank", rel: "noopener" });
    document.body.append(a); a.click(); a.remove();
  });

  $("buscar").addEventListener("input", (e) => { texto = e.target.value; pintarLista(); });

  document.querySelectorAll(".filtro").forEach((b) =>
    b.addEventListener("click", () => {
      filtro = b.dataset.para;
      document.querySelectorAll(".filtro").forEach((x) => x.classList.toggle("activo", x === b));
      pintarLista();
    })
  );

  pintarLista();
  pintarPedido();
})();
