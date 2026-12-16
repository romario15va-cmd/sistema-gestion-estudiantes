package com.universidad.estudiantes.repository;

import com.universidad.estudiantes.entity.Estudiante;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EstudianteRepository extends JpaRepository<Estudiante, Long> {
    boolean existsByDni(String dni);

    boolean existsByCorreo(String correo);

    boolean existsByDniAndIdNot(String dni, Long id);

    boolean existsByCorreoAndIdNot(String correo, Long id);
}
