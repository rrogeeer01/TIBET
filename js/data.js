(function (global) {
  "use strict";

  var ANGLES = [0, 90, 180, 270];

  var ANGLE_LABELS = {
    0: "FRONTAL",
    90: "PERFIL DER.",
    180: "ESPALDA",
    270: "PERFIL IZQ."
  };

  var LOOKS = [
    {
      id: "kai",
      index: "01",
      name: "Kai",
      location: "Acantilado",
      garment: "Bañador Técnico",
      price: 125,
      description:
        "Boardshort largo hasta la altura de la rodilla en azul marino oscuro con panel lateral vertical en azul turquesa, pespunte blanco en contraste, ojales metálicos inferiores y cordón grueso blanco trenzado.",
      hitbox: {
        left: 16.0,
        top: 49.0,
        width: 9.5,
        height: 20.5
      },
      angles: {
        0: "assets/looks/kai-0.jpg",
        90: "assets/looks/kai-90.jpg",
        180: "assets/looks/kai-180.jpg",
        270: "assets/looks/kai-270.jpg"
      },
      specs: [
        { label: "Tejido", value: "Nylon marino 170 g/m²" },
        { label: "Detalles", value: "Panel turquesa & pespunte" },
        { label: "Secado", value: "Hidrófugo + ojales bajos" },
        { label: "Ajuste", value: "Largo rodilla · cordón blanco" }
      ],
      sizes: ["XS", "S", "M", "L", "XL"],
      items: []
    },
    {
      id: "noah",
      index: "02",
      name: "Noah",
      location: "Sendero Alpino",
      garment: "Short Híbrido Técnico",
      price: 138,
      description:
        "Diseño anfibio preparado para el ascenso por montaña y la inmersión en calas frías. Incorpora bolsillos con drenaje de malla y cintura reforzada de perfil bajo.",
      hitbox: {
        left: 48.5,
        top: 53.5,
        width: 6.5,
        height: 17.0
      },
      angles: {
        0: "assets/looks/noah-0.jpg",
        90: "assets/looks/noah-90.jpg",
        180: "assets/looks/noah-180.jpg",
        270: "assets/looks/noah-270.jpg"
      },
      specs: [
        { label: "Tejido", value: "Ripstop elástico DWR" },
        { label: "Confección", value: "Modista · Refuerzo triple" },
        { label: "Protección", value: "Solar UV50+ & antiabrasión" },
        { label: "Ajuste", value: "Patronaje anatómico" }
      ],
      sizes: ["XS", "S", "M", "L", "XL"],
      items: [
        {
          id: "noah-shorts",
          garment: "Short Híbrido Oliva",
          shortLabel: "Short Oliva",
          price: 78,
          defaultAngle: 0,
          thumb: "assets/items/noah-shorts-0.jpg",
          angles: {
            0: "assets/items/noah-shorts-0.jpg",
            90: "assets/items/noah-shorts-90.jpg",
            180: "assets/items/noah-shorts-180.jpg",
            270: "assets/items/noah-shorts-270.jpg"
          },
          description:
            "Short anfibio en verde oliva con tratamiento repelente al agua, bolsillos laterales de malla drenante y elasticidad multidireccional para roca y agua.",
          specs: [
            { label: "Tejido", value: "Ripstop elástico DWR" },
            { label: "Confección", value: "Modista · Refuerzo triple" },
            { label: "Secado", value: "Rápido < 15 min" },
            { label: "Ajuste", value: "Cintura perfil bajo" }
          ],
          sizes: ["XS", "S", "M", "L", "XL"]
        },
        {
          id: "noah-tank",
          garment: "Camiseta Técnica Sin Mangas",
          shortLabel: "Camiseta Sin Mangas",
          price: 45,
          defaultAngle: 0,
          thumb: "assets/items/noah-tank-0.jpg",
          angles: {
            0: "assets/items/noah-tank-0.jpg",
            90: "assets/items/noah-tank-90.jpg",
            180: "assets/items/noah-tank-180.jpg",
            270: "assets/items/noah-tank-270.jpg"
          },
          description:
            "Camiseta sin mangas en punto técnico transpirable color hueso con costuras desplazadas en hombros para evitar roces con mochila.",
          specs: [
            { label: "Tejido", value: "Micro-piqué técnico 140 g/m²" },
            { label: "Confección", value: "Costura plana anti-roce" },
            { label: "Transpiración", value: "Alta evacuación térmica" },
            { label: "Ajuste", value: "Corte regular atlético" }
          ],
          sizes: ["XS", "S", "M", "L", "XL"]
        },
        {
          id: "noah-pack",
          garment: "Mochila Técnica Ultraligera",
          shortLabel: "Mochila Ultraligera",
          price: 89,
          defaultAngle: 180,
          thumb: "assets/items/noah-pack-180.jpg",
          angles: {
            0: "assets/items/noah-pack-0.jpg",
            90: "assets/items/noah-pack-90.jpg",
            180: "assets/items/noah-pack-180.jpg",
            270: "assets/items/noah-pack-270.jpg"
          },
          description:
            "Mochila compacta de 16 litros en ripstop coral hidrófugo con arnés ergonómico ventilado, correa pectoral regulable y bolsillos laterales elásticos.",
          specs: [
            { label: "Capacidad", value: "16 L · 290 g" },
            { label: "Material", value: "Ripstop nylon hidrófugo" },
            { label: "Arnés", value: "Tirantes ergonómicos oliva" },
            { label: "Cierre", value: "Cremallera sellada YKK" }
          ],
          sizes: ["ÚNICA"]
        }
      ]
    },
    {
      id: "luna",
      index: "03",
      name: "Luna",
      location: "Orilla & Surf",
      garment: "Bañador Entero Técnico",
      price: 145,
      description:
        "Pieza arquitectónica de una sola pieza con espalda olímpica abierta y doble capa compresiva en pecho. Estabilidad total al remar o atravesar series en el agua.",
      hitbox: {
        left: 62.5,
        top: 71.5,
        width: 7.0,
        height: 19.0
      },
      angles: {
        0: "assets/looks/luna-0.jpg",
        90: "assets/looks/luna-90.jpg",
        180: "assets/looks/luna-180.jpg",
        270: "assets/looks/luna-270.jpg"
      },
      specs: [
        { label: "Tejido", value: "Econyl® marino 190 g/m²" },
        { label: "Confección", value: "Modista · Doble forro" },
        { label: "Resistencia", value: "Salitre, cloro & crema solar" },
        { label: "Ajuste", value: "Patronaje anatómico" }
      ],
      sizes: ["XS", "S", "M", "L", "XL"],
      items: []
    },
    {
      id: "marc",
      index: "04",
      name: "Marc",
      location: "Mirador Cumbre",
      garment: "Sobrecamisa & Short Técnico",
      price: 165,
      description:
        "Short técnico de corte limpio acompañado de sobrecamisa cortavientos ultraligera en tono arena. Transición inmediata entre la brisa de altura y el baño al atardecer.",
      hitbox: {
        left: 80.5,
        top: 37.0,
        width: 5.5,
        height: 19.5
      },
      angles: {
        0: "assets/looks/marc-0.jpg",
        90: "assets/looks/marc-90.jpg",
        180: "assets/looks/marc-180.jpg",
        270: "assets/looks/marc-270.jpg"
      },
      specs: [
        { label: "Tejido", value: "Nylon micro-mate 130 g/m²" },
        { label: "Confección", value: "Modista · Broches ocultos" },
        { label: "Clima", value: "Cortavientos & transpirable" },
        { label: "Ajuste", value: "Patronaje anatómico" }
      ],
      sizes: ["XS", "S", "M", "L", "XL"],
      items: [
        {
          id: "marc-overshirt",
          garment: "Sobrecamisa Técnica Arena",
          shortLabel: "Sobrecamisa Arena",
          price: 98,
          defaultAngle: 0,
          thumb: "assets/items/marc-overshirt-0.jpg",
          angles: {
            0: "assets/items/marc-overshirt-0.jpg",
            90: "assets/items/marc-overshirt-90.jpg",
            180: "assets/items/marc-overshirt-180.jpg",
            270: "assets/items/marc-overshirt-270.jpg"
          },
          description:
            "Sobrecamisa ultraligera en tono arena confeccionada en nylon micro-mate cortavientos con cuello estructurado, broches ocultos y bolsillos laterales limpios.",
          specs: [
            { label: "Tejido", value: "Nylon micro-mate 130 g/m²" },
            { label: "Confección", value: "Modista · Broches ocultos" },
            { label: "Clima", value: "Cortavientos & repelente" },
            { label: "Ajuste", value: "Corte recto relajado" }
          ],
          sizes: ["XS", "S", "M", "L", "XL"]
        },
        {
          id: "marc-tee",
          garment: "Camiseta Técnica Esencial",
          shortLabel: "Camiseta Esencial",
          price: 42,
          defaultAngle: 0,
          thumb: "assets/items/marc-tee-0.jpg",
          angles: {
            0: "assets/items/marc-tee-0.jpg",
            90: "assets/items/marc-tee-90.jpg",
            180: "assets/items/marc-tee-180.jpg",
            270: "assets/items/marc-tee-270.jpg"
          },
          description:
            "Camiseta esencial de cuello redondo en punto técnico blanco roto de tacto seco y caída estructurada para usar sola o bajo sobrecamisa.",
          specs: [
            { label: "Tejido", value: "Algodón & poliamida 185 g/m²" },
            { label: "Confección", value: "Cuello canalé indeformable" },
            { label: "Secado", value: "Transpirable & tacto seco" },
            { label: "Ajuste", value: "Patronaje anatómico" }
          ],
          sizes: ["XS", "S", "M", "L", "XL"]
        },
        {
          id: "marc-shorts",
          garment: "Short Técnico Negro",
          shortLabel: "Short Negro",
          price: 72,
          defaultAngle: 0,
          thumb: "assets/items/marc-shorts-0.jpg",
          angles: {
            0: "assets/items/marc-shorts-0.jpg",
            90: "assets/items/marc-shorts-90.jpg",
            180: "assets/items/marc-shorts-180.jpg",
            270: "assets/items/marc-shorts-270.jpg"
          },
          description:
            "Short técnico en negro carbón de líneas minimalistas con cintura limpia, bolsillos diagonales de secado rápido y elasticidad en cuatro direcciones.",
          specs: [
            { label: "Tejido", value: "Poliamida stretch 165 g/m²" },
            { label: "Confección", value: "Modista · Costura plana" },
            { label: "Secado", value: "Hidrófugo < 12 min" },
            { label: "Ajuste", value: "Sobre la rodilla" }
          ],
          sizes: ["XS", "S", "M", "L", "XL"]
        }
      ]
    }
  ];

  var SHOP_CATEGORIES = [
    { id: "all", label: "Ver Todo" },
    { id: "banadores", label: "Bañadores" },
    { id: "shorts", label: "Shorts" },
    { id: "camisetas", label: "Camisetas" },
    { id: "sobrecamisas", label: "Sobrecamisas" },
    { id: "accesorios", label: "Accesorios" }
  ];

  var SHOP_ITEMS = [
    {
      id: "kai",
      lookIdx: 0,
      itemId: null,
      category: "banadores",
      garment: "Bañador Técnico",
      price: 125,
      colorHex: "#162442",
      colorName: "Marino / Turquesa",
      isNew: true,
      defaultAngle: 0,
      sizes: ["XS", "S", "M", "L", "XL"],
      cardSlides: [
        "assets/items/kai-swim-render.jpg",
        "assets/items/kai-swim-0.jpg",
        "assets/items/kai-swim-90.jpg",
        "assets/items/kai-swim-180.jpg"
      ],
      angles: {
        0: "assets/items/kai-swim-0.jpg",
        90: "assets/items/kai-swim-90.jpg",
        180: "assets/items/kai-swim-180.jpg",
        270: "assets/items/kai-swim-270.jpg"
      }
    },
    {
      id: "luna",
      lookIdx: 2,
      itemId: null,
      category: "banadores",
      garment: "Bañador Entero Técnico",
      price: 145,
      colorHex: "#1f2b47",
      colorName: "Marino",
      isNew: true,
      defaultAngle: 0,
      sizes: ["XS", "S", "M", "L", "XL"],
      angles: {
        0: "assets/items/luna-swimsuit-0.jpg",
        90: "assets/items/luna-swimsuit-90.jpg",
        180: "assets/items/luna-swimsuit-180.jpg",
        270: "assets/items/luna-swimsuit-270.jpg"
      }
    },
    {
      id: "marc-overshirt",
      lookIdx: 3,
      itemId: "marc-overshirt",
      category: "sobrecamisas",
      garment: "Sobrecamisa Técnica Arena",
      price: 98,
      colorHex: "#c8beaa",
      colorName: "Arena",
      isNew: true,
      defaultAngle: 0,
      sizes: ["XS", "S", "M", "L", "XL"],
      angles: {
        0: "assets/items/marc-overshirt-0.jpg",
        90: "assets/items/marc-overshirt-90.jpg",
        180: "assets/items/marc-overshirt-180.jpg",
        270: "assets/items/marc-overshirt-270.jpg"
      }
    },
    {
      id: "marc-shorts",
      lookIdx: 3,
      itemId: "marc-shorts",
      category: "shorts",
      garment: "Short Técnico Negro",
      price: 72,
      colorHex: "#202329",
      colorName: "Negro",
      isNew: true,
      defaultAngle: 0,
      sizes: ["XS", "S", "M", "L", "XL"],
      angles: {
        0: "assets/items/marc-shorts-0.jpg",
        90: "assets/items/marc-shorts-90.jpg",
        180: "assets/items/marc-shorts-180.jpg",
        270: "assets/items/marc-shorts-270.jpg"
      }
    },
    {
      id: "noah-shorts",
      lookIdx: 1,
      itemId: "noah-shorts",
      category: "shorts",
      garment: "Short Híbrido Oliva",
      price: 78,
      colorHex: "#4d5338",
      colorName: "Oliva",
      isNew: true,
      defaultAngle: 0,
      sizes: ["XS", "S", "M", "L", "XL"],
      angles: {
        0: "assets/items/noah-shorts-0.jpg",
        90: "assets/items/noah-shorts-90.jpg",
        180: "assets/items/noah-shorts-180.jpg",
        270: "assets/items/noah-shorts-270.jpg"
      }
    },
    {
      id: "marc-tee",
      lookIdx: 3,
      itemId: "marc-tee",
      category: "camisetas",
      garment: "Camiseta Técnica Esencial",
      price: 42,
      colorHex: "#edeae2",
      colorName: "Hueso",
      isNew: true,
      defaultAngle: 0,
      sizes: ["XS", "S", "M", "L", "XL"],
      angles: {
        0: "assets/items/marc-tee-0.jpg",
        90: "assets/items/marc-tee-90.jpg",
        180: "assets/items/marc-tee-180.jpg",
        270: "assets/items/marc-tee-270.jpg"
      }
    },
    {
      id: "noah-tank",
      lookIdx: 1,
      itemId: "noah-tank",
      category: "camisetas",
      garment: "Camiseta Técnica Sin Mangas",
      price: 45,
      colorHex: "#e7e3d8",
      colorName: "Crudo",
      isNew: true,
      defaultAngle: 0,
      sizes: ["XS", "S", "M", "L", "XL"],
      angles: {
        0: "assets/items/noah-tank-0.jpg",
        90: "assets/items/noah-tank-90.jpg",
        180: "assets/items/noah-tank-180.jpg",
        270: "assets/items/noah-tank-270.jpg"
      }
    },
    {
      id: "noah-pack",
      lookIdx: 1,
      itemId: "noah-pack",
      category: "accesorios",
      garment: "Mochila Técnica Ultraligera",
      price: 89,
      colorHex: "#d9684e",
      colorName: "Coral",
      isNew: true,
      defaultAngle: 180,
      sizes: ["ÚNICA"],
      angles: {
        0: "assets/items/noah-pack-0.jpg",
        90: "assets/items/noah-pack-90.jpg",
        180: "assets/items/noah-pack-180.jpg",
        270: "assets/items/noah-pack-270.jpg"
      }
    }
  ];

  global.TIBET_DATA = {
    ANGLES: ANGLES,
    ANGLE_LABELS: ANGLE_LABELS,
    LOOKS: LOOKS,
    SHOP_CATEGORIES: SHOP_CATEGORIES,
    SHOP_ITEMS: SHOP_ITEMS
  };
})(window);
