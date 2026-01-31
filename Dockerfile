# -----------------------------
# Stage 1: Build
# -----------------------------
FROM eclipse-temurin:25-jdk AS builder

# Install Maven (minimal)
RUN apt-get update && apt-get install -y maven && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy project files
COPY pom.xml ./
COPY .mvn .mvn
COPY src src

# Build the Spring Boot jar
RUN mvn clean package -DskipTests

# -----------------------------
# Stage 2: Runtime
# -----------------------------
FROM eclipse-temurin:25-jdk-alpine

WORKDIR /app

# Copy the built jar from the builder stage
COPY --from=builder /app/target/*.jar app.jar

EXPOSE 8080

# Use non-root user (best practice)
RUN addgroup -S spring && adduser -S spring -G spring
USER spring

ENTRYPOINT ["java","-jar","app.jar"]
