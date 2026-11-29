CREATE TABLE IF NOT EXISTS estudiantes (
    id      BIGSERIAL PRIMARY KEY,
    dni     VARCHAR(8)   NOT NULL UNIQUE,
    nombre  VARCHAR(255) NOT NULL,
    estado  VARCHAR(255) NOT NULL
);
CREATE TABLE IF NOT EXISTS libros (
    id                     BIGSERIAL PRIMARY KEY,
    isbn                   VARCHAR(20)  NOT NULL UNIQUE,
    titulo                 VARCHAR(255) NOT NULL,
    autor                  VARCHAR(255) NOT NULL,
    ejemplares_disponibles INTEGER      NOT NULL
);
CREATE TABLE IF NOT EXISTS prestamos (
    id             BIGSERIAL PRIMARY KEY,
    fecha_prestamo DATE         NOT NULL,
    estado         VARCHAR(255) NOT NULL,
    estudiante_id  BIGINT       NOT NULL REFERENCES estudiantes(id),
    libro_id       BIGINT       NOT NULL REFERENCES libros(id)
);
