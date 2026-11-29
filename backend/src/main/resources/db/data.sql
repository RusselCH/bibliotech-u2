-- Datos iniciales (idempotentes): mismos ids que el perfil dev para que Postman/Newman funcione igual
INSERT INTO libros (isbn, titulo, autor, ejemplares_disponibles) VALUES
  ('978-0132350884', 'Clean Code', 'Robert C. Martin', 3),
  ('978-0201616224', 'The Pragmatic Programmer', 'Andrew Hunt', 2),
  ('978-0134685991', 'Effective Java', 'Joshua Bloch', 0)
ON CONFLICT (isbn) DO NOTHING;
INSERT INTO estudiantes (dni, nombre, estado) VALUES
  ('70000001', 'Ana Quispe', 'ACTIVO'),
  ('70000002', 'Luis Mamani', 'INACTIVO')
ON CONFLICT (dni) DO NOTHING;
