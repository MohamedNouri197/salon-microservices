@echo off
echo Starting all microservices...

echo Starting API Gateway...
docker-compose up -d api-gateway

echo Waiting for API Gateway...
timeout /t 10 /nobreak

echo Starting business services...
docker-compose up -d user-service salon-service appointment-service availability-service review-service

echo Waiting for services to register...
timeout /t 20 /nobreak

echo Starting frontend...
docker-compose up -d frontend

echo All services started!
echo Frontend: http://localhost:4200
echo API Gateway: http://localhost:8080
echo Eureka Dashboard: http://localhost:8761
pause
