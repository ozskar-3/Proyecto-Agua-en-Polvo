import { useState, useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Perfil() {
  const { usuario, actualizarPerfil } = useContext(AuthContext);
  const [form, setForm] = useState({
    nombre: usuario?.nombre || '',
    email: usuario?.email || '',
    passwordActual: '',
    passwordNueva: '',
  });
  const [mensaje, setMensaje] = useState(null);
  const [guardando, setGuardando] = useState(false);

  if (!usuario) return <Navigate to="/login" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGuardando(true);
    const resultado = await actualizarPerfil(form);
    setGuardando(false);
    if (resultado.ok) {
      setMensaje({ tipo: 'success', texto: 'Datos actualizados correctamente.' });
      setForm((f) => ({ ...f, passwordActual: '', passwordNueva: '' }));
    } else {
      setMensaje({ tipo: 'danger', texto: resultado.error });
    }
  };

  const cambiar = (campo) => (e) =>
    setForm({
      ...form,
      [campo]: campo === 'nombre' ? e.target.value.replace(/[0-9]/g, '') : e.target.value,
    });

  const inicial = (usuario.nombre || 'U').charAt(0).toUpperCase();

  return (
    <div className="container my-4 my-md-5">
      <div className="row justify-content-center">
        <section className="col-md-8 col-lg-6">
          <div className="card border-0 rounded-4 shadow-sm overflow-hidden bg-white text-start">
            {/* Cabecera visual del perfil */}
            <div
              className="p-4 text-white d-flex align-items-center gap-3"
              style={{ backgroundColor: '#0B0C0E' }}
            >
              <div
                className="rounded-circle d-flex align-items-center justify-content-center fw-bold fs-4 flex-shrink-0"
                style={{
                  width: '56px',
                  height: '56px',
                  backgroundColor: '#E4002B',
                }}
              >
                {inicial}
              </div>
              <div>
                <h2 className="h5 fw-bold mb-1 text-white">{usuario.nombre}</h2>
                <div className="d-flex align-items-center gap-2">
                  <span className="small text-white-50">{usuario.email}</span>
                  <span className="badge bg-danger rounded-pill text-uppercase">
                    {usuario.rol}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 p-md-5">
              {mensaje && (
                <div
                  className={`alert alert-${mensaje.tipo} py-2 px-3 small rounded-3`}
                  role="alert"
                >
                  {mensaje.texto}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <h3 className="h6 fw-bold text-uppercase text-muted mb-3">
                  Información Personal
                </h3>

                <div className="mb-3">
                  <label htmlFor="perfil-nombre" className="form-label small fw-semibold">
                    Nombre
                  </label>
                  <input
                    id="perfil-nombre"
                    type="text"
                    className="form-control rounded-3 py-2"
                    value={form.nombre}
                    onChange={cambiar('nombre')}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label htmlFor="perfil-email" className="form-label small fw-semibold">
                    Correo
                  </label>
                  <input
                    id="perfil-email"
                    type="email"
                    className="form-control rounded-3 py-2"
                    value={form.email}
                    onChange={cambiar('email')}
                    required
                  />
                </div>

                <fieldset className="bg-light border rounded-4 p-3 p-md-4 mb-4">
                  <legend className="float-none w-auto px-2 fs-6 fw-bold text-dark mb-2">
                    🔒 Cambiar contraseña (opcional)
                  </legend>

                  <div className="mb-3">
                    <label
                      htmlFor="perfil-pass-actual"
                      className="form-label small fw-semibold text-muted"
                    >
                      Contraseña actual
                    </label>
                    <input
                      id="perfil-pass-actual"
                      type="password"
                      className="form-control rounded-3"
                      value={form.passwordActual}
                      onChange={cambiar('passwordActual')}
                      required={form.passwordNueva.length > 0}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="perfil-pass-nueva"
                      className="form-label small fw-semibold text-muted"
                    >
                      Nueva contraseña (mínimo 14 caracteres)
                    </label>
                    <input
                      id="perfil-pass-nueva"
                      type="password"
                      className="form-control rounded-3"
                      value={form.passwordNueva}
                      onChange={cambiar('passwordNueva')}
                    />
                  </div>
                </fieldset>

                <button
                  type="submit"
                  className="btn btn-danger btn-pill w-100 py-2 fw-bold shadow-sm"
                  disabled={guardando}
                >
                  {guardando ? 'Guardando...' : 'Guardar cambios'}
                </button>
              </form>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}