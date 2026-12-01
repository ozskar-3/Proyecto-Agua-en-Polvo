import { useContext, useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { productos, productoAguaPolvo, marcasDisponibles } from '../data/productos';
import ProductoImagen from '../components/ProductoImagen';

export default function Home({ busqueda = '' }) {
  const { carrito, agregarAlCarrito, stockDisponible } = useContext(CartContext);
  const location = useLocation();

  const [filtroMarca, setFiltroMarca] = useState('TODAS');
  const [toastMsg, setToastMsg] = useState('');
  const [productoModal, setProductoModal] = useState(null);

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const elemento = document.getElementById(id);
      if (elemento) {
        setTimeout(() => {
          if (elemento.scrollIntoView) {
            elemento.scrollIntoView({ behavior: 'smooth' });
          }
        }, 100);
      }
    }
  }, [location]);

  const [contacto, setContacto] = useState({ nombre: '', email: '', mensaje: '' });

  const handleSubmitContacto = (e) => {
    e.preventDefault();
    mostrarToast('✓ Mensaje enviado. Te responderemos pronto.');
    setContacto({ nombre: '', email: '', mensaje: '' });
  };

  const mostrarToast = (texto) => {
    setToastMsg(texto);
    setTimeout(() => {
      setToastMsg('');
    }, 2400);
  };

  const handleAgregar = (prod) => {
    agregarAlCarrito(prod);
    mostrarToast(`✓ ${prod.nombre} agregado al carrito`);
  };

  const cantidadEnCarrito = (id) => {
    const item = carrito.find((i) => i.id === id);
    return item ? item.cantidad : 0;
  };

  // Filtrar por marca y por texto del buscador
  const productosFiltrados = productos.filter((p) => {
    const coincideMarca = filtroMarca === 'TODAS' || p.marca === filtroMarca;
    const texto = busqueda.trim().toLowerCase();
    const coincideTexto =
      !texto ||
      p.nombre.toLowerCase().includes(texto) ||
      p.marca.toLowerCase().includes(texto) ||
      (p.desc && p.desc.toLowerCase().includes(texto));
    return coincideMarca && coincideTexto;
  });

  const stockAguaPolvo = stockDisponible(productoAguaPolvo.id);

  return (
    <div className="container my-4 my-md-5">
      {/* Banners Promocionales (ocultos si estás buscando algo específico) */}
      {!busqueda && (
        <div className="row g-3 mb-5">
          <div className="col-md-6">
            <div className="promo-card p-4 d-flex align-items-center justify-content-between shadow-sm h-100">
              <div>
                <span className="badge bg-danger mb-2">PACK AHORRO</span>
                <h3 className="h4 fw-bold mb-1">Retornables Familiares</h3>
                <p className="small text-white-50 mb-3">
                  Cuida el bolsillo y el planeta con formatos 3.0 L
                </p>
                <a href="#coca-cola" className="btn btn-danger btn-pill px-4 fw-bold btn-sm">
                  Ver packs
                </a>
              </div>
              <div className="fs-1 fw-bold text-white pe-2">3.0 L</div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="promo-card p-4 d-flex align-items-center justify-content-between shadow-sm h-100">
              <div>
                <span className="badge bg-light text-dark mb-2">EXCLUSIVO</span>
                <h3 className="h4 fw-bold mb-1">Agua en Polvo</h3>
                <p className="small text-white-50 mb-3">
                  Hidratación instantánea lista en segundos
                </p>
                <a href="#agua-polvo" className="btn btn-danger btn-pill px-4 fw-bold btn-sm">
                  Descubrir
                </a>
              </div>
              <div className="fs-1 fw-bold text-white pe-2">NEW</div>
            </div>
          </div>
        </div>
      )}

      {/* Sección Catálogo de Bebidas con Filtro por Marca */}
      <section id="coca-cola" className="mb-5">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
          <div>
            <h2 className="mb-0 fw-bold text-dark">Catálogo de Bebidas</h2>
            <p className="text-muted small mb-0">
              Mostrando {productosFiltrados.length} productos disponibles
            </p>
          </div>
          {busqueda && (
            <span className="badge bg-dark px-3 py-2 rounded-pill">
              Resultados para: "{busqueda}"
            </span>
          )}
        </div>

        <div className="row g-4">
          {/* APARTADO DE MARCAS */}
          <aside className="col-12 col-md-3">
          <div className="p-3 bg-white rounded-4 shadow-sm border sticky-md-top" style={{ top: '64px', zIndex: 10 }}>
              <h5
                className="fw-bold text-uppercase mb-3 text-muted border-bottom pb-2"
                style={{ letterSpacing: '1px', fontSize: '0.78rem' }}
              >
                Filtrar por Marca
              </h5>
              <ul className="list-unstyled mb-0">
                {marcasDisponibles.map((marca) => {
                  const activa = filtroMarca === marca;
                  return (
                    <li key={marca} className="mb-2">
                      <button
                        type="button"
                        className={`btn w-100 text-start fw-bold text-uppercase rounded-3 px-3 py-2 border-0 ${
                          activa ? 'text-white shadow-sm' : 'text-secondary bg-light'
                        }`}
                        style={{
                          fontSize: '0.82rem',
                          letterSpacing: '0.5px',
                          backgroundColor: activa ? '#E4002B' : undefined,
                          transition: 'all 0.2s ease',
                        }}
                        onClick={() => setFiltroMarca(marca)}
                      >
                        {activa ? '● ' : ''}
                        {marca}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          {/* GRILLA DE PRODUCTOS */}
          <div className="col-12 col-md-9">
            {productosFiltrados.length === 0 ? (
              <div className="bg-white rounded-4 p-5 text-center border shadow-sm">
                <p className="fs-5 fw-bold mb-1">No encontramos productos</p>
                <p className="text-muted small mb-3">
                  Prueba con otra marca o limpia el texto de búsqueda.
                </p>
                <button
                  type="button"
                  className="btn btn-dark btn-pill btn-sm px-4"
                  onClick={() => setFiltroMarca('TODAS')}
                >
                  Ver todos los productos
                </button>
              </div>
            ) : (
              <div className="row g-4">
                {productosFiltrados.map((prod) => {
                  const disponible = stockDisponible(prod.id);
                  const agotado = disponible <= 0;
                  const enCarro = cantidadEnCarrito(prod.id);

                  return (
                    <article className="col-12 col-sm-6 col-lg-4" key={prod.id}>
                      <div className="card h-100 shadow-sm bg-white product-card position-relative">
                        {enCarro > 0 && (
                          <span
                            className="badge rounded-pill bg-dark position-absolute top-0 end-0 m-2 shadow-sm"
                            style={{ zIndex: 2 }}
                          >
                            {enCarro} en carro
                          </span>
                        )}

                        <div
                          className="bg-light p-2"
                          style={{ cursor: 'pointer' }}
                          onClick={() => setProductoModal(prod)}
                          title="Ver detalle del producto"
                        >
                          <ProductoImagen producto={prod} />
                        </div>

                        <div className="card-body d-flex flex-column justify-content-between p-3">
                          <div>
                            <div className="d-flex justify-content-between align-items-center mb-2">
                              <span
                                className="badge bg-light text-secondary border"
                                style={{ fontSize: '0.68rem' }}
                              >
                                {prod.marca}
                              </span>
                              <button
                                type="button"
                                className="btn btn-link p-0 text-muted small text-decoration-none"
                                style={{ fontSize: '0.75rem' }}
                                onClick={() => setProductoModal(prod)}
                              >
                                Ver detalle →
                              </button>
                            </div>

                            <h3
                              className="card-title h6 fw-bold text-dark mb-1"
                              style={{ fontSize: '0.92rem', cursor: 'pointer' }}
                              onClick={() => setProductoModal(prod)}
                            >
                              {prod.nombre}
                            </h3>
                            <p
                              className="card-text small text-muted mb-2"
                              style={{ fontSize: '0.8rem' }}
                            >
                              {prod.desc}
                            </p>
                          </div>

                          <div className="mt-2 pt-2 border-top">
                            <div className="d-flex align-items-center justify-content-between mb-2">
                              <span className="fs-5 fw-bold text-dark">
                                ${prod.precio.toLocaleString('es-CL')}
                              </span>
                              <span
                                className={`small fw-semibold ${
                                  agotado ? 'text-danger' : 'text-success'
                                }`}
                              >
                                {agotado ? 'Agotado' : `${disponible} disp.`}
                              </span>
                            </div>
                            <button
                              type="button"
                              className="btn btn-danger btn-pill w-100 fw-bold btn-sm py-2"
                              onClick={() => handleAgregar(prod)}
                              disabled={agotado}
                            >
                              {agotado ? 'Sin stock' : '+ Agregar'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Sección Agua en Polvo */}
      <section id="agua-polvo" className="my-5">
        <div className="bg-white rounded-4 shadow-sm border p-4 p-md-5">
          <div className="row align-items-center g-4">
            <div className="col-md-6">
              <article>
                <span className="badge bg-danger mb-2">NOVEDAD EXCLUSIVA</span>
                <h2 className="h3 fw-bold text-dark mb-3">{productoAguaPolvo.nombre}</h2>
                <p className="text-muted mb-3">{productoAguaPolvo.desc}</p>
                <div className="d-flex align-items-center gap-3 mb-4">
                  <span className="fs-3 fw-bold text-dark">
                    ${productoAguaPolvo.precio.toLocaleString('es-CL')}
                  </span>
                  <span
                    className={`badge rounded-pill ${
                      stockAguaPolvo > 0 ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'
                    }`}
                  >
                    {stockAguaPolvo > 0 ? `${stockAguaPolvo} unidades disponibles` : 'Sin stock'}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-danger btn-pill btn-lg px-5 fw-bold"
                  onClick={() => handleAgregar(productoAguaPolvo)}
                  disabled={stockAguaPolvo <= 0}
                >
                  {stockAguaPolvo > 0 ? 'Agregar al carrito' : 'Agotado'}
                </button>
              </article>
            </div>
            <div className="col-md-6 text-center">
              <img
                id="AguaEnPolvo"
                src={productoAguaPolvo.img}
                className="img-fluid rounded-4 shadow-sm"
                alt="Agua en Polvo"
                style={{ maxHeight: '300px', objectFit: 'contain' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Formulario de Contacto */}
      <section id="contacto" className="my-5">
        <h2 className="text-center mb-4 fw-bold">Contáctanos para Pedidos Especiales</h2>
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6">
            <form
              className="bg-white p-4 p-md-5 rounded-4 shadow-sm border"
              onSubmit={handleSubmitContacto}
            >
              <div className="mb-3">
                <label htmlFor="nombre" className="form-label fw-semibold small">
                  Nombre Completo
                </label>
                <input
                  type="text"
                  className="form-control rounded-3"
                  id="nombre"
                  placeholder="Ej: Juan Pérez"
                  value={contacto.nombre}
                  onChange={(e) => setContacto({ ...contacto, nombre: e.target.value })}
                  required
                />
              </div>
              <div className="mb-3">
                <label htmlFor="email" className="form-label fw-semibold small">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  className="form-control rounded-3"
                  id="email"
                  placeholder="ejemplo@correo.com"
                  value={contacto.email}
                  onChange={(e) => setContacto({ ...contacto, email: e.target.value })}
                  required
                />
              </div>
              <div className="mb-4">
                <label htmlFor="mensaje" className="form-label fw-semibold small">
                  Mensaje o Sugerencia
                </label>
                <textarea
                  className="form-control rounded-3"
                  id="mensaje"
                  rows="3"
                  placeholder="Escribe aquí tu consulta..."
                  value={contacto.mensaje}
                  onChange={(e) => setContacto({ ...contacto, mensaje: e.target.value })}
                  required
                ></textarea>
              </div>
              <button type="submit" className="btn btn-dark btn-pill w-100 fw-bold py-2">
                Enviar Consulta
              </button>
            </form>
          </div>
        </div>
      </section>

      <div className="text-center my-4">
        <a
          href="/coverage/index.html"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline-secondary btn-pill btn-sm px-4"
        >
          Ver Reporte de Cobertura de Pruebas
        </a>
      </div>

      {/* Modal de Vista Rápida del Producto */}
      {productoModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}
          onClick={() => setProductoModal(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
              <div className="modal-header border-0 pb-0">
                <span className="badge bg-danger">{productoModal.marca}</span>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setProductoModal(null)}
                ></button>
              </div>
              <div className="modal-body text-center px-4 pb-4">
                <ProductoImagen producto={productoModal} alto={220} />
                <h4 className="fw-bold mt-3">{productoModal.nombre}</h4>
                <p className="text-muted small">{productoModal.desc}</p>
                <p className="fs-3 fw-bold text-dark my-3">
                  ${productoModal.precio.toLocaleString('es-CL')}
                </p>
                <button
                  type="button"
                  className="btn btn-danger btn-pill w-100 py-2 fw-bold"
                  disabled={stockDisponible(productoModal.id) <= 0}
                  onClick={() => {
                    handleAgregar(productoModal);
                    setProductoModal(null);
                  }}
                >
                  {stockDisponible(productoModal.id) <= 0
                    ? 'Sin stock disponible'
                    : 'Agregar al carrito'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notificación flotante tipo App */}
      {toastMsg && (
        <div className="app-toast">
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}