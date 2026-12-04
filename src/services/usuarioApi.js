const BASE_URL =
  import.meta.env.VITE_API_USUARIO_URL || 'http://50.16.112.195:8081/api/v1/usuarios';

const TOKEN_KEY = 'agua_en_polvo_token';

export const guardarToken = (token) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
};

export const obtenerToken = () => localStorage.getItem(TOKEN_KEY);

export const eliminarToken = () => localStorage.removeItem(TOKEN_KEY);

const normalizarRol = (rol) => {
  if (!rol) return 'cliente';
  const limpio = String(rol).toLowerCase();
  return limpio === 'admin' || limpio === 'administrador' ? 'admin' : 'cliente';
};

export const normalizarUsuario = (u) => {
  if (!u) return null;
  // Soporta tanto respuesta plana { id, nombre, ..., token } como { usuario: {...}, token }
  const datos = u.usuario ? u.usuario : u;
  return {
    id: datos.id,
    nombre: datos.nombre || '',
    email: datos.email || '',
    telefono: datos.telefono || '',
    direccion: datos.direccion || '',
    rol: normalizarRol(datos.rol),
    activo: datos.activo ?? true,
    fechaCreacion: datos.fechaCreacion || null,
  };
};

const extraerMensajeError = async (res) => {
  let data = null;
  try {
    data = await res.json();
  } catch {
    return `Error HTTP ${res.status}`;
  }

  if (!data) return `Error HTTP ${res.status}`;
  if (typeof data === 'string') return data;
  if (data.error) return data.error;
  if (data.message) return data.message;

  if (typeof data === 'object') {
    const mensajes = Object.values(data).filter(Boolean);
    if (mensajes.length > 0) return mensajes.join(' | ');
  }

  return `Error HTTP ${res.status}`;
};

const peticion = async (path, options = {}) => {
  const token = obtenerToken();

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    if (res.status === 401) {
      eliminarToken();
    }
    const mensaje = await extraerMensajeError(res);
    throw new Error(mensaje);
  }

  if (res.status === 204) return null;
  return res.json();
};

export const apiRegistrarUsuario = async ({ nombre, email, password, telefono, direccion }) => {
  const creado = await peticion('/registro', {
    method: 'POST',
    body: JSON.stringify({
      nombre: nombre.trim(),
      email: email.trim(),
      password,
      telefono: telefono?.trim() || null,
      direccion: direccion?.trim() || null,
    }),
  });
  if (creado?.token) guardarToken(creado.token);
  return normalizarUsuario(creado);
};

export const apiLoginUsuario = async (email, password) => {
  const logueado = await peticion('/login', {
    method: 'POST',
    body: JSON.stringify({
      email: email.trim(),
      password,
    }),
  });
  if (logueado?.token) guardarToken(logueado.token);
  return normalizarUsuario(logueado);
};

export const apiListarUsuarios = async () => {
  const lista = await peticion('', { method: 'GET' });
  return Array.isArray(lista) ? lista.map(normalizarUsuario) : [];
};

export const apiActualizarUsuario = async (id, { nombre, email, password, telefono, direccion }) => {
  const actualizado = await peticion(`/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      nombre: nombre.trim(),
      email: email.trim(),
      password,
      telefono: telefono?.trim() || null,
      direccion: direccion?.trim() || null,
    }),
  });
  return normalizarUsuario(actualizado);
};

export const apiEliminarUsuario = async (id) => {
  await peticion(`/${id}`, { method: 'DELETE' });
};