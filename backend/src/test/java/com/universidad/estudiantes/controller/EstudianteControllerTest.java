package com.universidad.estudiantes.controller;

import com.universidad.estudiantes.entity.Estudiante;
import com.universidad.estudiantes.repository.EstudianteRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(EstudianteController.class)
class EstudianteControllerTest {

    private static final String ESTUDIANTE_VALIDO = """
            {
              "nombres": "Ana María",
              "apellidos": "Torres Quispe",
              "dni": "70123456",
              "correo": "ana.torres@example.edu",
              "carrera": "Ingeniería de Sistemas",
              "edad": 20
            }
            """;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private EstudianteRepository repository;

    @Test
    void registrarConDatosValidosDevuelve201() throws Exception {
        when(repository.existsByDni("70123456")).thenReturn(false);
        when(repository.existsByCorreo("ana.torres@example.edu")).thenReturn(false);
        when(repository.save(any(Estudiante.class))).thenAnswer(invocacion -> {
            Estudiante estudiante = invocacion.getArgument(0);
            estudiante.setId(1L);
            return estudiante;
        });

        mockMvc.perform(post("/api/estudiantes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(ESTUDIANTE_VALIDO))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.edad").value(20));
    }

    @Test
    void registrarConDniInvalidoDevuelve400ConDetalleDeCampo() throws Exception {
        String estudianteInvalido = ESTUDIANTE_VALIDO.replace("70123456", "abc");

        mockMvc.perform(post("/api/estudiantes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(estudianteInvalido))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.estado").value(400))
                .andExpect(jsonPath("$.detalles.dni").exists());
    }

    @Test
    void registrarConEdadFueraDeRangoDevuelve400() throws Exception {
        String estudianteInvalido = ESTUDIANTE_VALIDO.replace("\"edad\": 20", "\"edad\": 14");

        mockMvc.perform(post("/api/estudiantes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(estudianteInvalido))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detalles.edad").exists());
    }

    @Test
    void registrarConDniDuplicadoDevuelve409() throws Exception {
        when(repository.existsByDni("70123456")).thenReturn(true);

        mockMvc.perform(post("/api/estudiantes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(ESTUDIANTE_VALIDO))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.estado").value(409))
                .andExpect(jsonPath("$.mensaje").value(
                        "Ya existe un estudiante con ese DNI"));
    }

    @Test
    void buscarIdInexistenteDevuelve404Uniforme() throws Exception {
        when(repository.findById(9999L)).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/estudiantes/9999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.estado").value(404))
                .andExpect(jsonPath("$.fecha").exists())
                .andExpect(jsonPath("$.mensaje").value(
                        "No existe el estudiante con id 9999"));
    }
}
