package com.MicroservicioAguaEnPolvo.Usuario.dto;

import com.MicroservicioAguaEnPolvo.Usuario.model.Rol;

import java.time.LocalDateTime;

public record UsuarioResponse(
        Long id,
        String nombre,
        String email,
        String telefono,
        String direccion,
        Rol rol,
        Boolean activo,
        LocalDateTime fechaCreacion
) {}