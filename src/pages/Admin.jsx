import { useState, useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

function FilaUsuario({ u, esYo, onGuardar, onEliminar }) {
  const [editando, setEditando] = useState(false);
  const [form, setForm] = useState({ nombre: u.nombre, email: u.email, rol: u.rol });

  const guardar = () => {
    if (onGuardar(u.id, form)) setEditando(false);
  };

  if (!editando) {
    return (
      <tr>
        <td className="ps-4 fw-semibold text-dark">
          {u.nombre}
          {esYo && (
            <span className="badge rounded-pill bg-dark text-white ms-2">Tú</span>
          )}
        </td>
        <td className="text-muted">{u.email}</td>
        <td>
          <span
            className={`badge rounded-pill px-3 py-1 text-uppercase ${
              u.rol === 'admin' ? 'bg-danger' : 'bg-secondary'
            }`}
          >
            {u.rol}
          </span>
        </td>
        <td className="text-end text-nowrap pe-4">
          <button
            type="button"
            className="btn btn-outline-dark btn-pill btn-sm px-3 me-2"
            onClick={() => {
              setForm({ nombre: u.nombre, email: u.email, rol: u.rol });
              setEditando(true);
            }}
          >
            Editar
          </button>
          <button
            type="button"
            className="btn btn-outline-danger btn-pill btn-sm px-3"
            onClick={() => onEliminar(u)}
            disabled={esYo}
          >
            Eliminar
          </button>
        </td>
      </tr>
    );
  }

  return (
    <tr className="table-light">
      <td className="ps-4">
        <input
          aria-label="Nombre"
          className="form-control form-control-sm rounded-3"
          value={form.nombre}
          onChange={(e) =>
            setForm({ ...form, nombre: e.target.value.replace(/[0-9]/g, '') })
          }
        />
      </td>
      <td>
        <input
          aria-label="Correo"
          type="email"
          className="form-control form-control-sm rounded-3"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
      </td>
      <td>
        <select
          aria-label="Rol"
          className="form-select form-select-sm rounded-3"
          value={form.rol}
          onChange={(e) => setForm({ ...form, rol: e.target.value })}
          disabled={esYo}
        >
          <option value="cliente">Cliente</option>
          <option value="admin">Admin</option>
        </select>
      </td>
      <td className="text-end text-nowrap pe-4">
        <button
          type="button"
          className="btn btn-success btn-pill btn-sm px-3 me-2 fw-semibold"
          onClick={guardar}
        >
          Guardar
        </button>
        <button
          type="button"
          className="btn btn-outline-secondary btn-pill btn-sm px-3"
          onClick={() => setEditando(false)}
        >
          Cancelar
        </button>
      </td>
    </tr>
  );
}

export default function Admin() {
  const { usuario, esAdmin, usuarios, actualizarUsuario, eliminarUsuario } =
    useContext(AuthContext);
  const [mensaje, setMensaje] = useState(null);

  if (!usuario) return <Navigate to="/login" replace />;
  if (!esAdmin) {
    return (
      <div className="container my-5">
        <div className="alert alert-danger rounded-4 text-center shadow-sm">
          Acceso restringido: solo para administradores.
        </div>
      </div>
    );
  }

  const onGuardar = (id, datos) => {
    const r = actualizarUsuario(id, datos);
    setMensaje(
      r.ok
        ? { tipo: 'success', texto: 'Usuario actualizado.' }
        : { tipo: 'danger', texto: r.error }
    );
    return r.ok;
  };

  const onEliminar = (u) => {
    if (!window.confirm(`¿Eliminar al usuario ${u.nombre} (${u.email})?`)) return;
    const r = eliminarUsuario(u.id);
    setMensaje(
      r.ok
        ? { tipo: 'success', texto: 'Usuario eliminado.' }
        : { tipo: 'danger', texto: r.error }
    );
  };

  const totalAdmins = usuarios.filter((u) => u.rol === 'admin').length;
  const totalClientes = usuarios.length - totalAdmins;

  return (
    <div className="container my-4 my-md-5 text-start">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
        <div>
          <span className="badge bg-danger rounded-pill px-3 py-1 mb-1">
            PANEL DE GESTIÓN
          </span>
          <h2 className="fw-bold text-dark mb-0">Administración de Usuarios</h2>
          <p className="text-muted small mb-0">
            Gestiona cuentas registradas y permisos del sistema
          </p>
        </div>

        <div className="d-flex gap-2">
          <div className="bg-white border rounded-4 px-3 py-2 shadow-sm text-center">
            <div className="small text-muted">Total</div>
            <div className="fw-bold fs-5 text-dark">{usuarios.length}</div>
          </div>
          <div className="bg-white border rounded-4 px-3 py-2 shadow-sm text-center">
            <div className="small text-muted">Admins</div>
            <div className="fw-bold fs-5 text-danger">{totalAdmins}</div>
          </div>
          <div className="bg-white border rounded-4 px-3 py-2 shadow-sm text-center">
            <div className="small text-muted">Clientes</div>
            <div className="fw-bold fs-5 text-dark">{totalClientes}</div>
          </div>
        </div>
      </div>

      {mensaje && (
        <div
          className={`alert alert-${mensaje.tipo} py-2 px-3 small rounded-3 shadow-sm`}
          role="alert"
        >
          {mensaje.texto}
        </div>
      )}

      <div className="card border-0 rounded-4 shadow-sm overflow-hidden bg-white">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead style={{ backgroundColor: '#0B0C0E', color: '#ffffff' }}>
              <tr>
                <th className="py-3 ps-4 border-0">Nombre</th>
                <th className="py-3 border-0">Correo</th>
                <th className="py-3 border-0">Rol</th>
                <th className="py-3 pe-4 text-end border-0">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <FilaUsuario
                  key={u.id}
                  u={u}
                  esYo={u.id === usuario.id}
                  onGuardar={onGuardar}
                  onEliminar={onEliminar}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}