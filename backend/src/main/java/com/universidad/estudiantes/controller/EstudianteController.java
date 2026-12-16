package com.universidad.estudiantes.controller;

import com.universidad.estudiantes.entity.Estudiante;
import com.universidad.estudiantes.exception.RecursoDuplicadoException;
import com.universidad.estudiantes.exception.RecursoNoEncontradoException;
import com.universidad.estudiantes.repository.EstudianteRepository;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/estudiantes")
public class EstudianteController {

    private final EstudianteRepository repository;

    public EstudianteController(EstudianteRepository repository) {
        this.repository = repository;
    }

    @PostMapping
    public ResponseEntity<Estudiante> registrar(@Valid @RequestBody Estudiante estudiante) {
        verificarDuplicados(estudiante.getDni(), estudiante.getCorreo(), null);
        estudiante.setId(null);
        Estudiante guardado = repository.save(estudiante);
        return ResponseEntity.status(HttpStatus.CREATED).body(guardado);
    }

    @GetMapping
    public List<Estudiante> listar() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    public Estudiante buscarPorId(@PathVariable Long id) {
        return buscarEstudiante(id);
    }

    @PutMapping("/{id}")
    public Estudiante actualizar(@PathVariable Long id,
                                 @Valid @RequestBody Estudiante datos) {
        Estudiante estudiante = buscarEstudiante(id);
        verificarDuplicados(datos.getDni(), datos.getCorreo(), id);
        estudiante.setNombres(datos.getNombres());
        estudiante.setApellidos(datos.getApellidos());
        estudiante.setDni(datos.getDni());
        estudiante.setCorreo(datos.getCorreo());
        estudiante.setEdad(datos.getEdad());
        estudiante.setCarrera(datos.getCarrera());
        return repository.save(estudiante);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            throw new RecursoNoEncontradoException("No existe el estudiante con id " + id);
        }
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private Estudiante buscarEstudiante(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No existe el estudiante con id " + id));
    }

    private void verificarDuplicados(String dni, String correo, Long idActual) {
        boolean dniDuplicado = idActual == null
                ? repository.existsByDni(dni)
                : repository.existsByDniAndIdNot(dni, idActual);
        if (dniDuplicado) {
            throw new RecursoDuplicadoException("Ya existe un estudiante con ese DNI");
        }

        boolean correoDuplicado = idActual == null
                ? repository.existsByCorreo(correo)
                : repository.existsByCorreoAndIdNot(correo, idActual);
        if (correoDuplicado) {
            throw new RecursoDuplicadoException("Ya existe un estudiante con ese correo");
        }
    }
}
