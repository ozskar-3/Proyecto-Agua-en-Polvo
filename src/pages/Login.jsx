import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login, registrar } = useContext(AuthContext);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState({ nombre: '', email: '', password: '' });
  const [estadoLogin, setEstadoLogin] = useState({ tipo: '', mensaje: '' });
  const [estadoRegistro, setEstadoRegistro] = useState({ tipo: '', mensaje: '' });

  const handleLogin = async (e) => {
    e.preventDefault();
    setEstadoLogin({ tipo: '', mensaje: '' });

    const resultado = await login(loginForm.email, loginForm.password);
    if (resultado.ok) {
      setEstadoLogin({
        tipo: 'success',
        mensaje: `¡Bienvenido/a, ${resultado.usuario.nombre}! Redirigiendo...`,
      });
      setTimeout(() => navigate('/'), 600);
    } else {
      setEstadoLogin({
        tipo: 'danger',
        mensaje: resultado.error || 'No fue posible iniciar sesión.',
      });
    }
  };

  const handleRegistro = async (e) => {
    e.preventDefault();
    setEstadoRegistro({ tipo: '', mensaje: '' });

    const resultado = await registrar(regForm);
    if (!resultado.ok) {
      setEstadoRegistro({
        tipo: 'danger',
        mensaje: resultado.error || 'No se pudo completar el registro.',
      });
      return;
    }

    setEstadoRegistro({
      tipo: 'success',
      mensaje: 'Usuario creado con éxito. Ya puedes iniciar sesión.',
    });
    setRegForm({ nombre: '', email: '', password: '' });
  };

  return (
    <div className="container my-4 my-md-5">
      <div className="text-center mb-4">
        <h2 className="fw-bold text-dark mb-1">Mi Cuenta</h2>
        <p className="text-muted small mb-0">
          Inicia sesión o regístrate para acceder a cupones y beneficios exclusivos
        </p>
      </div>

      <div className="row g-4 justify-content-center">
        {/* Iniciar Sesión */}
        <section className="col-md-6 col-lg-5">
          <div className="card border-0 rounded-4 shadow-sm p-4 h-100 bg-white text-start">
            <span
              className="badge rounded-pill align-self-start mb-2 px-3 py-2"
              style={{ backgroundColor: '#fef2f2', color: '#E4002B' }}
            >
              Acceso clientes
            </span>
            <h3 className="h4 fw-bold text-dark mb-3">Iniciar Sesión</h3>

            {estadoLogin.mensaje && (
              <div
                className={`alert alert-${estadoLogin.tipo} py-2 px-3 small rounded-3`}
                role="alert"
              >
                {estadoLogin.mensaje}
              </div>
            )}

            <form onSubmit={handleLogin}>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  placeholder="ejemplo@correo.com"
                  aria-label="Correo"
                  className="form-control rounded-3 py-2"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold text-muted">
                  Contraseña
                </label>
                <input
                  type="password"
                  placeholder="Tu contraseña"
                  aria-label="Contraseña"
                  className="form-control rounded-3 py-2"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-danger btn-pill w-100 py-2 fw-bold shadow-sm"
              >
                Entrar
              </button>
            </form>
          </div>
        </section>

        {/* Crear Usuario */}
        <section className="col-md-6 col-lg-5">
          <div
            className="card border-0 rounded-4 shadow-sm p-4 h-100 text-white text-start"
            style={{ backgroundColor: '#0B0C0E' }}
          >
            <span className="badge bg-danger rounded-pill align-self-start mb-2 px-3 py-2">
              Nuevo usuario
            </span>
            <h3 className="h4 fw-bold text-white mb-1">Crear Usuario</h3>
            <p className="small text-white-50 mb-3">
              Los usuarios registrados pueden usar cupones de descuento en su carrito.
            </p>

            {estadoRegistro.mensaje && (
              <div
                className={`alert alert-${estadoRegistro.tipo} py-2 px-3 small rounded-3`}
                role="alert"
              >
                {estadoRegistro.mensaje}
              </div>
            )}

            <form onSubmit={handleRegistro}>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-white-50">
                  Nombre completo (sin números)
                </label>
                <input
                  type="text"
                  placeholder="Ej: Valentina Rojas"
                  aria-label="Nombre"
                  className="form-control rounded-3 py-2"
                  value={regForm.nombre}
                  onChange={(e) =>
                    setRegForm({ ...regForm, nombre: e.target.value.replace(/[0-9]/g, '') })
                  }
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold text-white-50">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  placeholder="ejemplo@correo.com"
                  aria-label="Correo de registro"
                  className="form-control rounded-3 py-2"
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold text-white-50">
                  Contraseña (mínimo 14 caracteres)
                </label>
                <input
                  type="password"
                  placeholder="Mínimo 14 caracteres"
                  aria-label="Contraseña de registro"
                  className="form-control rounded-3 py-2"
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-light btn-pill w-100 py-2 fw-bold text-dark"
              >
                Registrarse
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}