package com.MicroservicioAguaEnPolvo.Usuario.repository;

import com.MicroservicioAguaEnPolvo.Usuario.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByEmail(String email);
    boolean existsByEmail(String email);
}
