#!/bin/bash

echo "Building all microservices..."

# Build Config Server
echo "Building Config Server..."
cd config-server
mvn clean package -DskipTests
cd ..

# Build Eureka Server
echo "Building Eureka Server..."
cd eureka-server
mvn clean package -DskipTests
cd ..

# Build API Gateway
echo "Building API Gateway..."
cd api-gateway
mvn clean package -DskipTests
cd ..

# Build User Service
echo "Building User Service..."
cd user-service
mvn clean package -DskipTests
cd ..

# Build Salon Service
echo "Building Salon Service..."
cd salon-service
mvn clean package -DskipTests
cd ..

# Build Appointment Service
echo "Building Appointment Service..."
cd appointment-service
mvn clean package -DskipTests
cd ..

# Build Availability Service
echo "Building Availability Service..."
cd availability-service
mvn clean package -DskipTests
cd ..

# Install dependencies for Review Service
echo "Installing dependencies for Review Service..."
cd review-service
npm install
cd ..

# Build Frontend
echo "Building Frontend..."
cd frontend
npm install
cd ..

echo "All services built successfully!"
echo "Run 'docker-compose up --build' to start the application"
