package com.MicroservicioAguaEnPolvo.Usuario.controller;

import com.MicroservicioAguaEnPolvo.Usuario.config.JwtService;
import com.MicroservicioAguaEnPolvo.Usuario.dto.LoginRequest;
import com.MicroservicioAguaEnPolvo.Usuario.dto.RegistroUsuarioRequest;
import com.MicroservicioAguaEnPolvo.Usuario.dto.UsuarioResponse;
import com.MicroservicioAguaEnPolvo.Usuario.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;
import org.springframework.http.ResponseEntity;

import java.util.List;

@RestController
@RequestMapping("/api/v1/usuarios")
@RequiredArgsConstructor
@Tag(name = "Usuarios", description = "Gestión de usuarios y autenticación para Agua en Polvo")
public class UsuarioController {

    private final UsuarioService usuarioService;
    private final JwtService jwtService;

    @PostMapping("/registro")
    @Operation(summary = "Registrar un nuevo cliente")
    public ResponseEntity<UsuarioResponse> registrar(@Valid @RequestBody RegistroUsuarioRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(usuarioService.registrar(request));
    }

    @PostMapping("/login")
    @Operation(summary = "Iniciar sesión con correo y contraseña")
    public ResponseEntity<Map<String, Object>> login(@Valid @RequestBody LoginRequest request) {
        UsuarioResponse usuario = usuarioService.login(request);

        String token = jwtService.generarToken(
                usuario.email(),
                usuario.rol() != null ? usuario.rol().toString() : "cliente",
                usuario.id()
        );

        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("token", token);
        respuesta.put("id", usuario.id());
        respuesta.put("nombre", usuario.nombre());
        respuesta.put("email", usuario.email());
        respuesta.put("telefono", usuario.telefono());
        respuesta.put("direccion", usuario.direccion());
        respuesta.put("rol", usuario.rol());
        respuesta.put("activo", usuario.activo());
        respuesta.put("fechaCreacion", usuario.fechaCreacion());

        return ResponseEntity.ok(respuesta);
    }

    @GetMapping
    @Operation(summary = "Listar todos los usuarios")
    public ResponseEntity<List<UsuarioResponse>> listarTodos() {
        return ResponseEntity.ok(usuarioService.listarTodos());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener un usuario por su ID")
    public ResponseEntity<UsuarioResponse> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(usuarioService.obtenerPorId(id));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar datos de un usuario")
    public ResponseEntity<UsuarioResponse> actualizar(@PathVariable Long id,
                                                      @Valid @RequestBody RegistroUsuarioRequest request) {
        return ResponseEntity.ok(usuarioService.actualizar(id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar un usuario por su ID")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        usuarioService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}