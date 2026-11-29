# ---------- Etapa 1: compilar con Maven y JDK 17 ----------
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
# Primero solo el pom: Docker reutiliza esta capa (dependencias) si el código cambia
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src ./src
# Las pruebas se ejecutan en el pipeline de CI, no al construir la imagen
RUN mvn -B -q -DskipTests package

# ---------- Etapa 2: ejecutar solo con el JRE ----------
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
RUN addgroup -S bibliotech && adduser -S bibliotech -G bibliotech
COPY --from=build /app/target/bibliotech-*.jar app.jar
USER bibliotech
ENV SPRING_PROFILES_ACTIVE=prod \
    JAVA_OPTS="-XX:MaxRAMPercentage=75"
EXPOSE 8081
HEALTHCHECK --interval=15s --timeout=5s --start-period=60s --retries=5 \
  CMD wget -qO- http://localhost:${PORT:-8081}/api/libros > /dev/null || exit 1
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar /app/app.jar"]
