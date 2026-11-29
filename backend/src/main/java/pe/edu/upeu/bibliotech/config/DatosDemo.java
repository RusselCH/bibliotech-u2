package pe.edu.upeu.bibliotech.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import pe.edu.upeu.bibliotech.model.EstadoEstudiante;
import pe.edu.upeu.bibliotech.model.Estudiante;
import pe.edu.upeu.bibliotech.model.Libro;
import pe.edu.upeu.bibliotech.repository.EstudianteRepository;
import pe.edu.upeu.bibliotech.repository.LibroRepository;

/** Datos de ejemplo para el perfil "dev" (H2 en memoria): Cypress y Newman parten de aquí. */
@Configuration
@Profile("dev")
public class DatosDemo {

    @Bean
    CommandLineRunner cargarDatos(LibroRepository libros, EstudianteRepository estudiantes) {
        return args -> {
            libros.save(new Libro(null, "978-0132350884", "Clean Code", "Robert C. Martin", 3));
            libros.save(new Libro(null, "978-0201616224", "The Pragmatic Programmer", "Andrew Hunt", 2));
            libros.save(new Libro(null, "978-0134685991", "Effective Java", "Joshua Bloch", 0));
            estudiantes.save(new Estudiante(null, "70000001", "Ana Quispe", EstadoEstudiante.ACTIVO));
            estudiantes.save(new Estudiante(null, "70000002", "Luis Mamani", EstadoEstudiante.INACTIVO));
        };
    }
}
