import { createContext, useState, useEffect, useCallback } from 'react';
import {
  apiRegistrarUsuario,
  apiLoginUsuario,
  apiListarUsuarios,
  apiActualizarUsuario,
  apiEliminarUsuario,
  normalizarUsuario,
  eliminarToken,
} from '../services/usuarioApi';
import { esNombreValido, esEmailValido } from '../utils/validation';

export const AuthContext = createContext({ usuario: null });

const leerSesion = () => {
  try {
    const valor = sessionStorage.getItem('usuarioLogueado');
    return valor ? normalizarUsuario(JSON.parse(valor)) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(leerSesion);
  const [usuarios, setUsuarios] = useState([]);
  const [cargandoUsuarios, setCargandoUsuarios] = useState(false);

  useEffect(() => {
    if (usuario) {
      sessionStorage.setItem('usuarioLogueado', JSON.stringify(usuario));
    } else {
      sessionStorage.removeItem('usuarioLogueado');
    }
  }, [usuario]);

  const validarBasico = ({ nombre, email }) => {
    if (!esNombreValido(nombre)) return 'Nombre inválido (solo letras y espacios).';
    if (!esEmailValido(email)) return 'Correo inválido.';
    return null;
  };

  const registrar = async ({ nombre, email, password, telefono = '', direccion = '' }) => {
    const error = validarBasico({ nombre, email });
    if (error) return { ok: false, error };
    if (!password || password.length < 6) {
      return { ok: false, error: 'La contraseña debe tener al menos 6 caracteres.' };
    }

    try {
      const creado = await apiRegistrarUsuario({
        nombre,
        email,
        password,
        telefono,
        direccion,
      });
      return { ok: true, usuario: creado };
    } catch (err) {
      return { ok: false, error: err.message || 'No se pudo registrar el usuario.' };
    }
  };

  const login = async (email, password) => {
    try {
      const encontrado = await apiLoginUsuario(email, password);
      setUsuario(encontrado);
      return { ok: true, usuario: encontrado };
    } catch (err) {
      return { ok: false, error: err.message || 'Credenciales incorrectas.' };
    }
  };

  const logout = useCallback(() => {
    eliminarToken();
    setUsuario(null);
    setUsuarios([]);
    localStorage.removeItem('usuario');
  }, []);

  const cargarUsuarios = useCallback(async () => {
    setCargandoUsuarios(true);
    try {
      const lista = await apiListarUsuarios();
      setUsuarios(lista);
      return { ok: true, usuarios: lista };
    } catch (err) {
      return { ok: false, error: err.message || 'No se pudieron cargar los usuarios.' };
    } finally {
      setCargandoUsuarios(false);
    }
  }, []);

  // PUT /api/v1/usuarios/{id} exige password >= 6 en RegistroUsuarioRequest.
  // Si el usuario no escribe contraseña nueva, enviamos una contraseña de respaldo si la tenemos en sesión.
  const actualizarPerfil = async ({
    nombre,
    email,
    telefono,
    direccion,
    passwordActual,
    passwordNueva,
  }) => {
    if (!usuario?.id) return { ok: false, error: 'Debes iniciar sesión.' };
    const error = validarBasico({ nombre, email });
    if (error) return { ok: false, error };

    const passwordAEnviar = passwordNueva?.trim() || passwordActual?.trim() || '';
    if (passwordAEnviar.length < 6) {
      return {
        ok: false,
        error: 'Ingresa tu contraseña actual o una nueva de al menos 6 caracteres para guardar.',
      };
    }

    try {
      const actualizado = await apiActualizarUsuario(usuario.id, {
        nombre,
        email,
        password: passwordAEnviar,
        telefono: telefono ?? usuario.telefono ?? '',
        direccion: direccion ?? usuario.direccion ?? '',
      });
      const sesionActualizada = { ...usuario, ...actualizado };
      setUsuario(sesionActualizada);
      setUsuarios((prev) => prev.map((u) => (u.id === actualizado.id ? actualizado : u)));
      return { ok: true, usuario: sesionActualizada };
    } catch (err) {
      return { ok: false, error: err.message || 'No se pudo actualizar el perfil.' };
    }
  };

  const esAdmin = usuario?.rol === 'admin';

  const actualizarUsuario = async (id, { nombre, email, password, telefono, direccion }) => {
    if (!esAdmin) return { ok: false, error: 'No autorizado.' };
    const error = validarBasico({ nombre, email });
    if (error) return { ok: false, error };
    if (!password || password.length < 6) {
      return {
        ok: false,
        error: 'Ingresa una contraseña de al menos 6 caracteres para actualizar el usuario.',
      };
    }

    try {
      const actualizado = await apiActualizarUsuario(id, {
        nombre,
        email,
        password,
        telefono,
        direccion,
      });
      setUsuarios((prev) => prev.map((u) => (u.id === id ? actualizado : u)));
      if (id === usuario.id) {
        setUsuario((prev) => ({ ...prev, ...actualizado }));
      }
      return { ok: true, usuario: actualizado };
    } catch (err) {
      return { ok: false, error: err.message || 'No se pudo actualizar el usuario.' };
    }
  };

  const eliminarUsuario = async (id) => {
    if (!esAdmin) return { ok: false, error: 'No autorizado.' };
    if (id === usuario.id) return { ok: false, error: 'No puedes eliminar tu propia cuenta.' };

    try {
      await apiEliminarUsuario(id);
      setUsuarios((prev) => prev.filter((u) => u.id !== id));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message || 'No se pudo eliminar el usuario.' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        usuario,
        esAdmin,
        usuarios,
        cargandoUsuarios,
        registrar,
        login,
        logout,
        cargarUsuarios,
        actualizarPerfil,
        actualizarUsuario,
        eliminarUsuario,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};