import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const PAISES_TELEFONO = [
  { codigo: '+56', etiqueta: '🇨🇱 +56', nombre: 'Chile', maxDigitos: 9, ejemplo: '912341234' },
  { codigo: '+86', etiqueta: '🇨🇳 +86', nombre: 'China', maxDigitos: 11, ejemplo: '13800138000' },
  { codigo: '+52', etiqueta: '🇲🇽 +52', nombre: 'México', maxDigitos: 10, ejemplo: '5512345678' },
  { codigo: '+54', etiqueta: '🇦🇷 +54', nombre: 'Argentina', maxDigitos: 10, ejemplo: '1123456789' },
  { codigo: '+57', etiqueta: '🇨🇴 +57', nombre: 'Colombia', maxDigitos: 10, ejemplo: '3001234567' },
  { codigo: '+51', etiqueta: '🇵🇪 +51', nombre: 'Perú', maxDigitos: 9, ejemplo: '912345678' },
  { codigo: '+598', etiqueta: '🇺🇾 +598', nombre: 'Uruguay', maxDigitos: 8, ejemplo: '91234567' },
  { codigo: '+1', etiqueta: '🇺🇸 +1', nombre: 'EE. UU. / Canadá', maxDigitos: 10, ejemplo: '5551234567' },
  { codigo: '+34', etiqueta: '🇪🇸 +34', nombre: 'España', maxDigitos: 9, ejemplo: '612345678' },
];

export default function Login() {
  const navigate = useNavigate();
  const { login, registrar } = useContext(AuthContext);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [codigoPais, setCodigoPais] = useState('+56');
  const [telefonoNumero, setTelefonoNumero] = useState('');
  const [regForm, setRegForm] = useState({
    nombre: '',
    email: '',
    password: '',
    direccion: '',
  });
  const [estadoLogin, setEstadoLogin] = useState({ tipo: '', mensaje: '' });
  const [estadoRegistro, setEstadoRegistro] = useState({ tipo: '', mensaje: '' });

  const paisActual =
    PAISES_TELEFONO.find((p) => p.codigo === codigoPais) || PAISES_TELEFONO[0];

  const handleCambiarPais = (e) => {
    const nuevoCodigo = e.target.value;
    const nuevoPais =
      PAISES_TELEFONO.find((p) => p.codigo === nuevoCodigo) || PAISES_TELEFONO[0];
    setCodigoPais(nuevoCodigo);
    setTelefonoNumero((prev) => prev.slice(0, nuevoPais.maxDigitos));
  };

  const handleCambiarTelefono = (e) => {
    const soloDigitos = e.target.value.replace(/\D/g, '').slice(0, paisActual.maxDigitos);
    setTelefonoNumero(soloDigitos);
  };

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

    if (telefonoNumero && telefonoNumero.length !== paisActual.maxDigitos) {
      setEstadoRegistro({
        tipo: 'danger',
        mensaje: `Para ${paisActual.nombre} (${paisActual.codigo}) el número debe tener ${paisActual.maxDigitos} dígitos.`,
      });
      return;
    }

    const telefonoCompleto = telefonoNumero ? `${codigoPais}${telefonoNumero}` : '';

    const resultado = await registrar({
      ...regForm,
      telefono: telefonoCompleto,
    });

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
    setRegForm({ nombre: '', email: '', password: '', direccion: '' });
    setCodigoPais('+56');
    setTelefonoNumero('');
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
                <label className="form-label small fw-semibold text-muted">Contraseña</label>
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

              <div className="mb-3">
                <label className="form-label small fw-semibold text-white-50">
                  Teléfono ({paisActual.nombre}: {paisActual.maxDigitos} dígitos)
                </label>
                <div className="input-group">
                  <select
                    aria-label="Código de país"
                    className="form-select rounded-start-3 py-2"
                    style={{ maxWidth: '115px' }}
                    value={codigoPais}
                    onChange={handleCambiarPais}
                  >
                    {PAISES_TELEFONO.map((item) => (
                      <option key={item.codigo} value={item.codigo}>
                        {item.etiqueta}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={paisActual.maxDigitos}
                    placeholder={paisActual.ejemplo}
                    aria-label="Número de teléfono"
                    className="form-control rounded-end-3 py-2"
                    value={telefonoNumero}
                    onChange={handleCambiarTelefono}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold text-white-50">Dirección</label>
                <input
                  type="text"
                  placeholder="Av. Libertad 123, Viña del Mar"
                  aria-label="Dirección"
                  className="form-control rounded-3 py-2"
                  value={regForm.direccion}
                  onChange={(e) => setRegForm({ ...regForm, direccion: e.target.value })}
                />
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold text-white-50">
                  Contraseña (mínimo 6 caracteres)
                </label>
                <input
                  type="password"
                  placeholder="Mínimo 6 caracteres"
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