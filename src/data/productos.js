// Catálogo de productos de Refrescos Express.
// "stock" es el stock inicial; el stock vigente se guarda en localStorage (ver CartContext).
// Los productos sin "img" se muestran con una etiqueta de color (ver ProductoImagen).

export const MARCAS = {
    'COCA-COLA':      { btnClass: 'btn-danger',             color: '#e41e2b', texto: '#fff' },
    'COCA-COLA ZERO': { btnClass: 'btn-dark',               color: '#1a1a1a', texto: '#fff' },
    'COCA-COLA LIGHT':{ btnClass: 'btn-secondary',          color: '#9aa0a6', texto: '#fff' },
    'FANTA':          { btnClass: 'btn-warning text-dark',  color: '#ff8c00', texto: '#1a1a1a' },
    'SPRITE':         { btnClass: 'btn-success',            color: '#0a8f3c', texto: '#fff' },
    'SCHWEPPES':      { btnClass: 'btn-warning text-dark',  color: '#f2c200', texto: '#1a1a1a' },
    'POWERADE':       { btnClass: 'btn-primary',            color: '#0057b8', texto: '#fff' },
    'KAPO':           { btnClass: 'btn-info text-dark',     color: '#6fd0f5', texto: '#1a1a1a' },
    'AGUAS':          { btnClass: 'btn-outline-primary',    color: '#cfe8ff', texto: '#0a2d5a' },
};

const p = (id, marca, nombre, formato, precio, stock, desc, img) => ({
    id, marca, nombre, formato, precio, stock, desc, img,
    btnClass: MARCAS[marca].btnClass,
});

export const productos = [
    // Coca-Cola Original
    p(1,  'COCA-COLA', 'COCA-COLA ORIGINAL RETORNABLE 8 X 3,0 LT.', '8 x 3,0 L retornable', 14500, 12, 'El sabor clásico e inconfundible de siempre en formato retornable.', '/img/Coca-Cola.jpg'),
    p(2,  'COCA-COLA', 'COCA-COLA ORIGINAL DESECHABLE 6 X 3,0 LT.', '6 x 3,0 L desechable', 12900, 15, 'El sabor clásico de siempre en envase desechable conveniente.', '/img/COCA_3_DES.jpg'),
    p(9,  'COCA-COLA', 'COCA-COLA ORIGINAL DESECHABLE 6 X 1,5 LT.', '6 x 1,5 L desechable', 9900, 20, 'El sabor de siempre en un tamaño ideal para la semana.'),
    p(10, 'COCA-COLA', 'COCA-COLA ORIGINAL 12 X 500 ML.', '12 x 500 ml', 11400, 18, 'Botellas personales para llevar a donde vayas.'),
    p(11, 'COCA-COLA', 'COCA-COLA ORIGINAL LATA 6 X 350 ML.', '6 latas x 350 ml', 5400, 30, 'El clásico en lata, bien helado.'),

    // Coca-Cola Zero
    p(3,  'COCA-COLA ZERO', 'COCA-COLA ZERO AZÚCAR RETORNABLE 8 X 2,0 LT.', '8 x 2,0 L retornable', 11900, 10, 'Todo el sabor, cero azúcar en formato retornable.', '/img/Coca-zero.jpg'),
    p(4,  'COCA-COLA ZERO', 'COCA-COLA ZERO AZÚCAR DESECHABLE 6 X 3,0 LT.', '6 x 3,0 L desechable', 12900, 14, 'Todo el sabor, cero azúcar en práctico envase desechable.', '/img/desechable_sin.webp'),
    p(12, 'COCA-COLA ZERO', 'COCA-COLA ZERO AZÚCAR 12 X 500 ML.', '12 x 500 ml', 11400, 16, 'Cero azúcar en formato personal.'),
    p(13, 'COCA-COLA ZERO', 'COCA-COLA ZERO AZÚCAR LATA 6 X 350 ML.', '6 latas x 350 ml', 5400, 25, 'Cero azúcar en lata.'),

    // Coca-Cola Light / Sin Azúcar
    p(14, 'COCA-COLA LIGHT', 'COCA-COLA LIGHT SIN AZÚCAR DESECHABLE 6 X 1,5 LT.', '6 x 1,5 L desechable', 9900, 12, 'Sabor ligero y sin azúcar.'),
    p(15, 'COCA-COLA LIGHT', 'COCA-COLA LIGHT SIN AZÚCAR LATA 6 X 350 ML.', '6 latas x 350 ml', 5400, 20, 'Sabor ligero en lata.'),

    // Fanta
    p(5,  'FANTA', 'FANTA NARANJA RETORNABLE 8 X 3,0 LT.', '8 x 3,0 L retornable', 13500, 10, 'Delicioso y vibrante sabor a naranja en formato retornable.', '/img/fanta_re.jpg'),
    p(6,  'FANTA', 'FANTA NARANJA DESECHABLE 6 X 3,0 LT.', '6 x 3,0 L desechable', 11900, 12, 'Delicioso sabor a naranja en práctico envase desechable.', '/img/fanta_des.jpg'),
    p(16, 'FANTA', 'FANTA NARANJA 12 X 500 ML.', '12 x 500 ml', 10800, 15, 'Naranja en formato personal.'),
    p(17, 'FANTA', 'FANTA NARANJA LATA 6 X 350 ML.', '6 latas x 350 ml', 4900, 24, 'Naranja en lata.'),

    // Sprite
    p(7,  'SPRITE', 'SPRITE RETORNABLE 8 X 3,0 LT.', '8 x 3,0 L retornable', 13500, 10, 'Refrescante sabor lima-limón en formato retornable.', '/img/Sprite.jpg'),
    p(8,  'SPRITE', 'SPRITE DESECHABLE 6 X 3,0 LT.', '6 x 3,0 L desechable', 11900, 12, 'Refrescante sabor lima-limón en práctico envase desechable.', '/img/sprite_des.jpg'),
    p(18, 'SPRITE', 'SPRITE 12 X 500 ML.', '12 x 500 ml', 10800, 15, 'Lima-limón en formato personal.'),
    p(19, 'SPRITE', 'SPRITE LATA 6 X 350 ML.', '6 latas x 350 ml', 4900, 24, 'Lima-limón en lata.'),

    // Schweppes
    p(20, 'SCHWEPPES', 'SCHWEPPES GINGER ALE DESECHABLE 6 X 1,5 LT.', '6 x 1,5 L desechable', 10200, 10, 'Ginger ale burbujeante, ideal solo o para mezclar.'),
    p(21, 'SCHWEPPES', 'SCHWEPPES TÓNICA LATA 6 X 350 ML.', '6 latas x 350 ml', 5700, 18, 'Agua tónica de sabor amargo característico.'),

    // Powerade
    p(22, 'POWERADE', 'POWERADE MOUNTAIN BLAST 12 X 500 ML.', '12 x 500 ml', 12600, 14, 'Bebida isotónica para recuperar energía.'),
    p(23, 'POWERADE', 'POWERADE FRUTAS TROPICALES 12 X 500 ML.', '12 x 500 ml', 12600, 14, 'Bebida isotónica sabor frutas tropicales.'),

    // Kapo
    p(24, 'KAPO', 'KAPO NARANJA 12 X 200 ML.', '12 cajitas x 200 ml', 4800, 30, 'Jugo en cajita, perfecto para la colación.'),
    p(25, 'KAPO', 'KAPO PIÑA 12 X 200 ML.', '12 cajitas x 200 ml', 4800, 30, 'Jugo de piña en cajita.'),

    // Aguas
    p(26, 'AGUAS', 'AGUA MINERAL BENEDICTINO SIN GAS 6 X 1,5 LT.', '6 x 1,5 L', 5900, 20, 'Agua purificada sin gas.'),
    p(27, 'AGUAS', 'AGUA MINERAL VITAL CON GAS 12 X 500 ML.', '12 x 500 ml', 6600, 20, 'Agua mineral con gas en formato personal.'),
];

export const productoAguaPolvo = {
    id: 100,
    marca: 'AGUA EN POLVO',
    nombre: 'AGUA EN POLVO REFILL EXCLUSIVO 1 X 500 GR.',
    formato: '1 x 500 g',
    precio: 5000,
    stock: 8,
    img: '/img/AguaEnPolvo.jpeg',
    desc: 'Nuestro producto estrella. Solo tienes que añadir agua y... ¡listo! Tienes agua perfectamente hidratante. Ideal para campistas, astronautas o personas con mucho sentido del humor.',
    btnClass: 'btn-primary',
};

export const todosLosProductos = [...productos, productoAguaPolvo];

export const marcasDisponibles = ['TODAS', ...new Set(productos.map(prod => prod.marca))];
