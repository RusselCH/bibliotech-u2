package pe.edu.upeu.bibliotech.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.edu.upeu.bibliotech.dto.LibroRequest;
import pe.edu.upeu.bibliotech.exception.RecursoNoEncontradoException;
import pe.edu.upeu.bibliotech.exception.ReglaNegocioException;
import pe.edu.upeu.bibliotech.model.Libro;
import pe.edu.upeu.bibliotech.repository.LibroRepository;

import java.util.List;

@Service
public class LibroService {

    private final LibroRepository libroRepository;
    private final LibroValidador validador = new LibroValidador();

    public LibroService(LibroRepository libroRepository) {
        this.libroRepository = libroRepository;
    }

    public List<Libro> listar() {
        return libroRepository.findAll();
    }

    public Libro buscar(Long id) {
        return libroRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("El libro no existe"));
    }

    /** RN-01: registrar libro. */
    @Transactional
    public Libro registrar(LibroRequest datos) {
        validador.validar(datos);
        String isbn = datos.isbn().trim();
        if (libroRepository.existsByIsbn(isbn)) {
            throw new ReglaNegocioException("El ISBN " + isbn + " ya está registrado en el catálogo");
        }
        Libro libro = new Libro(null, isbn, datos.titulo().trim(), datos.autor().trim(),
                datos.ejemplaresDisponibles());
        return libroRepository.save(libro);
    }
}
