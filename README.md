# BiblioTech · Estrategia integral de pruebas del software

Pruebas y Despliegue del Software · Universidad Peruana Unión · Productos Académicos U1 y U2

Sistema de préstamos de biblioteca (Spring Boot 3 + Angular 19) con su estrategia de pruebas por niveles:
JUnit 5, camino básico, Mockito, JaCoCo, @WebMvcTest, @SpringBootTest, Angular (TestBed /
HttpTestingController), Cypress y Postman/Newman.

## Entorno

| Herramienta | Versión usada |
|---|---|
| Java (JDK) | 17 |
| Maven | 3.9.11 (incluido con `mvnw` / `mvnw.cmd`, se descarga solo) |
| Spring Boot | 3.4.5 |
| Node.js | 20 o 22 |
| Angular CLI | 19 |
| Cypress | 14 |
| Newman | 6 |
| PostgreSQL | 16/17 (opcional: el perfil `demo` usa H2 en memoria) |

## Estructura

```
bibliotech/
├── backend/            Spring Boot (controller, service, repository, model)
│   └── src/test/java/pe/edu/upeu/bibliotech/
│       ├── unitarias/      JUnit 5 (RN-01, RN-02) + camino básico (RN-03, RN-04)
│       ├── mockito/        PrestamoService, LibroService, EstudianteService con @Mock
│       └── integracion/    @WebMvcTest y @SpringBootTest
├── frontend/           Angular: libros/ (Pantalla 1) y prestamos/ (Pantalla 2) + *.spec.ts
├── e2e/                Cypress: 3 flujos
├── postman/            coleccion.json y entorno.json
└── docs/               informe, grafos de flujo y capturas
```

## Reglas de negocio

| Código | Función | Endpoint |
|---|---|---|
| RN-01 | Registrar libro (ISBN obligatorio y único, título y autor obligatorios, ejemplares ≥ 0) | `GET/POST /api/libros`, `GET /api/libros/{id}` |
| RN-02 | Registrar estudiante (DNI de 8 dígitos y único, nombre obligatorio, estado ACTIVO) | `GET/POST /api/estudiantes` |
| RN-03 | Registrar préstamo (libro existe, ejemplares > 0, estudiante ACTIVO, máx. 3 activos) | `GET/POST /api/prestamos` |
| RN-04 | Devolver libro (préstamo existe y ACTIVO; sube un ejemplar) | `PUT /api/prestamos/{id}/devolucion` |

## Cómo ejecutar

### 1. Backend

```bash
cd backend
# Windows: mvnw.cmd ...   Linux/Mac/Git Bash: ./mvnw ...
mvnw.cmd test                                  # unitarias + camino básico + Mockito
mvnw.cmd verify                                # + @WebMvcTest/@SpringBootTest + JaCoCo (mínimo 80 %)
mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=demo   # API en :8081 con H2 y datos de ejemplo
```

Reporte de cobertura: `backend/target/site/jacoco-total/index.html`.

Perfiles: `dev` (por defecto, H2) y `prod` (PostgreSQL; credenciales solo por variables de entorno `DB_URL` o `DB_HOST/DB_PORT/DB_NAME`, `DB_USER`, `DB_PASSWORD`).

### 2. Frontend

```bash
cd frontend
npm install
npx ng test --watch=false --code-coverage     # pruebas Angular (reporte en coverage/)
npx ng serve                                  # http://localhost:4200
```

### 3. E2E con Cypress (backend en perfil dev + frontend levantados)

```bash
cd e2e
npm install
npx cypress run
```

### 4. API con Newman (backend en perfil dev o Docker Compose)

```bash
npm install -g newman
newman run postman/coleccion.json -e postman/entorno.json
```

> La colección y el flujo 3 de Cypress usan los datos de ejemplo (perfil `dev` o `db/data.sql` en prod)
> (estudiante 2 INACTIVO, libro 3 sin ejemplares). Reinicie el backend para partir de cero.

## Unidad 2 · Pipeline CI/CD y despliegue con contenedores

```
feature/* ──PR──▶ develop ──PR (release)──▶ main ──▶ cd.yml ──▶ GHCR (imágenes vX.Y.Z) + Render (HTTPS)
     └── ci.yml en cada push y PR: mvn verify + JaCoCo · ng test · docker compose + Newman · SonarCloud
```

| Pieza | Archivo |
|---|---|
| Integración continua | `.github/workflows/ci.yml` |
| Publicación de imágenes y verificación del despliegue | `.github/workflows/cd.yml` |
| Rendimiento (JMeter) y seguridad (Trivy, npm audit) | `.github/workflows/calidad.yml`, `performance/` |
| Contenedores | `backend/Dockerfile`, `frontend/Dockerfile`, `docker-compose.yml`, `.env.example` |
| Despliegue en la nube (Blueprint) | `render.yaml` |
| Política de ramas y revisión | `docs/politica-de-ramas.md` |
| Estrategia de entrega y rollback | `docs/estrategia-de-entrega.md` |

### Levantar todo con Docker

```bash
cp .env.example .env          # cambiar la contraseña; .env nunca se sube
docker compose up -d --build  # PostgreSQL + backend + frontend
docker compose ps             # los tres contenedores activos
# Frontend: http://localhost:4200   ·   API: http://localhost:8081/api/libros
```

### Imágenes publicadas

```bash
docker pull ghcr.io/russelch/bibliotech-backend:1.0.0
docker pull ghcr.io/russelch/bibliotech-frontend:1.0.0
```

### Rendimiento local con JMeter

```bash
jmeter -n -t performance/bibliotech.jmx -Jusuarios=30 -Jrampa=10 -Jiteraciones=10 -l carga.jtl -e -o reporte
```
