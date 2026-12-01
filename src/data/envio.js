// Comunas con despacho a domicilio y su costo
export const comunasDespacho = [
    'Santiago', 'Providencia', 'Ñuñoa', 'Las Condes', 'Vitacura', 'La Reina',
    'Macul', 'San Miguel', 'Estación Central', 'Maipú', 'La Florida', 'Puente Alto',
];

export const COSTO_DESPACHO = 2990;
export const DESPACHO_GRATIS_DESDE = 40000;

export const calcularEnvio = (modo, total) => {
    if (modo !== 'despacho') return 0;
    return total >= DESPACHO_GRATIS_DESDE ? 0 : COSTO_DESPACHO;
};
