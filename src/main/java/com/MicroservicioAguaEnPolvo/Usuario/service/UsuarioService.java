package com.MicroservicioAguaEnPolvo.Usuario.service;

import com.MicroservicioAguaEnPolvo.Usuario.dto.LoginRequest;
import com.MicroservicioAguaEnPolvo.Usuario.dto.RegistroUsuarioRequest;
import com.MicroservicioAguaEnPolvo.Usuario.dto.UsuarioResponse;
import com.MicroservicioAguaEnPolvo.Usuario.model.Rol;
import com.MicroservicioAguaEnPolvo.Usuario.model.Usuario;
import com.MicroservicioAguaEnPolvo.Usuario.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioResponse registrar(RegistroUsuarioRequest request) {
        String emailNormalizado = request.email().trim().toLowerCase();
        if (usuarioRepository.existsByEmail(emailNormalizado)) {
            throw new IllegalArgumentException("El correo ya está registrado");
        }

        // Siempre se registra como CLIENTE para evitar escalada de privilegios en el registro público
        Usuario nuevo = Usuario.builder()
                .nombre(request.nombre().trim())
                .email(emailNormalizado)
                .password(passwordEncoder.encode(request.password()))
                .telefono(request.telefono())
                .direccion(request.direccion())
                .rol(Rol.CLIENTE)
                .activo(true)
                .build();

        return toResponse(usuarioRepository.save(nuevo));
    }

    public UsuarioResponse login(LoginRequest request) {
        Usuario usuario = usuarioRepository.findByEmail(request.email().trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("Credenciales inválidas"));

        if (!usuario.getActivo() || !passwordEncoder.matches(request.password(), usuario.getPassword())) {
            throw new IllegalArgumentException("Credenciales inválidas");
        }

        return toResponse(usuario);
    }

    public List<UsuarioResponse> listarTodos() {
        return usuarioRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    public UsuarioResponse obtenerPorId(Long id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con ID: " + id));
        return toResponse(usuario);
    }

    public UsuarioResponse obtenerPorIdSeguro(Long id, Authentication authentication) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con ID: " + id));

        validarDueñoOAdmin(usuario, authentication);
        return toResponse(usuario);
    }

    public UsuarioResponse actualizar(Long id, RegistroUsuarioRequest request) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con ID: " + id));

        usuario.setNombre(request.nombre().trim());
        usuario.setTelefono(request.telefono());
        usuario.setDireccion(request.direccion());

        if (request.password() != null && !request.password().isBlank()) {
            usuario.setPassword(passwordEncoder.encode(request.password()));
        }

        return toResponse(usuarioRepository.save(usuario));
    }

    public UsuarioResponse actualizarSeguro(Long id, RegistroUsuarioRequest request, Authentication authentication) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con ID: " + id));

        validarDueñoOAdmin(usuario, authentication);

        usuario.setNombre(request.nombre().trim());
        usuario.setTelefono(request.telefono());
        usuario.setDireccion(request.direccion());

        // Solo un ADMIN puede cambiar el rol de un usuario
        if (request.rol() != null && tieneRolAdmin(authentication)) {
            usuario.setRol(request.rol());
        }

        if (request.password() != null && !request.password().isBlank()) {
            usuario.setPassword(passwordEncoder.encode(request.password()));
        }

        return toResponse(usuarioRepository.save(usuario));
    }

    public void eliminar(Long id) {
        if (!usuarioRepository.existsById(id)) {
            throw new IllegalArgumentException("Usuario no encontrado con ID: " + id);
        }
        usuarioRepository.deleteById(id);
    }

    private void validarDueñoOAdmin(Usuario objetivo, Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new AccessDeniedException("No autenticado");
        }
        if (tieneRolAdmin(authentication)) {
            return;
        }
        String emailAutenticado = authentication.getName();
        if (emailAutenticado == null || !emailAutenticado.equalsIgnoreCase(objetivo.getEmail())) {
            throw new AccessDeniedException("No tienes permiso para acceder a este usuario");
        }
    }

    private boolean tieneRolAdmin(Authentication authentication) {
        if (authentication == null) return false;
        for (GrantedAuthority authority : authentication.getAuthorities()) {
            if ("ROLE_ADMIN".equals(authority.getAuthority())) {
                return true;
            }
        }
        return false;
    }

    private UsuarioResponse toResponse(Usuario u) {
        return new UsuarioResponse(
                u.getId(),
                u.getNombre(),
                u.getEmail(),
                u.getTelefono(),
                u.getDireccion(),
                u.getRol(),
                u.getActivo(),
                u.getFechaCreacion()
        );
    }
}