import { MARCAS } from '../data/productos';

// Muestra la foto del producto o, si no tiene, una etiqueta con los colores de la marca.
export default function ProductoImagen({ producto, alto = 190 }) {
  if (producto.img) {
    return (
      <div
        className="d-flex align-items-center justify-content-center"
        style={{ height: `${alto}px` }}
      >
        <img
          src={producto.img}
          className="p-2 img-fluid"
          alt={producto.nombre}
          style={{ maxHeight: `${alto - 16}px`, objectFit: 'contain' }}
        />
      </div>
    );
  }

  const estilo = MARCAS[producto.marca] || { color: '#E4002B', texto: '#fff' };
  return (
    <div
      role="img"
      aria-label={producto.nombre}
      className="m-2 rounded-3 d-flex flex-column align-items-center justify-content-center text-center fw-bold text-uppercase shadow-sm"
      style={{
        height: `${alto - 16}px`,
        background: `linear-gradient(135deg, ${estilo.color} 0%, #111827 100%)`,
        color: estilo.texto,
      }}
    >
      <span className="fs-6" style={{ letterSpacing: '1px' }}>
        {producto.marca}
      </span>
      <span className="badge bg-white text-dark mt-2">{producto.formato}</span>
    </div>
  );
}