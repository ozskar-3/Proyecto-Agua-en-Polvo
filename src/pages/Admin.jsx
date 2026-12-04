import { useState, useContext, useEffect, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import {
  obtenerProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
} from '../services/catalogoApi';

const FORM_PRODUCTO_INICIAL = {
  nombre: '',
  descripcion: '',
  categoria: '',
  precio: '',
  stock: '',
  activo: true,
};

function FilaUsuario({ u, esYo, onGuardar, onEliminar }) {
  const [editando, setEditando] = useState(false);
  const [form, setForm] = useState({
    nombre: u.nombre,
    email: u.email,
    telefono: u.telefono || '',
    direccion: u.direccion || '',
    password: '',
  });
  const [guardando, setGuardando] = useState(false);

  const guardar = async () => {
    setGuardando(true);
    const ok = await onGuardar(u.id, form);
    setGuardando(false);
    if (ok) setEditando(false);
  };

  if (!editando) {
    return (
      <tr>
        <td className="ps-4 fw-semibold text-dark">
          {u.nombre}
          {esYo && <span className="badge rounded-pill bg-dark text-white ms-2">Tú</span>}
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
              setForm({
                nombre: u.nombre,
                email: u.email,
                telefono: u.telefono || '',
                direccion: u.direccion || '',
                password: '',
              });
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
          className="form-control form-control-sm rounded-3 mb-1"
          placeholder="Nombre"
          value={form.nombre}
          onChange={(e) =>
            setForm({ ...form, nombre: e.target.value.replace(/[0-9]/g, '') })
          }
        />
        <input
          aria-label="Contraseña"
          type="password"
          className="form-control form-control-sm rounded-3"
          placeholder="Contraseña (mín. 6)"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
      </td>
      <td>
        <input
          aria-label="Correo"
          type="email"
          className="form-control form-control-sm rounded-3 mb-1"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          aria-label="Teléfono"
          className="form-control form-control-sm rounded-3"
          placeholder="Teléfono"
          value={form.telefono}
          onChange={(e) => setForm({ ...form, telefono: e.target.value })}
        />
      </td>
      <td>
        <input
          aria-label="Dirección"
          className="form-control form-control-sm rounded-3"
          placeholder="Dirección"
          value={form.direccion}
          onChange={(e) => setForm({ ...form, direccion: e.target.value })}
        />
      </td>
      <td className="text-end text-nowrap pe-4">
        <button
          type="button"
          className="btn btn-success btn-pill btn-sm px-3 me-2 fw-semibold"
          onClick={guardar}
          disabled={guardando}
        >
          {guardando ? 'Guardando...' : 'Guardar'}
        </button>
        <button
          type="button"
          className="btn btn-outline-secondary btn-pill btn-sm px-3"
          onClick={() => setEditando(false)}
          disabled={guardando}
        >
          Cancelar
        </button>
      </td>
    </tr>
  );
}

export default function Admin() {
  const {
    usuario,
    esAdmin,
    usuarios,
    cargandoUsuarios,
    cargarUsuarios,
    actualizarUsuario,
    eliminarUsuario,
  } = useContext(AuthContext);

  const [mensaje, setMensaje] = useState(null);

  // Estado del microservicio de catálogo
  const [productos, setProductos] = useState([]);
  const [cargandoProductos, setCargandoProductos] = useState(false);
  const [guardandoProducto, setGuardandoProducto] = useState(false);
  const [editandoProductoId, setEditandoProductoId] = useState(null);
  const [formProducto, setFormProducto] = useState(FORM_PRODUCTO_INICIAL);

  const cargarCatalogoAdmin = useCallback(async () => {
    setCargandoProductos(true);
    try {
      const data = await obtenerProductos();
      setProductos(Array.isArray(data) ? data : []);
    } catch (err) {
      setMensaje({
        tipo: 'danger',
        texto: err.message || 'No se pudo cargar el catálogo desde el microservicio.',
      });
    } finally {
      setCargandoProductos(false);
    }
  }, []);

  useEffect(() => {
    if (usuario && esAdmin) {
      cargarUsuarios();
      cargarCatalogoAdmin();
    }
  }, [usuario, esAdmin, cargarUsuarios, cargarCatalogoAdmin]);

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

  const onGuardar = async (id, datos) => {
    const r = await actualizarUsuario(id, datos);
    setMensaje(
      r.ok
        ? { tipo: 'success', texto: 'Usuario actualizado.' }
        : { tipo: 'danger', texto: r.error }
    );
    return r.ok;
  };

  const onEliminar = async (u) => {
    if (!window.confirm(`¿Eliminar al usuario ${u.nombre} (${u.email})?`)) return;
    const r = await eliminarUsuario(u.id);
    setMensaje(
      r.ok
        ? { tipo: 'success', texto: 'Usuario eliminado.' }
        : { tipo: 'danger', texto: r.error }
    );
  };

  const limpiarFormProducto = () => {
    setEditandoProductoId(null);
    setFormProducto(FORM_PRODUCTO_INICIAL);
  };

  const onSubmitProducto = async (e) => {
    e.preventDefault();
    setGuardandoProducto(true);

    const payload = {
      nombre: formProducto.nombre.trim(),
      descripcion: formProducto.descripcion.trim(),
      categoria: formProducto.categoria.trim(),
      precio: Number(formProducto.precio),
      stock: Number(formProducto.stock),
      activo: Boolean(formProducto.activo),
    };

    try {
      if (editandoProductoId !== null) {
        await actualizarProducto(editandoProductoId, payload);
        setMensaje({ tipo: 'success', texto: 'Producto actualizado en el catálogo.' });
      } else {
        await crearProducto(payload);
        setMensaje({ tipo: 'success', texto: 'Producto creado en el catálogo.' });
      }
      limpiarFormProducto();
      await cargarCatalogoAdmin();
    } catch (err) {
      setMensaje({
        tipo: 'danger',
        texto: err.message || 'Error al guardar el producto.',
      });
    } finally {
      setGuardandoProducto(false);
    }
  };

  const onEditarProducto = (prod) => {
    setEditandoProductoId(prod.id);
    setFormProducto({
      nombre: prod.nombre || '',
      descripcion: prod.descripcion || prod.desc || '',
      categoria: prod.categoria || prod.marca || '',
      precio: prod.precio ?? '',
      stock: prod.stock ?? '',
      activo: prod.activo !== false,
    });
  };

  const onEliminarProducto = async (prod) => {
    if (!window.confirm(`¿Eliminar el producto "${prod.nombre}"?`)) return;
    try {
      await eliminarProducto(prod.id);
      setMensaje({ tipo: 'success', texto: 'Producto eliminado del catálogo.' });
      if (editandoProductoId === prod.id) {
        limpiarFormProducto();
      }
      await cargarCatalogoAdmin();
    } catch (err) {
      setMensaje({
        tipo: 'danger',
        texto: err.message || 'Error al eliminar el producto.',
      });
    }
  };

  const totalAdmins = usuarios.filter((u) => u.rol === 'admin').length;
  const totalClientes = usuarios.length - totalAdmins;

  return (
    <div className="container my-4 my-md-5 text-start">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
        <div>
          <span className="badge bg-danger rounded-pill px-3 py-1 mb-1">PANEL DE GESTIÓN</span>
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

      <div className="card border-0 rounded-4 shadow-sm overflow-hidden bg-white mb-5">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead style={{ backgroundColor: '#0B0C0E', color: '#ffffff' }}>
              <tr>
                <th className="py-3 ps-4 border-0">Nombre</th>
                <th className="py-3 border-0">Correo</th>
                <th className="py-3 border-0">Rol / Dirección</th>
                <th className="py-3 pe-4 text-end border-0">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargandoUsuarios ? (
                <tr>
                  <td colSpan="4" className="text-center py-4 text-muted">
                    Cargando usuarios desde el microservicio...
                  </td>
                </tr>
              ) : usuarios.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-4 text-muted">
                    No hay usuarios registrados.
                  </td>
                </tr>
              ) : (
                usuarios.map((u) => (
                  <FilaUsuario
                    key={u.id}
                    u={u}
                    esYo={u.id === usuario.id}
                    onGuardar={onGuardar}
                    onEliminar={onEliminar}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Gestión de Productos (Microservicio de Catálogo) */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <div>
          <span className="badge bg-dark rounded-pill px-3 py-1 mb-1">MICROSERVICIO CATÁLOGO</span>
          <h3 className="fw-bold text-dark mb-0">Administración de Productos</h3>
          <p className="text-muted small mb-0">
            Crea, edita o elimina productos en el catálogo remoto
          </p>
        </div>
        <div className="bg-white border rounded-4 px-3 py-2 shadow-sm text-center">
          <div className="small text-muted">Productos</div>
          <div className="fw-bold fs-5 text-dark">{productos.length}</div>
        </div>
      </div>

      <form className="card border-0 rounded-4 shadow-sm p-4 bg-white mb-4" onSubmit={onSubmitProducto}>
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Nombre</label>
            <input
              type="text"
              className="form-control rounded-3"
              placeholder="Ej: Coca-Cola 3.0L"
              value={formProducto.nombre}
              onChange={(e) => setFormProducto({ ...formProducto, nombre: e.target.value })}
              required
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Categoría / Marca</label>
            <input
              type="text"
              className="form-control rounded-3"
              placeholder="Ej: COCA-COLA"
              value={formProducto.categoria}
              onChange={(e) => setFormProducto({ ...formProducto, categoria: e.target.value })}
              required
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold">Precio</label>
            <input
              type="number"
              className="form-control rounded-3"
              min="0"
              value={formProducto.precio}
              onChange={(e) => setFormProducto({ ...formProducto, precio: e.target.value })}
              required
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold">Stock</label>
            <input
              type="number"
              className="form-control rounded-3"
              min="0"
              value={formProducto.stock}
              onChange={(e) => setFormProducto({ ...formProducto, stock: e.target.value })}
              required
            />
          </div>
          <div className="col-md-9">
            <label className="form-label small fw-semibold">Descripción</label>
            <input
              type="text"
              className="form-control rounded-3"
              placeholder="Descripción breve del producto"
              value={formProducto.descripcion}
              onChange={(e) => setFormProducto({ ...formProducto, descripcion: e.target.value })}
            />
          </div>
          <div className="col-md-3 d-flex align-items-end">
            <div className="form-check">
              <input
                type="checkbox"
                className="form-check-input"
                id="productoActivoCheck"
                checked={formProducto.activo}
                onChange={(e) => setFormProducto({ ...formProducto, activo: e.target.checked })}
              />
              <label className="form-check-label small" htmlFor="productoActivoCheck">
                Producto activo
              </label>
            </div>
          </div>
        </div>

        <div className="mt-3 d-flex gap-2">
          <button
            type="submit"
            className="btn btn-danger btn-pill btn-sm px-4 fw-bold"
            disabled={guardandoProducto}
          >
            {guardandoProducto
              ? 'Guardando...'
              : editandoProductoId !== null
              ? 'Guardar cambios'
              : 'Crear producto'}
          </button>
          {editandoProductoId !== null && (
            <button
              type="button"
              className="btn btn-outline-secondary btn-pill btn-sm px-3"
              onClick={limpiarFormProducto}
              disabled={guardandoProducto}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      <div className="card border-0 rounded-4 shadow-sm overflow-hidden bg-white">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead style={{ backgroundColor: '#0B0C0E', color: '#ffffff' }}>
              <tr>
                <th className="py-3 ps-4 border-0">Producto</th>
                <th className="py-3 border-0">Categoría</th>
                <th className="py-3 border-0">Precio / Stock</th>
                <th className="py-3 pe-4 text-end border-0">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargandoProductos ? (
                <tr>
                  <td colSpan="4" className="text-center py-4 text-muted">
                    Cargando productos desde el microservicio...
                  </td>
                </tr>
              ) : productos.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-4 text-muted">
                    No hay productos registrados en el catálogo.
                  </td>
                </tr>
              ) : (
                productos.map((p) => (
                  <tr key={p.id}>
                    <td className="ps-4">
                      <div className="fw-semibold text-dark">{p.nombre}</div>
                      {(p.descripcion || p.desc) && (
                        <div className="small text-muted">{p.descripcion || p.desc}</div>
                      )}
                    </td>
                    <td>
                      <span className="badge bg-light text-dark border">
                        {p.categoria || p.marca || 'GENERAL'}
                      </span>
                    </td>
                    <td>
                      <div className="fw-semibold text-dark">
                        ${Number(p.precio || 0).toLocaleString('es-CL')}
                      </div>
                      <div className="small text-muted">
                        Stock: {p.stock ?? 0} · {p.activo === false ? 'Inactivo' : 'Activo'}
                      </div>
                    </td>
                    <td className="text-end text-nowrap pe-4">
                      <button
                        type="button"
                        className="btn btn-outline-dark btn-pill btn-sm px-3 me-2"
                        onClick={() => onEditarProducto(p)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-pill btn-sm px-3"
                        onClick={() => onEliminarProducto(p)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}