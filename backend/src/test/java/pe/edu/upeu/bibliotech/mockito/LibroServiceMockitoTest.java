package pe.edu.upeu.bibliotech.mockito;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import pe.edu.upeu.bibliotech.dto.LibroRequest;
import pe.edu.upeu.bibliotech.exception.RecursoNoEncontradoException;
import pe.edu.upeu.bibliotech.exception.ReglaNegocioException;
import pe.edu.upeu.bibliotech.model.Libro;
import pe.edu.upeu.bibliotech.repository.LibroRepository;
import pe.edu.upeu.bibliotech.service.LibroService;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("Mockito · LibroService (RN-01, unicidad del ISBN)")
class LibroServiceMockitoTest {

    @Mock private LibroRepository libroRepository;
    @InjectMocks private LibroService libroService;

    @Test
    @DisplayName("Registro exitoso: limpia espacios y guarda")
    void registroExitosoGuarda() {
        // Arrange
        LibroRequest datos = new LibroRequest(" 978-1 ", " Clean Code ", "Robert C. Martin", 4);
        when(libroRepository.existsByIsbn("978-1")).thenReturn(false);
        when(libroRepository.save(any(Libro.class))).thenAnswer(i -> i.getArgument(0));
        // Act
        Libro libro = libroService.registrar(datos);
        // Assert
        verify(libroRepository).save(any(Libro.class));
        assertEquals("978-1", libro.getIsbn());
        assertEquals("Clean Code", libro.getTitulo());
        assertEquals("DISPONIBLE", libro.getEstado());
    }

    @Test
    @DisplayName("ISBN duplicado → rechazo y nunca guarda")
    void isbnDuplicadoNoGuarda() {
        // Arrange
        when(libroRepository.existsByIsbn("978-1")).thenReturn(true);
        // Act
        ReglaNegocioException error = assertThrows(ReglaNegocioException.class,
                () -> libroService.registrar(new LibroRequest("978-1", "Otro", "Otro", 1)));
        // Assert
        assertEquals("El ISBN 978-1 ya está registrado en el catálogo", error.getMessage());
        verify(libroRepository, never()).save(any());
    }

    @Test
    @DisplayName("Datos inválidos → ni siquiera consulta la base")
    void datosInvalidosNoConsultan() {
        assertThrows(ReglaNegocioException.class,
                () -> libroService.registrar(new LibroRequest("978-1", "Clean Code", "Robert", -3)));
        verify(libroRepository, never()).existsByIsbn(any());
        verify(libroRepository, never()).save(any());
    }

    @Test
    @DisplayName("Buscar un libro inexistente → 404")
    void buscarInexistente() {
        when(libroRepository.findById(9L)).thenReturn(Optional.empty());
        assertThrows(RecursoNoEncontradoException.class, () -> libroService.buscar(9L));
    }

    @Test
    @DisplayName("Listar devuelve los libros del repositorio")
    void listar() {
        when(libroRepository.findAll()).thenReturn(List.of(new Libro(1L, "1", "A", "B", 1)));
        assertEquals(1, libroService.listar().size());
    }
}
