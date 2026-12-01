import { useContext } from 'react';
import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, test, expect, beforeEach } from 'vitest';
import { AuthProvider, AuthContext, ADMIN_POR_DEFECTO } from '../context/AuthContext';
import { hashPassword, verificarPassword } from '../utils/seguridad';

const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;

const PASS = 'ContraseñaSegura123';

const montar = async () => {
    const hook = renderHook(() => useContext(AuthContext), { wrapper });
    // Espera a que se cree el administrador por defecto
    await waitFor(() => expect(hook.result.current.usuarios.some(u => u.rol === 'admin')).toBe(true));
    return hook;
};

describe('Pruebas para AuthContext y seguridad', () => {

    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();
    });

    test('hashPassword es determinista con la misma sal y distinta con otra sal', async () => {
        expect(await hashPassword(PASS, 'a')).toBe(await hashPassword(PASS, 'a'));
        expect(await hashPassword(PASS, 'a')).not.toBe(await hashPassword(PASS, 'b'));
    });

    test('Registrar no guarda la contraseña en texto plano', async () => {
        const { result } = await montar();
        let r;
        await act(async () => { r = await result.current.registrar({ nombre: 'Ana Pérez', email: 'ana@test.cl', password: PASS }); });
        expect(r.ok).toBe(true);

        const guardados = localStorage.getItem('usuarios');
        expect(guardados).not.toContain(PASS);
        const ana = JSON.parse(guardados).find(u => u.email === 'ana@test.cl');
        expect(ana.rol).toBe('cliente');
        expect(await verificarPassword(ana, PASS)).toBe(true);
    });

    test('Login correcto deja la sesión iniciada y logout la cierra', async () => {
        const { result } = await montar();
        await act(async () => { await result.current.registrar({ nombre: 'Ana Pérez', email: 'ana@test.cl', password: PASS }); });

        let r;
        await act(async () => { r = await result.current.login('ana@test.cl', 'incorrecta-123456'); });
        expect(r.ok).toBe(false);
        expect(result.current.usuario).toBeNull();

        await act(async () => { r = await result.current.login('ana@test.cl', PASS); });
        expect(r.ok).toBe(true);
        expect(result.current.usuario).toMatchObject({ nombre: 'Ana Pérez', rol: 'cliente' });
        expect(sessionStorage.getItem('usuarioLogueado')).not.toContain(PASS);

        act(() => { result.current.logout(); });
        expect(result.current.usuario).toBeNull();
    });

    test('Migra usuarios antiguos con contraseña en texto plano', async () => {
        localStorage.setItem('usuarios', JSON.stringify([{ nombre: 'Viejo', email: 'viejo@test.cl', password: PASS }]));
        const { result } = await montar();

        await waitFor(() => expect(localStorage.getItem('usuarios')).not.toContain(PASS));
        let r;
        await act(async () => { r = await result.current.login('viejo@test.cl', PASS); });
        expect(r.ok).toBe(true);
    });

    test('Un cliente puede editar su perfil, pero no administrar usuarios', async () => {
        const { result } = await montar();
        await act(async () => { await result.current.registrar({ nombre: 'Ana Pérez', email: 'ana@test.cl', password: PASS }); });
        await act(async () => { await result.current.login('ana@test.cl', PASS); });

        let r;
        await act(async () => { r = await result.current.actualizarPerfil({ nombre: 'Ana María', email: 'ana@test.cl', passwordActual: '', passwordNueva: '' }); });
        expect(r.ok).toBe(true);
        expect(result.current.usuario.nombre).toBe('Ana María');

        const admin = result.current.usuarios.find(u => u.rol === 'admin');
        act(() => { r = result.current.eliminarUsuario(admin.id); });
        expect(r.ok).toBe(false);
    });

    test('El administrador puede cambiar el rol de otro usuario', async () => {
        const { result } = await montar();
        await act(async () => { await result.current.registrar({ nombre: 'Ana Pérez', email: 'ana@test.cl', password: PASS }); });
        await act(async () => { await result.current.login(ADMIN_POR_DEFECTO.email, ADMIN_POR_DEFECTO.password); });
        expect(result.current.esAdmin).toBe(true);

        const ana = result.current.usuarios.find(u => u.email === 'ana@test.cl');
        let r;
        act(() => { r = result.current.actualizarUsuario(ana.id, { nombre: ana.nombre, email: ana.email, rol: 'admin' }); });
        expect(r.ok).toBe(true);
        expect(result.current.usuarios.find(u => u.id === ana.id).rol).toBe('admin');
    });

});
