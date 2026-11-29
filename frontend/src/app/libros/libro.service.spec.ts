import { API_URL } from '../api.config';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { LibroService } from './libro.service';
import { Libro } from './libro.model';

describe('LibroService (HttpTestingController)', () => {
  let service: LibroService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(LibroService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('GET /api/libros devuelve la lista de libros', () => {
    // Arrange
    const respuesta: Libro[] = [
      { id: 1, isbn: '978-1', titulo: 'Clean Code', autor: 'Robert C. Martin', ejemplaresDisponibles: 3, estado: 'DISPONIBLE' }
    ];
    let recibidos: Libro[] = [];
    // Act
    service.listar().subscribe(l => (recibidos = l));
    const req = http.expectOne(`${API_URL}/libros`);
    req.flush(respuesta);
    // Assert
    expect(req.request.method).toBe('GET');
    expect(recibidos.length).toBe(1);
    expect(recibidos[0].estado).toBe('DISPONIBLE');
  });

  it('POST /api/libros envía el libro en el cuerpo y recibe el creado', () => {
    // Arrange
    const nuevo: Libro = { isbn: '978-2', titulo: 'Refactoring', autor: 'Martin Fowler', ejemplaresDisponibles: 2 };
    let creado: Libro | undefined;
    // Act
    service.registrar(nuevo).subscribe(l => (creado = l));
    const req = http.expectOne(`${API_URL}/libros`);
    req.flush({ ...nuevo, id: 7, estado: 'DISPONIBLE' }, { status: 201, statusText: 'Created' });
    // Assert
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(nuevo);
    expect(creado?.id).toBe(7);
  });
});
