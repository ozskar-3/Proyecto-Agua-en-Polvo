import { createContext, useState, useEffect, useCallback } from 'react';
import { crearCredenciales, verificarPassword } from '../utils/seguridad';
import { esNombreValido, esEmailValido, esPasswordValida } from '../utils/validation';

// Cuenta de administrador que se crea automáticamente si no existe ninguna.
export const ADMIN_POR_DEFECTO = {
    nombre: 'Administrador',
    email: 'admin@refrescosexpress.cl',
    password: 'AdminRefrescos2026',
};

export const AuthContext = createContext({ usuario: null });

const leerJSON = (storage, clave, porDefecto) => {
    try {
        const valor = storage.getItem(clave);
        return valor ? JSON.parse(valor) : porDefecto;
    } catch {
        return porDefecto;
    }
};

const nuevoId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

// Datos que se guardan en la sesión: nunca la contraseña ni su hash
const datosPublicos = ({ id, nombre, email, rol }) => ({ id, nombre, email, rol });

export const AuthProvider = ({ children }) => {
    const [usuarios, setUsuarios] = useState(() => leerJSON(localStorage, 'usuarios', []));
    const [usuario, setUsuario] = useState(() => leerJSON(sessionStorage, 'usuarioLogueado', null));

    useEffect(() => {
        localStorage.setItem('usuarios', JSON.stringify(usuarios));
    }, [usuarios]);

    useEffect(() => {
        if (usuario) sessionStorage.setItem('usuarioLogueado', JSON.stringify(usuario));
        else sessionStorage.removeItem('usuarioLogueado');
    }, [usuario]);

    // Al iniciar: migrar usuarios antiguos (texto plano, sin id/rol) y crear el admin por defecto
    useEffect(() => {
        let cancelado = false;
        (async () => {
            const actuales = leerJSON(localStorage, 'usuarios', []);
            let cambio = false;
            const migrados = await Promise.all(actuales.map(async (u) => {
                if (u.password === undefined && u.id && u.rol) return u;
                cambio = true;
                const { password, ...resto } = u;
                const credenciales = password !== undefined ? await crearCredenciales(password) : {};
                return { ...resto, ...credenciales, id: u.id || nuevoId(), rol: u.rol || 'cliente' };
            }));
            if (!migrados.some(u => u.rol === 'admin')) {
                cambio = true;
                migrados.push({
                    id: nuevoId(),
                    nombre: ADMIN_POR_DEFECTO.nombre,
                    email: ADMIN_POR_DEFECTO.email,
                    rol: 'admin',
                    ...(await crearCredenciales(ADMIN_POR_DEFECTO.password)),
                });
            }
            if (cambio && !cancelado) setUsuarios(migrados);
        })();
        return () => { cancelado = true; };
    }, []);

    const emailEnUso = (email, exceptoId) =>
        usuarios.some(u => u.email.toLowerCase() === email.toLowerCase() && u.id !== exceptoId);

    const validarDatos = ({ nombre, email }, exceptoId) => {
        if (!esNombreValido(nombre)) return 'Nombre inválido (solo letras y espacios).';
        if (!esEmailValido(email)) return 'Correo inválido.';
        if (emailEnUso(email, exceptoId)) return 'El correo ya está registrado.';
        return null;
    };

    const registrar = async ({ nombre, email, password }) => {
        const error = validarDatos({ nombre, email });
        if (error) return { ok: false, error };
        if (!esPasswordValida(password)) return { ok: false, error: 'La contraseña requiere mínimo 14 caracteres.' };

        const nuevo = { id: nuevoId(), nombre: nombre.trim(), email: email.trim(), rol: 'cliente', ...(await crearCredenciales(password)) };
        setUsuarios(prev => [...prev, nuevo]);
        return { ok: true };
    };

    const login = async (email, password) => {
        const encontrado = usuarios.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
        if (!(await verificarPassword(encontrado, password))) {
            return { ok: false, error: 'Credenciales incorrectas o usuario no existe.' };
        }
        const publico = datosPublicos({ ...encontrado, rol: encontrado.rol || 'cliente' });
        setUsuario(publico);
        return { ok: true, usuario: publico };
    };

    const logout = useCallback(() => setUsuario(null), []);

    // Perfil del usuario conectado (R.7)
    const actualizarPerfil = async ({ nombre, email, passwordActual, passwordNueva }) => {
        if (!usuario) return { ok: false, error: 'Debes iniciar sesión.' };
        const actual = usuarios.find(u => u.id === usuario.id);
        if (!actual) return { ok: false, error: 'El usuario ya no existe.' };

        const error = validarDatos({ nombre, email }, actual.id);
        if (error) return { ok: false, error };

        let credenciales = {};
        if (passwordNueva) {
            if (!(await verificarPassword(actual, passwordActual))) return { ok: false, error: 'La contraseña actual no es correcta.' };
            if (!esPasswordValida(passwordNueva)) return { ok: false, error: 'La nueva contraseña requiere mínimo 14 caracteres.' };
            credenciales = await crearCredenciales(passwordNueva);
        }

        const actualizado = { ...actual, nombre: nombre.trim(), email: email.trim(), ...credenciales };
        setUsuarios(prev => prev.map(u => (u.id === actual.id ? actualizado : u)));
        setUsuario(datosPublicos(actualizado));
        return { ok: true };
    };

    // Administración de usuarios (R.11)
    const esAdmin = usuario?.rol === 'admin';
    const listaUsuarios = usuarios.map(datosPublicos);

    const actualizarUsuario = (id, { nombre, email, rol }) => {
        if (!esAdmin) return { ok: false, error: 'No autorizado.' };
        const error = validarDatos({ nombre, email }, id);
        if (error) return { ok: false, error };
        if (!['cliente', 'admin'].includes(rol)) return { ok: false, error: 'Rol inválido.' };
        if (id === usuario.id && rol !== 'admin') return { ok: false, error: 'No puedes quitarte tu propio rol de administrador.' };

        setUsuarios(prev => prev.map(u => (u.id === id ? { ...u, nombre: nombre.trim(), email: email.trim(), rol } : u)));
        if (id === usuario.id) setUsuario({ ...usuario, nombre: nombre.trim(), email: email.trim(), rol });
        return { ok: true };
    };

    const eliminarUsuario = (id) => {
        if (!esAdmin) return { ok: false, error: 'No autorizado.' };
        if (id === usuario.id) return { ok: false, error: 'No puedes eliminar tu propia cuenta.' };
        setUsuarios(prev => prev.filter(u => u.id !== id));
        return { ok: true };
    };

    return (
        <AuthContext.Provider value={{
            usuario,
            esAdmin,
            usuarios: listaUsuarios,
            registrar,
            login,
            logout,
            actualizarPerfil,
            actualizarUsuario,
            eliminarUsuario,
        }}>
            {children}
        </AuthContext.Provider>
    );
};
