import { useState, useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { useNavigate, Link } from 'react-router-dom';
import {
  esNombreValido,
  esTarjetaValida,
  esFechaValida,
  esCvvValido,
  esDireccionValida,
} from '../utils/validation';
import {
  comunasDespacho,
  calcularEnvio,
  COSTO_DESPACHO,
  DESPACHO_GRATIS_DESDE,
} from '../data/envio';
import { sucursales } from '../data/sucursales';

const clp = (monto) => `$${Math.round(monto).toLocaleString('es-CL')}`;

export default function Checkout() {
  const { carrito, subtotal, descuento, totalPagar, confirmarCompra } = useContext(CartContext);
  const navigate = useNavigate();

  const [pago, setPago] = useState({ tipo: '', nombre: '', numero: '', exp: '', cvv: '' });
  const [entrega, setEntrega] = useState({
    modo: 'despacho',
    direccion: '',
    depto: '',
    comuna: '',
    sucursal: '',
  });
  const [errorForm, setErrorForm] = useState('');
  const [compraExitosa, setCompraExitosa] = useState(null);

  const costoEnvio = calcularEnvio(entrega.modo, totalPagar);
  const totalFinal = totalPagar + costoEnvio;

  const handleFormatoTarjeta = (valor) => {
    const num = valor.replace(/\D/g, '').substring(0, 16);
    const bloques = num.match(/.{1,4}/g);
    return bloques ? bloques.join('-') : '';
  };

  const handleFormatoExp = (valor) => {
    const exp = valor.replace(/\D/g, '').substring(0, 4);
    return exp.length > 2 ? `${exp.substring(0, 2)}/${exp.substring(2)}` : exp;
  };

  const detectarFranquicia = (numero) => {
    const limpio = numero.replace(/\D/g, '');
    if (limpio.startsWith('4')) return 'VISA';
    if (/^5[1-5]/.test(limpio)) return 'MASTERCARD';
    return 'CARD';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorForm('');

    if (carrito.length === 0) return setErrorForm('Tu carrito está vacío.');

    if (entrega.modo === 'despacho') {
      if (!esDireccionValida(entrega.direccion))
        return setErrorForm('Dirección inválida (indica calle y número).');
      if (!comunasDespacho.includes(entrega.comuna))
        return setErrorForm('Selecciona una comuna de despacho.');
    } else if (!sucursales.some((s) => s.id === entrega.sucursal)) {
      return setErrorForm('Selecciona la sucursal de retiro.');
    }

    if (!pago.tipo) return setErrorForm('Selecciona un método de pago (Crédito o Débito).');
    if (!esNombreValido(pago.nombre)) return setErrorForm('Nombre del titular inválido.');
    if (!esTarjetaValida(pago.numero))
      return setErrorForm('Número de tarjeta inválido (debe tener 16 dígitos).');
    if (!esFechaValida(pago.exp))
      return setErrorForm('Fecha de expiración inválida o vencida (MM/AA).');
    if (!esCvvValido(pago.cvv)) return setErrorForm('Código CVV inválido (3 dígitos).');

    const destino =
      entrega.modo === 'despacho'
        ? `Despacharemos tu pedido a ${entrega.direccion}${
            entrega.depto ? `, ${entrega.depto}` : ''
          }, ${entrega.comuna}.`
        : `Puedes retirar tu pedido en ${
            sucursales.find((s) => s.id === entrega.sucursal).nombre
          }.`;

    const ordenId = `RE-${Math.floor(100000 + Math.random() * 900000)}`;
    setCompraExitosa({
      ordenId,
      destino,
      total: totalFinal,
      ultimosDigitos: pago.numero.slice(-4),
    });
    confirmarCompra();
  };

  // Pantalla de comprobante al finalizar compra
  if (compraExitosa) {
    return (
      <div className="container my-5">
        <div className="row justify-content-center">
          <div className="col-md-7 col-lg-6">
            <div className="bg-white rounded-4 shadow-sm border p-4 p-md-5 text-center">
              <div
                className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle bg-success text-white fw-bold fs-2"
                style={{ width: '68px', height: '68px' }}
              >
                ✓
              </div>
              <span className="badge bg-success-subtle text-success rounded-pill px-3 py-2 mb-2">
                ORDEN #{compraExitosa.ordenId}
              </span>
              <h2 className="fw-bold text-dark mb-2">¡Pago realizado con éxito!</h2>
              <p className="text-muted mb-4">{compraExitosa.destino}</p>

              <div className="bg-light rounded-3 p-3 text-start small mb-4">
                <div className="d-flex justify-content-between mb-1">
                  <span className="text-muted">Método de pago:</span>
                  <span className="fw-semibold">
                    Tarjeta terminada en •••• {compraExitosa.ultimosDigitos}
                  </span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-muted">Total pagado:</span>
                  <span className="fw-bold text-dark">{clp(compraExitosa.total)}</span>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-danger btn-pill px-5 py-2 fw-bold"
                onClick={() => navigate('/')}
              >
                Volver al catálogo
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (carrito.length === 0) {
    return (
      <div className="container my-5 text-center">
        <p className="text-muted">Tu carrito está vacío.</p>
        <Link to="/" className="btn btn-danger btn-pill px-4">
          Volver al catálogo
        </Link>
      </div>
    );
  }

  const numeroVisual = pago.numero
    ? pago.numero.replace(/-/g, ' ')
    : '•••• •••• •••• ••••';

  return (
    <div className="container my-4 my-md-5">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h2 className="fw-bold mb-0 text-dark">Finalizar Compra</h2>
          <p className="text-muted small mb-0">Completa los datos de entrega y pago seguro</p>
        </div>
        <Link to="/cart" className="btn btn-outline-dark btn-pill btn-sm px-3">
          ← Volver al carrito
        </Link>
      </div>

      {errorForm && (
        <div className="alert alert-danger rounded-4 shadow-sm mb-4 fw-semibold" role="alert">
          ⚠️ {errorForm}
        </div>
      )}

      <form onSubmit={handleSubmit} className="row g-4 justify-content-center text-start">
        <section className="col-lg-7">
          {/* Bloque 1: Entrega */}
          <div className="card border-0 rounded-4 shadow-sm p-4 mb-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="badge rounded-circle bg-dark p-2">1</span>
              <h2 className="h5 fw-bold mb-0">Método de Entrega</h2>
            </div>

            <div className="row g-2 mb-4">
              <div className="col-6">
                <button
                  type="button"
                  onClick={() => setEntrega({ ...entrega, modo: 'despacho' })}
                  className={`w-100 p-3 rounded-3 border text-start transition ${
                    entrega.modo === 'despacho'
                      ? 'border-danger bg-danger-subtle text-dark fw-bold'
                      : 'bg-light text-secondary'
                  }`}
                >
                  <div>🚚 Despacho a domicilio</div>
                  <small className="fw-normal text-muted">
                    {totalPagar >= DESPACHO_GRATIS_DESDE ? 'Gratis' : clp(COSTO_DESPACHO)}
                  </small>
                </button>
              </div>
              <div className="col-6">
                <button
                  type="button"
                  onClick={() => setEntrega({ ...entrega, modo: 'retiro' })}
                  className={`w-100 p-3 rounded-3 border text-start transition ${
                    entrega.modo === 'retiro'
                      ? 'border-danger bg-danger-subtle text-dark fw-bold'
                      : 'bg-light text-secondary'
                  }`}
                >
                  <div>🏪 Retiro en tienda</div>
                  <small className="fw-normal text-success">Gratis</small>
                </button>
              </div>
            </div>

            {entrega.modo === 'despacho' ? (
              <>
                <div className="mb-3">
                  <label htmlFor="direccion" className="form-label small fw-semibold">
                    Dirección (calle y número)
                  </label>
                  <input
                    id="direccion"
                    type="text"
                    className="form-control rounded-3"
                    placeholder="Ej: Av. Providencia 1234"
                    value={entrega.direccion}
                    onChange={(e) => setEntrega({ ...entrega, direccion: e.target.value })}
                    required
                  />
                </div>
                <div className="row g-3">
                  <div className="col-sm-5">
                    <label htmlFor="depto" className="form-label small fw-semibold">
                      Depto / casa (opcional)
                    </label>
                    <input
                      id="depto"
                      type="text"
                      className="form-control rounded-3"
                      placeholder="Ej: Depto 501"
                      value={entrega.depto}
                      onChange={(e) => setEntrega({ ...entrega, depto: e.target.value })}
                    />
                  </div>
                  <div className="col-sm-7">
                    <label htmlFor="comuna" className="form-label small fw-semibold">
                      Comuna
                    </label>
                    <select
                      id="comuna"
                      className="form-select rounded-3"
                      value={entrega.comuna}
                      onChange={(e) => setEntrega({ ...entrega, comuna: e.target.value })}
                      required
                    >
                      <option value="">Selecciona una comuna</option>
                      {comunasDespacho.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <p className="small text-muted mt-3 mb-0">
                  Despacho {clp(COSTO_DESPACHO)}. Gratis en compras desde{' '}
                  {clp(DESPACHO_GRATIS_DESDE)}.
                </p>
              </>
            ) : (
              <>
                <label htmlFor="sucursal" className="form-label small fw-semibold">
                  Sucursal de retiro
                </label>
                <select
                  id="sucursal"
                  className="form-select rounded-3"
                  value={entrega.sucursal}
                  onChange={(e) => setEntrega({ ...entrega, sucursal: e.target.value })}
                  required
                >
                  <option value="">Selecciona una sucursal</option>
                  {sucursales.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nombre} - {s.direccion}
                    </option>
                  ))}
                </select>
                <p className="small mt-2 mb-0">
                  <Link to="/sucursales" className="text-danger text-decoration-none fw-semibold">
                    Ver horarios y direcciones de sucursales →
                  </Link>
                </p>
              </>
            )}
          </div>

          {/* Bloque 2: Pago con Tarjeta Interactiva */}
          <div className="card border-0 rounded-4 shadow-sm p-4">
            <div className="d-flex align-items-center gap-2 mb-4">
              <span className="badge rounded-circle bg-dark p-2">2</span>
              <h2 className="h5 fw-bold mb-0">Detalles de Pago</h2>
            </div>

            {/* Vista previa de tarjeta bancaria en vivo */}
            <div
              className="mx-auto mb-4 p-4 text-white shadow"
              style={{
                maxWidth: '380px',
                borderRadius: '18px',
                background:
                  pago.tipo === 'debito'
                    ? 'linear-gradient(135deg, #1f2937 0%, #0b0c0e 100%)'
                    : 'linear-gradient(135deg, #e4002b 0%, #111827 95%)',
                minHeight: '205px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div className="d-flex justify-content-between align-items-center">
                <span className="badge bg-white bg-opacity-25 text-white text-uppercase">
                  {pago.tipo ? `Tarjeta de ${pago.tipo}` : 'Refrescos Pay'}
                </span>
                <span className="fw-bold fst-italic fs-5">
                  {detectarFranquicia(pago.numero)}
                </span>
              </div>

              {/* Chip metálico */}
              <div
                className="my-2 rounded-2"
                style={{
                  width: '44px',
                  height: '32px',
                  background: 'linear-gradient(135deg, #fde68a 0%, #d97706 100%)',
                }}
              ></div>

              <div
                className="fs-5 fw-bold"
                style={{ letterSpacing: '2px', fontFamily: 'monospace' }}
              >
                {numeroVisual}
              </div>

              <div className="d-flex justify-content-between align-items-end small mt-2">
                <div>
                  <div className="text-white-50" style={{ fontSize: '0.65rem' }}>
                    TITULAR
                  </div>
                  <div className="text-uppercase fw-semibold">
                    {pago.nombre || 'NOMBRE APELLIDO'}
                  </div>
                </div>
                <div className="text-end">
                  <div className="text-white-50" style={{ fontSize: '0.65rem' }}>
                    VENCE
                  </div>
                  <div className="fw-semibold">{pago.exp || 'MM/AA'}</div>
                </div>
              </div>
            </div>

            {/* Selector Crédito / Débito */}
            <div className="row g-2 mb-3">
              <div className="col-6">
                <button
                  type="button"
                  onClick={() => setPago({ ...pago, tipo: 'credito' })}
                  className={`btn w-100 rounded-3 py-2 fw-semibold border ${
                    pago.tipo === 'credito'
                      ? 'btn-dark text-white'
                      : 'btn-light text-secondary'
                  }`}
                >
                  💳 Tarjeta de Crédito
                </button>
              </div>
              <div className="col-6">
                <button
                  type="button"
                  onClick={() => setPago({ ...pago, tipo: 'debito' })}
                  className={`btn w-100 rounded-3 py-2 fw-semibold border ${
                    pago.tipo === 'debito'
                      ? 'btn-dark text-white'
                      : 'btn-light text-secondary'
                  }`}
                >
                  🏧 Tarjeta de Débito
                </button>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Nombre del titular</label>
              <input
                type="text"
                placeholder="Como aparece en la tarjeta"
                aria-label="Nombre titular"
                className="form-control rounded-3"
                value={pago.nombre}
                onChange={(e) =>
                  setPago({ ...pago, nombre: e.target.value.replace(/[0-9]/g, '') })
                }
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Número de tarjeta</label>
              <input
                type="text"
                placeholder="1111-2222-3333-4444"
                aria-label="Número de tarjeta"
                className="form-control rounded-3"
                value={pago.numero}
                onChange={(e) =>
                  setPago({ ...pago, numero: handleFormatoTarjeta(e.target.value) })
                }
                required
              />
            </div>

            <div className="row g-3">
              <div className="col-6">
                <label className="form-label small fw-semibold">Expiración</label>
                <input
                  type="text"
                  placeholder="MM/AA"
                  aria-label="Expiración"
                  className="form-control rounded-3"
                  value={pago.exp}
                  onChange={(e) =>
                    setPago({ ...pago, exp: handleFormatoExp(e.target.value) })
                  }
                  required
                />
              </div>
              <div className="col-6">
                <label className="form-label small fw-semibold">Código CVV</label>
                <input
                  type="password"
                  placeholder="123"
                  aria-label="CVV"
                  className="form-control rounded-3"
                  value={pago.cvv}
                  onChange={(e) =>
                    setPago({
                      ...pago,
                      cvv: e.target.value.replace(/\D/g, '').substring(0, 3),
                    })
                  }
                  required
                />
              </div>
            </div>
          </div>
        </section>

        {/* Resumen lateral */}
        <aside className="col-lg-4">
          <div
            className="card border-0 rounded-4 shadow-sm p-4 sticky-lg-top"
            style={{ top: '75px' }}
          >
            <h2 className="h5 fw-bold mb-3 text-dark">Resumen de Compra</h2>

            <div className="mb-3" style={{ maxHeight: '180px', overflowY: 'auto' }}>
              {carrito.map((item, idx) => (
                <div
                  key={idx}
                  className="d-flex justify-content-between align-items-center small py-1 border-bottom"
                >
                  <span className="text-truncate pe-2" style={{ maxWidth: '70%' }}>
                    <strong>{item.cantidad}x</strong> {item.nombre}
                  </span>
                  <span className="fw-semibold">
                    {clp(item.precio * item.cantidad)}
                  </span>
                </div>
              ))}
            </div>

            <div className="d-flex justify-content-between small text-muted mb-2">
              <span>Subtotal</span>
              <span className="text-dark fw-semibold">{clp(subtotal)}</span>
            </div>

            {descuento > 0 && (
              <div className="d-flex justify-content-between small mb-2 text-success fw-semibold">
                <span>Descuento ({Math.round(descuento * 100)}%)</span>
                <span>-{clp(subtotal * descuento)}</span>
              </div>
            )}

            <div className="d-flex justify-content-between small text-muted mb-3">
              <span>{entrega.modo === 'despacho' ? 'Despacho' : 'Retiro en tienda'}</span>
              <span className={costoEnvio === 0 ? 'text-success fw-bold' : 'text-dark'}>
                {costoEnvio === 0 ? 'Gratis' : clp(costoEnvio)}
              </span>
            </div>

            <hr />

            <div className="d-flex justify-content-between align-items-center mb-4">
              <span className="fw-bold text-dark">Total Final</span>
              <span className="fs-4 fw-bold text-dark">{clp(totalFinal)}</span>
            </div>

            <button
              type="submit"
              className="btn btn-danger btn-pill w-100 py-3 fw-bold shadow-sm"
            >
              Confirmar Pago de {clp(totalFinal)}
            </button>

            <p className="text-center text-muted small mt-3 mb-0">
              🔒 Transacción encriptada SSL
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}