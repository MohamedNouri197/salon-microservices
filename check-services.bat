@echo off
echo Checking all services status...

echo.
echo === Docker Containers Status ===
docker-compose ps

echo.
echo === Eureka Registered Services ===
curl -s http://localhost:8761/eureka/apps | findstr "application" || echo "Eureka not accessible"

echo.
echo === Testing API Endpoints ===
echo Testing Users API...
curl -s http://localhost:8080/api/users || echo "Users API not ready"

echo Testing Salons API...
curl -s http://localhost:8080/api/salons || echo "Salons API not ready"

echo Testing Reviews API...
curl -s http://localhost:3000/health || echo "Reviews API not ready"

echo.
echo === Service URLs ===
echo Frontend: http://localhost:4200
echo API Gateway: http://localhost:8080
echo Eureka Dashboard: http://localhost:8761
echo Review Service: http://localhost:3000
pause
