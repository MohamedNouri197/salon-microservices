@echo off
echo Starting infrastructure services...
echo This will start MySQL, Config Server, and Eureka Server

docker-compose up -d mysql-db config-server eureka-server

echo Waiting for services to start...
timeout /t 30 /nobreak

echo Checking Eureka status...
curl http://localhost:8761 || echo Eureka not ready yet, please wait...

echo Infrastructure started!
echo You can check Eureka at: http://localhost:8761
pause
