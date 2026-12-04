// src/services/catalogoApi.js
const API_URL =
  import.meta.env.VITE_CATALOGO_API_URL ||
  "http://54.234.96.145:8082/api/productos";

export async function obtenerProductos({ soloActivos = false } = {}) {
  const url = soloActivos ? `${API_URL}?soloActivos=true` : API_URL;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Error al obtener productos (${res.status})`);
  }
  return await res.json();
}

export async function crearProducto(producto) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(producto),
  });
  if (!res.ok) {
    throw new Error(`Error al crear producto (${res.status})`);
  }
  return await res.json();
}

export async function actualizarProducto(id, producto) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(producto),
  });
  if (!res.ok) {
    throw new Error(`Error al actualizar producto (${res.status})`);
  }
  return await res.json();
}

export async function eliminarProducto(id) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    throw new Error(`Error al eliminar producto (${res.status})`);
  }
}