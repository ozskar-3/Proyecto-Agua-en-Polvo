const BASE_URL =
  import.meta.env.VITE_API_USUARIO_URL || 'http://54.90.164.107:8081/api/v1/usuarios';

const normalizarRol = (rol) => {
  if (!rol) return 'cliente';
  const limpio = String(rol).toLowerCase();
  return limpio === 'admin' || limpio === 'administrador' ? 'admin' : 'cliente';
};

export const normalizarUsuario = (u) => {
  if (!u) return null;
  return {
    id: u.id,
    nombre: u.nombre || '',
    email: u.email || '',
    telefono: u.telefono || '',
    direccion: u.direccion || '',
    rol: normalizarRol(u.rol),
    activo: u.activo ?? true,
    fechaCreacion: u.fechaCreacion || null,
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
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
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