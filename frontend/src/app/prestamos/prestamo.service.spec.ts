import { API_URL } from '../api.config';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PrestamoService } from './prestamo.service';

const API = API_URL;

describe('PrestamoService (HttpTestingController)', () => {
  let service: PrestamoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(PrestamoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('POST /api/prestamos envía estudianteId y libroId', () => {
    service.registrar(1, 10).subscribe();
    const req = http.expectOne(`${API}/prestamos`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ estudianteId: 1, libroId: 10 });
    req.flush({});
  });

  it('PUT /api/prestamos/{id}/devolucion', () => {
    service.devolver(5).subscribe();
    const req = http.expectOne(`${API}/prestamos/5/devolucion`);
    expect(req.request.method).toBe('PUT');
    req.flush({});
  });

  it('GET de préstamos y estudiantes; POST de estudiante', () => {
    service.listar().subscribe();
    service.listarEstudiantes().subscribe();
    service.registrarEstudiante({ dni: '70123456', nombre: 'Ana' }).subscribe();
    expect(http.expectOne(`${API}/prestamos`).request.method).toBe('GET');
    const estudiantes = http.match(`${API}/estudiantes`);
    expect(estudiantes.map(r => r.request.method)).toEqual(['GET', 'POST']);
    estudiantes.forEach(r => r.flush({}));
    http.match(() => true).forEach(r => r.flush([]));
  });
});
