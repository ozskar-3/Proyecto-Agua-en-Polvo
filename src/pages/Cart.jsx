import { useContext, useState } from 'react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { DESPACHO_GRATIS_DESDE } from '../data/envio';
import ProductoImagen from '../components/ProductoImagen';

export default function Cart() {
  const { carrito, eliminarDelCarrito, subtotal, descuento, totalPagar, setDescuento } =
    useContext(CartContext);
  const { usuario } = useContext(AuthContext);
  const [cupon, setCupon] = useState('');
  const [mensajeCupon, setMensajeCupon] = useState({ tipo: '', texto: '' });
  const navigate = useNavigate();

  const aplicarCupon = (e) => {
    e.preventDefault();
    if (!usuario) {
      setMensajeCupon({
        tipo: 'warning',
        texto: 'Los cupones son exclusivos para usuarios registrados. Inicia sesión para usarlo.',
      });
      return;
    }
    if (cupon.trim().toUpperCase() === 'DUOC2026') {
      setDescuento(0.2);
      setMensajeCupon({
        tipo: 'success',
        texto: '¡Cupón DUOC2026 aplicado! Tienes un 20% de descuento.',
      });
    } else {
      setMensajeCupon({
        tipo: 'danger',
        texto: 'Código de cupón no válido.',
      });
    }
  };

  const unidadesTotales = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const faltaEnvioGratis = Math.max(0, DESPACHO_GRATIS_DESDE - totalPagar);
  const progresoEnvio = Math.min(100, (totalPagar / DESPACHO_GRATIS_DESDE) * 100);

  return (
    <div className="container my-4 my-md-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h2 className="fw-bold mb-0 text-dark">Mi Carrito de Compras</h2>
          <p className="text-muted small mb-0">
            {unidadesTotales}{' '}
            {unidadesTotales === 1 ? 'producto seleccionado' : 'productos seleccionados'}
          </p>
        </div>
        <Link to="/" className="btn btn-outline-dark btn-pill btn-sm px-3 fw-semibold">
          ← Seguir comprando
        </Link>
      </div>

      {carrito.length === 0 ? (
        <div className="bg-white rounded-4 shadow-sm border p-5 text-center my-4">
          <div className="fs-1 mb-2">🛒</div>
          <h3 className="h4 fw-bold text-dark">Tu carrito está vacío</h3>
          <p className="text-muted small mb-4">
            Aún no has agregado bebidas ni productos a tu pedido.
          </p>
          <Link to="/" className="btn btn-danger btn-pill px-4 py-2 fw-bold">
            Explorar catálogo
          </Link>
        </div>
      ) : (
        <div className="row g-4">
          {/* Lista de productos */}
          <section className="col-lg-8">
            {/* Barra de progreso envío gratis */}
            <div className="bg-white rounded-4 shadow-sm border p-3 mb-3">
              <div className="d-flex justify-content-between align-items-center small mb-2">
                {faltaEnvioGratis === 0 ? (
                  <span className="fw-bold text-success">
                    🎉 ¡Tienes despacho GRATIS en tu pedido!
                  </span>
                ) : (
                  <span className="text-dark">
                    Agrega{' '}
                    <strong>${faltaEnvioGratis.toLocaleString('es-CL')}</strong> más para
                    obtener <strong>despacho GRATIS</strong>
                  </span>
                )}
                <span className="text-muted fw-semibold">{Math.round(progresoEnvio)}%</span>
              </div>
              <div className="progress rounded-pill" style={{ height: '8px' }}>
                <div
                  className={`progress-bar ${
                    faltaEnvioGratis === 0 ? 'bg-success' : 'bg-danger'
                  }`}
                  style={{ width: `${progresoEnvio}%`, transition: 'width 0.3s ease' }}
                ></div>
              </div>
            </div>

            {carrito.map((prod, index) => (
              <article
                className="card border-0 rounded-4 shadow-sm mb-3 overflow-hidden"
                key={index}
              >
                <div className="row g-0 align-items-center p-2 p-md-3">
                  <div className="col-4 col-sm-3 bg-light rounded-3">
                    <ProductoImagen producto={prod} alto={115} />
                  </div>

                  <div className="col-8 col-sm-6 px-3">
                    {prod.marca && (
                      <span
                        className="badge bg-light text-secondary border mb-1"
                        style={{ fontSize: '0.68rem' }}
                      >
                        {prod.marca}
                      </span>
                    )}
                    <h5 className="fw-bold text-dark mb-1" style={{ fontSize: '0.98rem' }}>
                      {prod.nombre}
                    </h5>
                    <p className="text-muted small mb-1">
                      Precio unitario: ${prod.precio.toLocaleString('es-CL')}
                    </p>
                    <span className="badge rounded-pill bg-dark-subtle text-dark px-3 py-1">
                      Cantidad: {prod.cantidad}
                    </span>
                  </div>

                  <div className="col-12 col-sm-3 text-sm-end mt-3 mt-sm-0 pt-2 pt-sm-0 border-top border-sm-0 d-flex d-sm-block justify-content-between align-items-center px-2">
                    <p className="fs-5 fw-bold text-dark mb-sm-2 mb-0">
                      ${(prod.precio * prod.cantidad).toLocaleString('es-CL')}
                    </p>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-pill btn-sm px-3"
                      onClick={() => eliminarDelCarrito(index)}
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>

          {/* Resumen lateral */}
          <section className="col-lg-4">
            <div
              className="card border-0 rounded-4 shadow-sm p-4 sticky-lg-top"
              style={{ top: '75px' }}
            >
              <h2 className="h5 fw-bold mb-3 text-dark">Resumen del Pedido</h2>

              <div className="d-flex justify-content-between text-muted small mb-2">
                <span>Subtotal ({unidadesTotales} unid.)</span>
                <span className="fw-semibold text-dark">
                  ${subtotal.toLocaleString('es-CL')}
                </span>
              </div>

              {descuento > 0 && (
                <div className="d-flex justify-content-between small mb-2 text-success fw-semibold">
                  <span>Descuento ({Math.round(descuento * 100)}%)</span>
                  <span>-${Math.round(subtotal * descuento).toLocaleString('es-CL')}</span>
                </div>
              )}

              <div className="d-flex justify-content-between text-muted small mb-3">
                <span>Envío estimado</span>
                <span className={faltaEnvioGratis === 0 ? 'text-success fw-bold' : ''}>
                  {faltaEnvioGratis === 0 ? 'Gratis' : 'Calculado al pagar'}
                </span>
              </div>

              <hr />

              <div className="d-flex justify-content-between align-items-center mb-4">
                <span className="fw-bold text-dark">Total a Pagar</span>
                <span className="fs-4 fw-bold text-dark">
                  ${Math.round(totalPagar).toLocaleString('es-CL')}
                </span>
              </div>

              {/* Cupón de descuento */}
              <form onSubmit={aplicarCupon} className="mb-3">
                <label className="form-label small fw-semibold text-muted mb-1">
                  ¿Tienes un código promocional?
                </label>
                <div className="input-group">
                  <input
                    type="text"
                    className="form-control rounded-start-pill ps-3"
                    placeholder="Ej: DUOC2026"
                    value={cupon}
                    onChange={(e) => setCupon(e.target.value)}
                    required
                  />
                  <button
                    type="submit"
                    className="btn btn-dark rounded-end-pill px-3 fw-semibold"
                  >
                    Aplicar
                  </button>
                </div>
              </form>

              {mensajeCupon.texto && (
                <div
                  className={`alert alert-${mensajeCupon.tipo} py-2 px-3 small rounded-3 mb-3`}
                  role="alert"
                >
                  {mensajeCupon.texto}
                </div>
              )}

              <button
                type="button"
                className="btn btn-danger btn-pill w-100 py-3 fw-bold shadow-sm"
                onClick={() => navigate('/checkout')}
              >
                Proceder al Pago →
              </button>

              <p className="text-center text-muted small mt-3 mb-0">
                🔒 Pago 100% seguro y protegido
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}