(function () {
  const pesos = (n) => "$" + n.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const precioDe = (p) => (typeof p.precio === "number" ? p.precio : TIENDA.precio);
  const $ = (id) => document.getElementById(id);

  // Datos de la tienda
  document.title = TIENDA.nombre;
  $("nombre-tienda").textContent = TIENDA.nombre;
  $("nombre-pie").textContent = TIENDA.nombre;
  $("lema").textContent = TIENDA.lema;
  $("precio-general").textContent = pesos(TIENDA.precio);
  $("anio").textContent = new Date().getFullYear();

  // Pedido guardado en el navegador
  let pedido = {};
  try { pedido = JSON.parse(localStorage.getItem("pedido") || "{}"); } catch (e) { pedido = {}; }
  const guardar = () => { try { localStorage.setItem("pedido", JSON.stringify(pedido)); } catch (e) {} };
  const buscar = (id) => PRODUCTOS.find((p) => p.id === id);

  let filtro = "Todos";

  function pintarLista() {
    const lista = $("lista");
    lista.innerHTML = "";
    PRODUCTOS.filter((p) => filtro === "Todos" || p.para === filtro).forEach((p) => {
      const t = document.createElement("article");
      t.className = "tarjeta";
      const foto = p.foto
        ? Object.assign(document.createElement("img"), { src: "img/" + p.foto, alt: p.nombre, className: "foto", loading: "lazy" })
        : Object.assign(document.createElement("div"), { className: "foto", textContent: "🌸", ariaHidden: "true" });
      const info = document.createElement("div");
      info.className = "info";
      info.innerHTML =
        '<span class="para"></span><h2></h2><p class="desc"></p><span class="precio"></span>' +
        '<button type="button" class="agregar"></button>';
      info.querySelector(".para").textContent = p.para || "";
      info.querySelector("h2").textContent = p.nombre;
      info.querySelector(".desc").textContent = p.descripcion || "";
      info.querySelector(".precio").textContent = pesos(precioDe(p));
      const b = info.querySelector(".agregar");
      const enPedido = pedido[p.id] > 0;
      b.textContent = enPedido ? "✓ En tu pedido (" + pedido[p.id] + ")" : "Agregar al pedido";
      b.classList.toggle("listo", enPedido);
      b.addEventListener("click", () => cambiar(p.id, 1));
      t.append(foto, info);
      lista.append(t);
    });
  }

  function pintarPedido() {
    const ids = Object.keys(pedido).filter((id) => pedido[id] > 0 && buscar(id));
    $("pedido").hidden = ids.length === 0;
    const ul = $("pedido-lista");
    ul.innerHTML = "";
    let total = 0;
    ids.forEach((id) => {
      const p = buscar(id);
      total += precioDe(p) * pedido[id];
      const li = document.createElement("li");
      const nombre = document.createElement("span");
      nombre.textContent = p.nombre;
      const c = document.createElement("span");
      c.className = "cantidad";
      const menos = Object.assign(document.createElement("button"), { type: "button", textContent: "−" });
      menos.setAttribute("aria-label", "Quitar uno de " + p.nombre);
      menos.addEventListener("click", () => cambiar(id, -1));
      const n = Object.assign(document.createElement("strong"), { textContent: pedido[id] });
      const mas = Object.assign(document.createElement("button"), { type: "button", textContent: "+" });
      mas.setAttribute("aria-label", "Agregar uno de " + p.nombre);
      mas.addEventListener("click", () => cambiar(id, 1));
      c.append(menos, n, mas);
      li.append(nombre, c);
      ul.append(li);
    });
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
    const ids = Object.keys(pedido).filter((id) => pedido[id] > 0 && buscar(id));
    let total = 0;
    const lineas = ids.map((id) => {
      const p = buscar(id);
      const sub = precioDe(p) * pedido[id];
      total += sub;
      return "• " + pedido[id] + " × " + p.nombre + " — " + pesos(sub);
    });
    const nombre = $("nombre-cliente").value.trim();
    return (
      "Hola " + TIENDA.nombre + ", quiero hacer este pedido:\n\n" +
      lineas.join("\n") +
      "\n\nTotal: " + pesos(total) + " MXN" +
      (nombre ? "\n\nNombre: " + nombre : "")
    );
  }

  $("enviar").addEventListener("click", () => {
    const aviso = $("aviso");
    const numero = String(TIENDA.whatsapp || "").replace(/\D/g, "");
    if (!numero) {
      aviso.textContent = "Muy pronto podrás enviar tu pedido por WhatsApp. ¡Gracias por tu paciencia!";
      aviso.hidden = false;
      return;
    }
    aviso.hidden = true;
    window.open("https://wa.me/" + numero + "?text=" + encodeURIComponent(mensaje()), "_blank", "noopener");
  });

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
