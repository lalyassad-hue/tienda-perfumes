// ===== DATOS DE LA TIENDA =====
// Aquí se cambia lo básico de la tienda. No hace falta tocar nada más.

const TIENDA = {
  nombre: "Fragancias con Tendencia A",
  lema: "…oler a mujer elegante",

  // Número de WhatsApp para pedidos: 52 + 10 dígitos, sin espacios ni signos.
  // Ejemplo: "528311234567". Mientras esté vacío, el botón avisa que pronto se podrá pedir.
  whatsapp: "",

  // Avisos para el cliente (se ven arriba de la lista y junto al botón de WhatsApp)
  avisos: [
    "Todas las fragancias están sujetas a existencias.",
    "Si tu fragancia no está disponible y puedes esperar, la apartas con un depósito del 50% y pagas el resto cuando sale tu pedido.",
    "Envío gratis dentro del área metropolitana de Ciudad Victoria, Tamaulipas. Fuera de ella, el costo de envío es aparte.",
  ],

  // Precio de todos los perfumes (en pesos mexicanos) y tamaño del frasco
  precio: 350,
  tamano: "60 ml",

  // Paquetes: precio por llevar varios perfumes (de cualquier fragancia).
  // Para quitar uno, borra su línea.
  paquetes: [
    { piezas: 3, precio: 950 },
    { piezas: 2, precio: 650 },
  ],

  // Kit de muestras. Para quitarlo, cambia mostrar a false.
  kit: {
    mostrar: true,
    nombre: "Kit de 3 muestras de 5 ml",
    precio: 120,
    descripcion: "Elige 3 fragancias y pruébalas antes de comprar el frasco.",
    descuento: "Si ese mismo mes compras el frasco de una de tus muestras, te descontamos $50.",
  },
};
