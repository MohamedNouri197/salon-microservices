@echo off
echo Building all microservices for Windows...

echo Building Config Server...
cd config-server
call mvn clean package -DskipTests
cd ..

echo Building Eureka Server...
cd eureka-server
call mvn clean package -DskipTests
cd ..

echo Building API Gateway...
cd api-gateway
call mvn clean package -DskipTests
cd ..

echo Building User Service...
cd user-service
call mvn clean package -DskipTests
cd ..

echo Building Salon Service...
cd salon-service
call mvn clean package -DskipTests
cd ..

echo Building Appointment Service...
cd appointment-service
call mvn clean package -DskipTests
cd ..

echo Building Availability Service...
cd availability-service
call mvn clean package -DskipTests
cd ..

echo Installing dependencies for Review Service...
cd review-service
call npm install
cd ..

echo Building Frontend...
cd frontend
call npm install
cd ..

echo All services built successfully!
echo Run 'docker-compose up --build' to start the application
pause
