// Hash de contraseñas en el navegador (SHA-256 + sal aleatoria por usuario).
//
// IMPORTANTE: esto evita guardar las contraseñas en texto plano en localStorage,
// pero NO es seguridad real. Un sistema en producción necesita un backend que
// guarde las credenciales y use un algoritmo lento (bcrypt, scrypt o Argon2).

const aHex = (buffer) =>
    Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2, '0')).join('');

export const generarSal = () => {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return aHex(bytes);
};

export const hashPassword = async (password, sal) => {
    const datos = new TextEncoder().encode(`${sal}:${password}`);
    const digest = await crypto.subtle.digest('SHA-256', datos);
    return aHex(digest);
};

export const crearCredenciales = async (password) => {
    const sal = generarSal();
    return { sal, passwordHash: await hashPassword(password, sal) };
};

export const verificarPassword = async (usuario, password) => {
    if (!usuario) return false;
    // Usuarios antiguos que aún tengan la contraseña en texto plano
    if (usuario.password !== undefined) return usuario.password === password;
    return (await hashPassword(password, usuario.sal)) === usuario.passwordHash;
};
