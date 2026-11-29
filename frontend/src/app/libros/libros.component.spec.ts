import { API_URL } from '../api.config';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { LibrosComponent } from './libros.component';

const URL = `${API_URL}/libros`;

describe('LibrosComponent (Pantalla 1 · Catálogo)', () => {
  let fixture: ComponentFixture<LibrosComponent>;
  let component: LibrosComponent;
  let http: HttpTestingController;
  let html: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LibrosComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
    fixture = TestBed.createComponent(LibrosComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    html = fixture.nativeElement;
    fixture.detectChanges(); // ngOnInit → GET
    http.expectOne(URL).flush([
      { id: 1, isbn: '978-1', titulo: 'Clean Code', autor: 'Robert C. Martin', ejemplaresDisponibles: 3, estado: 'DISPONIBLE' },
      { id: 2, isbn: '978-2', titulo: 'Effective Java', autor: 'Joshua Bloch', ejemplaresDisponibles: 0, estado: 'NO DISPONIBLE' }
    ]);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('lista los libros del backend con su estado', () => {
    const filas = html.querySelectorAll('[data-cy="fila-libro"]');
    expect(filas.length).toBe(2);
    expect(filas[0].textContent).toContain('Clean Code');
    expect(filas[1].textContent).toContain('NO DISPONIBLE');
  });

  it('el ISBN es obligatorio: muestra el error y no llama al backend', () => {
    // Arrange
    component.form.setValue({ isbn: '', titulo: 'Clean Code', autor: 'Robert', ejemplaresDisponibles: 1 });
    // Act
    component.registrar();
    fixture.detectChanges();
    // Assert
    expect(component.form.controls.isbn.hasError('required')).toBeTrue();
    expect(html.querySelector('[data-cy="error-isbn"]')?.textContent).toContain('obligatorio');
    http.expectNone({ method: 'POST', url: URL });
  });

  it('los ejemplares no pueden ser negativos', () => {
    // Arrange
    component.form.setValue({ isbn: '978-3', titulo: 'Libro', autor: 'Autor', ejemplaresDisponibles: -1 });
    // Act
    component.registrar();
    fixture.detectChanges();
    // Assert
    expect(component.form.controls.ejemplaresDisponibles.hasError('min')).toBeTrue();
    expect(html.querySelector('[data-cy="error-ejemplares"]')).not.toBeNull();
    http.expectNone({ method: 'POST', url: URL });
  });

  it('0 ejemplares es un valor válido (borde)', () => {
    component.form.setValue({ isbn: '978-3', titulo: 'Libro', autor: 'Autor', ejemplaresDisponibles: 0 });
    expect(component.form.valid).toBeTrue();
  });

  it('formulario válido: hace POST, muestra el mensaje y recarga la lista', () => {
    // Arrange
    component.form.setValue({ isbn: '978-3', titulo: 'Refactoring', autor: 'Martin Fowler', ejemplaresDisponibles: 2 });
    // Act
    component.registrar();
    const post = http.expectOne({ method: 'POST', url: URL });
    post.flush({ id: 3, isbn: '978-3', titulo: 'Refactoring', autor: 'Martin Fowler', ejemplaresDisponibles: 2, estado: 'DISPONIBLE' });
    http.expectOne({ method: 'GET', url: URL }).flush([]);
    fixture.detectChanges();
    // Assert
    expect(post.request.body.isbn).toBe('978-3');
    expect(html.querySelector('[data-cy="mensaje-ok"]')?.textContent).toContain('Refactoring');
  });

  it('muestra el mensaje del backend cuando rechaza el libro (ISBN repetido)', () => {
    // Arrange
    component.form.setValue({ isbn: '978-1', titulo: 'Copia', autor: 'X', ejemplaresDisponibles: 1 });
    // Act
    component.registrar();
    http.expectOne({ method: 'POST', url: URL })
      .flush({ mensaje: 'El ISBN 978-1 ya está registrado en el catálogo' }, { status: 400, statusText: 'Bad Request' });
    fixture.detectChanges();
    // Assert
    expect(html.querySelector('[data-cy="mensaje-error"]')?.textContent).toContain('ya está registrado');
  });

  it('avisa si el backend no responde', () => {
    component.cargar();
    http.expectOne(URL).error(new ProgressEvent('error'));
    fixture.detectChanges();
    expect(component.error).toBe('No se pudo conectar con el servidor');
  });
});
