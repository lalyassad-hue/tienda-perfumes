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
  $("tamano").textContent = TIENDA.tamano || "";
  const paquetes = (TIENDA.paquetes || []).slice().sort((a, b) => b.piezas - a.piezas);
  $("promos").textContent = paquetes.slice().reverse().map((p) => p.piezas + " por " + pesos(p.precio).replace(".00", "")).join(" · ");
  const KIT = TIENDA.kit && TIENDA.kit.mostrar ? { id: "kit", nombre: TIENDA.kit.nombre, precio: TIENDA.kit.precio, para: "", marca: "", esKit: true } : null;
  if (KIT) {
    $("kit").hidden = false;
    $("kit-nombre").textContent = KIT.nombre;
    $("kit-desc").textContent = TIENDA.kit.descripcion || "";
    $("kit-descuento").textContent = TIENDA.kit.descuento || "";
    $("kit-precio").textContent = pesos(KIT.precio);
    $("kit-agregar").addEventListener("click", () => cambiar("kit", 1));
  }
  $("anio").textContent = new Date().getFullYear();

  ["avisos", "avisos-pedido"].forEach((id) =>
    (TIENDA.avisos || []).forEach((t) => $(id).append(el("li", { textContent: t }))));
  if (!(TIENDA.avisos || []).length) document.querySelector(".como-comprar").hidden = true;

  const ordenados = PRODUCTOS.slice().sort((a, b) =>
    a.marca.localeCompare(b.marca, "es", { sensitivity: "base" }) || a.nombre.localeCompare(b.nombre, "es"));
  ordenados.forEach((p) => (p._busca = sinAcentos([p.nombre, p.marca, p.para, p.familia, p.notas].join(" "))));
  const buscar = (id) => (id === "kit" ? KIT : PRODUCTOS.find((p) => p.id === id));

  // Total con paquetes: los perfumes (no el kit) se agrupan en el paquete más grande posible.
  function calcular(ids) {
    let perfumes = 0, normal = 0, otros = 0;
    ids.forEach((id) => {
      const p = buscar(id);
      if (p.esKit) otros += p.precio * pedido[id];
      else { perfumes += pedido[id]; normal += precioDe(p) * pedido[id]; }
    });
    let resta = perfumes, conPaquete = 0;
    paquetes.forEach((pq) => { const n = Math.floor(resta / pq.piezas); conPaquete += n * pq.precio; resta -= n * pq.piezas; });
    conPaquete += resta * TIENDA.precio;
    const perf = Math.min(normal, conPaquete);
    return { total: perf + otros, ahorro: normal - perf, perfumes };
  }

  // Pedido guardado en el navegador
  let pedido = {};
  try { pedido = JSON.parse(localStorage.getItem("pedido") || "{}"); } catch (e) { pedido = {}; }
  const guardar = () => { try { localStorage.setItem("pedido", JSON.stringify(pedido)); } catch (e) {} };

  let filtro = "Todos";
  let texto = "";

  function etiquetas(p) {
    return (p.etiquetas || []).map((t) => {
      const s = el("span", { className: "etiqueta " + (t === "Sugerencia de otoño" ? "Otono" : t) });
      s.textContent = t === "Top" ? "★ Más vendido" : t;
      return s;
    });
  }

  function pasaFiltro(p) {
    if (aroma && !sinAcentos(p.familia || "").includes(sinAcentos(aroma))) return false;
    if (filtro === "Top" || filtro === "Nuevo") return (p.etiquetas || []).includes(filtro);
    return filtro === "Todos" || p.para === filtro;
  }

  // Color del frasco según la familia del aroma
  const AROMAS = [
    { clave: "floral", nombre: "Floral", sub: "rosas, jazmín", color: "#eaa7b8" },
    { clave: "gourmand", nombre: "Dulce", sub: "vainilla, caramelo", color: "#d4a07a" },
    { clave: "frutal", nombre: "Frutal", sub: "frutos rojos, pera", color: "#ef9a9a" },
    { clave: "ámbar", nombre: "Ámbar y especias", sub: "cálido, intenso", color: "#d8aa5e" },
    { clave: "amaderado", nombre: "Amaderado", sub: "maderas, cedro", color: "#a7896b" },
    { clave: "acuático", nombre: "Fresco y marino", sub: "limpio, ligero", color: "#8fc1dc" },
    { clave: "cítrico", nombre: "Cítrico", sub: "limón, bergamota", color: "#e7cf62" },
    { clave: "aromático", nombre: "Aromático", sub: "lavanda, hierbas", color: "#9cc39a" },
  ];
  const colorDe = (p) => {
    const f = sinAcentos(p.familia || "");
    const a = AROMAS.find((x) => f.includes(sinAcentos(x.clave)));
    return a ? a.color : (f.includes("chipre") ? "#b9b38a" : f.includes("cuero") ? "#8d6b58" : f.includes("almizcl") ? "#cdbbe0" : "#e3cfd6");
  };
  const NS = "http://www.w3.org/2000/svg";
  function frasco(color, clase) {
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 40 56"); s.setAttribute("class", clase); s.setAttribute("aria-hidden", "true");
    s.style.color = color;
    const u = document.createElementNS(NS, "use");
    u.setAttribute("href", "#frasco");
    s.append(u);
    return s;
  }
  let aroma = null;
  const aromasBox = $("aromas");
  AROMAS.forEach((a) => {
    const b = el("button", { type: "button", className: "aroma" });
    const t = el("span");
    t.append(el("strong", { textContent: a.nombre }), el("small", { textContent: a.sub }));
    b.append(frasco(a.color, ""), t);
    b.addEventListener("click", () => {
      aroma = aroma === a.clave ? null : a.clave;
      aromasBox.querySelectorAll(".aroma").forEach((x) => x.classList.toggle("activo", x === b && aroma !== null));
      pintarLista();
      $("lista").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    });
    aromasBox.append(b);
  });

  function fila(p, conMarca) {
    const f = el("div", { className: "fila" });
    f.append(frasco(colorDe(p), "frasco"));
    const t = el("div", { className: "texto" });
    const n = el("span", { className: "nombre", textContent: p.nombre });
    n.append(...etiquetas(p));
    t.append(n);
    if (p.notas) {
      const nt = el("span", { className: "notas" });
      nt.append(el("strong", { textContent: p.familia ? p.familia + ". " : "" }), document.createTextNode("Notas: " + p.notas + "."));
      t.append(nt);
    }
    t.append(el("span", { className: "detalle-fila", textContent: (conMarca ? p.marca + " · " : "") + p.para + " · " + (TIENDA.tamano ? TIENDA.tamano + " · " : "") + pesos(precioDe(p)) }));
    const b = el("button", { type: "button", className: "agregar" });
    const cant = pedido[p.id] || 0;
    b.textContent = cant ? "✓ " + cant : "Agregar";
    b.classList.toggle("listo", cant > 0);
    b.setAttribute("aria-label", (cant ? "Agregar otro " : "Agregar ") + p.nombre + " al pedido");
    b.addEventListener("click", () => cambiar(p.id, 1));
    f.append(t, b);
    return f;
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
    const frag = document.createDocumentFragment();
    if (filtro === "Todos" && !palabras.length && !aroma) {
      const tops = visibles.filter((p) => (p.etiquetas || []).includes("Top"));
      if (tops.length) {
        frag.append(el("h2", { className: "seccion", textContent: "★ Los más vendidos" }));
        tops.forEach((p) => frag.append(fila(p, true)));
        frag.append(el("h2", { className: "seccion", textContent: "Todo el catálogo" }));
      }
    }
    let marca = null;
    visibles.forEach((p) => {
      if (p.marca !== marca) {
        marca = p.marca;
        frag.append(el("h3", { className: "marca", textContent: marca }));
      }
      frag.append(fila(p, false));
    });
    lista.append(frag);
  }

  function idsPedido() { return Object.keys(pedido).filter((id) => pedido[id] > 0 && buscar(id)); }

  function pintarPedido() {
    const ids = idsPedido();
    $("pedido").hidden = ids.length === 0;
    const ul = $("pedido-lista");
    ul.innerHTML = "";
    let piezas = 0;
    ids.forEach((id) => {
      const p = buscar(id);
      piezas += pedido[id];
      const li = el("li");
      const nombre = el("span", { textContent: p.esKit ? p.nombre : p.nombre + " (" + p.para + ")" });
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
    const r = calcular(ids);
    $("piezas").textContent = piezas === 1 ? "1 artículo" : piezas + " artículos";
    $("total").textContent = pesos(r.total);
    $("ahorro").hidden = r.ahorro <= 0;
    $("ahorro").textContent = "Con el precio por paquete ahorras " + pesos(r.ahorro);
    $("kit-elegir").hidden = !pedido.kit;
    if (KIT) {
      $("kit-agregar").textContent = pedido.kit ? "✓ " + pedido.kit + " en tu pedido" : "Agregar kit";
      $("kit-agregar").classList.toggle("listo", !!pedido.kit);
    }
  }

  function cambiar(id, delta) {
    pedido[id] = Math.max(0, (pedido[id] || 0) + delta);
    if (pedido[id] === 0) delete pedido[id];
    guardar();
    pintarLista();
    pintarPedido();
  }

  function mensaje() {
    const ids = idsPedido();
    const r = calcular(ids);
    const lineas = ids.map((id) => {
      const p = buscar(id);
      return p.esKit
        ? "• " + pedido[id] + " × " + p.nombre + " — " + pesos(p.precio * pedido[id])
        : "• " + pedido[id] + " × " + p.nombre + " (" + p.marca + ", " + p.para + (TIENDA.tamano ? ", " + TIENDA.tamano : "") + ")";
    });
    const nombre = $("nombre-cliente").value.trim();
    const kit = pedido.kit ? $("kit-fragancias").value.trim() : "";
    return "Hola " + TIENDA.nombre + ", quiero hacer este pedido:\n\n" + lineas.join("\n") +
      (kit ? "\n\nFragancias para mi kit de muestras: " + kit : "") +
      (r.ahorro > 0 ? "\n\nPrecio por paquete: ahorro " + pesos(r.ahorro) : "") +
      "\n\nTotal: " + pesos(r.total) + " MXN (envío gratis en el área metropolitana de Ciudad Victoria; fuera de ella, el envío es aparte)" +
      (nombre ? "\n\nNombre: " + nombre : "");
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
