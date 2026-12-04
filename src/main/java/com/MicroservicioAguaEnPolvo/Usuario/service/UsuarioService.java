package com.MicroservicioAguaEnPolvo.Usuario.service;

import com.MicroservicioAguaEnPolvo.Usuario.dto.LoginRequest;
import com.MicroservicioAguaEnPolvo.Usuario.dto.RegistroUsuarioRequest;
import com.MicroservicioAguaEnPolvo.Usuario.dto.UsuarioResponse;
import com.MicroservicioAguaEnPolvo.Usuario.model.Rol;
import com.MicroservicioAguaEnPolvo.Usuario.model.Usuario;
import com.MicroservicioAguaEnPolvo.Usuario.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;

    public UsuarioResponse registrar(RegistroUsuarioRequest request) {
        String emailNormalizado = request.email().trim().toLowerCase();
        if (usuarioRepository.existsByEmail(emailNormalizado)) {
            throw new IllegalArgumentException("El correo ya está registrado");
        }

        Rol rolAsignado = (request.rol() != null) ? request.rol() : Rol.CLIENTE;

        Usuario nuevo = Usuario.builder()
                .nombre(request.nombre().trim())
                .email(emailNormalizado)
                .password(request.password())
                .telefono(request.telefono())
                .direccion(request.direccion())
                .rol(rolAsignado)
                .activo(true)
                .build();

        return toResponse(usuarioRepository.save(nuevo));
    }

    public UsuarioResponse login(LoginRequest request) {
        Usuario usuario = usuarioRepository.findByEmail(request.email().trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("Credenciales inválidas"));

        if (!usuario.getActivo() || !usuario.getPassword().equals(request.password())) {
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

    public UsuarioResponse actualizar(Long id, RegistroUsuarioRequest request) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con ID: " + id));

        usuario.setNombre(request.nombre().trim());
        usuario.setTelefono(request.telefono());
        usuario.setDireccion(request.direccion());
        if (request.rol() != null) {
            usuario.setRol(request.rol());
        }
        if (request.password() != null && !request.password().isBlank()) {
            usuario.setPassword(request.password());
        }

        return toResponse(usuarioRepository.save(usuario));
    }

    public void eliminar(Long id) {
        if (!usuarioRepository.existsById(id)) {
            throw new IllegalArgumentException("Usuario no encontrado con ID: " + id);
        }
        usuarioRepository.deleteById(id);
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