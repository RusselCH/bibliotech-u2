import { API_URL } from '../api.config';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PrestamosComponent } from './prestamos.component';
import { Estudiante } from './prestamo.model';

const API = API_URL;
const libro = { id: 10, isbn: '978-1', titulo: 'Clean Code', autor: 'Robert C. Martin', ejemplaresDisponibles: 2 };
const estudiante: Estudiante = { id: 1, dni: '70123456', nombre: 'Ana Quispe', estado: 'ACTIVO' };

describe('PrestamosComponent (Pantalla 2 · Préstamos)', () => {
  let fixture: ComponentFixture<PrestamosComponent>;
  let component: PrestamosComponent;
  let http: HttpTestingController;
  let html: HTMLElement;

  function responderCarga(prestamos: unknown[] = []) {
    http.expectOne(`${API}/prestamos`).flush(prestamos);
    http.expectOne(`${API}/estudiantes`).flush([estudiante]);
    http.expectOne(`${API}/libros`).flush([libro]);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PrestamosComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();
    fixture = TestBed.createComponent(PrestamosComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    html = fixture.nativeElement;
    fixture.detectChanges();
    responderCarga([{ id: 5, fechaPrestamo: '2026-11-28', estado: 'ACTIVO', estudiante, libro }]);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('carga estudiantes y libros en los selectores y lista los préstamos', () => {
    expect(html.querySelectorAll('[data-cy="select-libro"] option').length).toBe(2);
    expect(html.querySelector('[data-cy="select-libro"]')?.textContent).toContain('2 ejemplares');
    expect(html.querySelectorAll('[data-cy="fila-prestamo"]').length).toBe(1);
  });

  it('registra un préstamo (RN-03) y muestra la confirmación', () => {
    component.formPrestamo.setValue({ estudianteId: 1, libroId: 10 });
    component.registrarPrestamo();
    const req = http.expectOne({ method: 'POST', url: `${API}/prestamos` });
    expect(req.request.body).toEqual({ estudianteId: 1, libroId: 10 });
    req.flush({ id: 6, fechaPrestamo: '2026-11-28', estado: 'ACTIVO', estudiante, libro: { ...libro, ejemplaresDisponibles: 1 } });
    responderCarga();
    fixture.detectChanges();
    expect(html.querySelector('[data-cy="mensaje-ok"]')?.textContent).toContain('Préstamo registrado');
  });

  it('muestra el mensaje de la regla cuando el backend rechaza (estudiante INACTIVO)', () => {
    component.formPrestamo.setValue({ estudianteId: 1, libroId: 10 });
    component.registrarPrestamo();
    http.expectOne({ method: 'POST', url: `${API}/prestamos` })
      .flush({ mensaje: 'El estudiante no está ACTIVO' }, { status: 400, statusText: 'Bad Request' });
    fixture.detectChanges();
    expect(html.querySelector('[data-cy="mensaje-error"]')?.textContent).toContain('no está ACTIVO');
  });

  it('no envía nada si falta seleccionar estudiante o libro', () => {
    component.registrarPrestamo();
    expect(component.error).toBe('Seleccione un estudiante y un libro');
    http.expectNone({ method: 'POST', url: `${API}/prestamos` });
  });

  it('devuelve un préstamo (RN-04) con PUT', () => {
    (html.querySelector('[data-cy="btn-devolver"]') as HTMLButtonElement).click();
    const req = http.expectOne(`${API}/prestamos/5/devolucion`);
    expect(req.request.method).toBe('PUT');
    req.flush({ id: 5, estado: 'DEVUELTO' });
    responderCarga();
    fixture.detectChanges();
    expect(component.mensaje).toContain('devuelto');
  });

  it('muestra 404 al devolver un préstamo que ya no existe', () => {
    component.devolver({ id: 99, fechaPrestamo: '', estado: 'ACTIVO', estudiante, libro });
    http.expectOne(`${API}/prestamos/99/devolucion`)
      .flush({ mensaje: 'El préstamo no existe' }, { status: 404, statusText: 'Not Found' });
    expect(component.error).toBe('El préstamo no existe');
  });

  it('registra un estudiante con DNI de 8 dígitos', () => {
    component.formEstudiante.setValue({ dni: '71234567', nombre: 'Luis Mamani' });
    component.registrarEstudiante();
    http.expectOne({ method: 'POST', url: `${API}/estudiantes` })
      .flush({ id: 2, dni: '71234567', nombre: 'Luis Mamani', estado: 'ACTIVO' }, { status: 201, statusText: 'Created' });
    responderCarga();
    expect(component.mensaje).toContain('Luis Mamani');
  });

  it('rechaza un DNI de 7 dígitos sin llamar al backend', () => {
    component.formEstudiante.setValue({ dni: '7123456', nombre: 'Luis' });
    component.registrarEstudiante();
    expect(component.error).toContain('8 dígitos');
    http.expectNone({ method: 'POST', url: `${API}/estudiantes` });
  });

  it('usa un mensaje genérico si el error no trae mensaje', () => {
    component.formEstudiante.setValue({ dni: '71234567', nombre: 'Luis' });
    component.registrarEstudiante();
    http.expectOne({ method: 'POST', url: `${API}/estudiantes` })
      .flush(null, { status: 500, statusText: 'Server Error' });
    expect(component.error).toBe('Ocurrió un error inesperado');
  });
});
