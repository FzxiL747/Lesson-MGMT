# Stage 1: Build
FROM maven:3.9.6-eclipse-temurin-21 AS build
WORKDIR /app
# Copy the pom.xml and source code
COPY pom.xml .
COPY src ./src
# Package the application
RUN mvn clean package -DskipTests

# Stage 2: Run
FROM eclipse-temurin:21-jre
WORKDIR /app
# Copy the built jar from the build stage
COPY --from=build /app/target/lesson-management-api-0.0.1-SNAPSHOT.jar app.jar
# The application runs on port 8081
EXPOSE 8081
# Run the jar
ENTRYPOINT ["java", "-jar", "app.jar"]
