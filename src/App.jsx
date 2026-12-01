import { useContext, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { CartProvider, CartContext } from './context/CartContext';
import Home from './pages/Home';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Checkout from './pages/Checkout';
import Sucursales from './pages/Sucursales';
import Perfil from './pages/Perfil';
import Admin from './pages/Admin';

function BarraUsuario() {
  const { usuario, esAdmin, logout } = useContext(AuthContext);
  const { carrito, setDescuento } = useContext(CartContext);
  const navigate = useNavigate();
  const unidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);

  const cerrarSesion = () => {
    logout();
    setDescuento(0);
    navigate('/');
  };

  return (
    <div className="d-flex flex-wrap gap-2 align-items-center">
      <Link to="/cart" className="btn btn-dark btn-sm btn-pill px-3 py-2 fw-semibold position-relative">
        🛒 Carrito
        {unidades > 0 && (
          <span className="badge rounded-pill bg-warning text-dark ms-2">
            {unidades}
          </span>
        )}
      </Link>
      {usuario ? (
        <>
          <Link to="/perfil" className="btn btn-light btn-sm btn-pill px-3 py-2 fw-semibold">
            👤 {usuario.nombre}
          </Link>
          {esAdmin && (
            <Link to="/admin" className="btn btn-warning btn-sm btn-pill px-3 py-2 fw-bold">
              Admin
            </Link>
          )}
          <button
            type="button"
            className="btn btn-outline-light btn-sm btn-pill px-3 py-2"
            onClick={cerrarSesion}
          >
            Salir
          </button>
        </>
      ) : (
        <Link to="/login" className="btn btn-light btn-sm btn-pill px-3 py-2 fw-bold text-dark">
          👤 Ingresar
        </Link>
      )}
    </div>
  );
}

function App() {
  const [busqueda, setBusqueda] = useState('');

  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="d-flex flex-column min-vh-100">
            {/* Encabezado Principal estilo Mi Coca-Cola.cl */}
            <header style={{ backgroundColor: '#E4002B' }} className="text-white py-3 shadow-sm">
              <div className="container d-flex flex-wrap align-items-center justify-content-between gap-3">
                <Link
                  to="/"
                  onClick={() => setBusqueda('')}
                  className="text-white text-decoration-none d-flex align-items-center gap-2"
                >
                  <span className="fw-bold fs-3 fst-italic" style={{ letterSpacing: '-0.8px' }}>
                    mi <span className="fw-extrabold">Refrescos</span>Express
                  </span>
                </Link>

                {/* Buscador central */}
                <div className="header-search order-3 order-lg-2 mx-auto">
                  <span className="text-muted">🔍</span>
                  <input
                    type="search"
                    placeholder="Busca algún producto, marca o formato..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                  />
                  {busqueda && (
                    <button
                      type="button"
                      className="btn btn-sm p-0 text-muted border-0"
                      onClick={() => setBusqueda('')}
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div className="order-2 order-lg-3">
                  <BarraUsuario />
                </div>
              </div>
            </header>

            {/* Sub-barra de Categorías en Negro */}
            <nav
              className="navbar navbar-expand-lg navbar-dark sticky-top py-2 shadow-sm"
              style={{ backgroundColor: '#0B0C0E' }}
            >
              <div className="container">
                <Link className="navbar-brand fw-bold small text-uppercase text-danger" to="/">
                  ● Catálogo
                </Link>
                <button
                  className="navbar-toggler"
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#navbarNav"
                >
                  <span className="navbar-toggler-icon"></span>
                </button>

                <div className="collapse navbar-collapse" id="navbarNav">
                  <ul className="navbar-nav gap-lg-4 me-auto">
                    <li className="nav-item">
                      <Link className="nav-link text-white fw-semibold small" to="/#coca-cola">
                        Bebidas y Refrescos
                      </Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link text-white fw-semibold small" to="/#agua-polvo">
                        Agua en Polvo
                      </Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link text-white fw-semibold small" to="/sucursales">
                        Sucursales
                      </Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link text-white fw-semibold small" to="/#contacto">
                        Contacto
                      </Link>
                    </li>
                  </ul>
                  <span className="d-none d-lg-inline text-white-50 small">
                    📍 Despacho rápido en V Región
                  </span>
                </div>
              </div>
            </nav>

            {/* Vistas / Rutas */}
            <main className="flex-grow-1">
              <Routes>
                <Route path="/" element={<Home busqueda={busqueda} />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/login" element={<Login />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/sucursales" element={<Sucursales />} />
                <Route path="/perfil" element={<Perfil />} />
                <Route path="/admin" element={<Admin />} />
              </Routes>
            </main>

            {/* Footer */}
            <footer
              className="text-white text-center py-4 mt-5"
              style={{ backgroundColor: '#0B0C0E' }}
            >
              <div className="container">
                <p className="mb-1 fw-semibold">
                  &copy; 2026 Refrescos Express - Proyecto Fullstack II
                </p>
                <p className="small text-white-50 mb-0">
                  Todos los derechos reservados.{' '}
                  <a href="#" className="text-white text-decoration-none">
                    Términos y condiciones
                  </a>{' '}
                  |{' '}
                  <a href="#" className="text-white text-decoration-none">
                    Política de Privacidad
                  </a>
                </p>
              </div>
            </footer>
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;