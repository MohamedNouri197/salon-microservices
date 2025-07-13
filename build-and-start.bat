@echo off
echo === Construction et Démarrage Complet ===

echo Etape 1: Verification Docker Desktop...
docker version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERREUR: Docker Desktop n'est pas démarré!
    echo Veuillez démarrer Docker Desktop et réessayer.
    pause
    exit /b 1
)

echo Etape 2: Nettoyage...
docker-compose down -v

echo Etape 3: Construction des services Java...
echo Construction Config Server...
cd config-server
call mvn clean package -DskipTests -q
if %errorlevel% neq 0 (
    echo ERREUR lors de la construction du Config Server
    pause
    exit /b 1
)
cd ..

echo Construction Eureka Server...
cd eureka-server
call mvn clean package -DskipTests -q
cd ..

echo Construction API Gateway...
cd api-gateway
call mvn clean package -DskipTests -q
cd ..

echo Construction User Service...
cd user-service
call mvn clean package -DskipTests -q
cd ..

echo Construction Salon Service...
cd salon-service
call mvn clean package -DskipTests -q
cd ..

echo Construction Appointment Service...
cd appointment-service
call mvn clean package -DskipTests -q
cd ..

echo Construction Availability Service...
cd availability-service
call mvn clean package -DskipTests -q
cd ..

echo Etape 4: Installation dépendances Node.js...
cd review-service
call npm install --silent
cd ..

cd frontend
call npm install --silent
cd ..

echo Etape 5: Construction des images Docker...
docker-compose build

echo Etape 6: Démarrage de l'infrastructure...
docker-compose up -d mysql-db config-server eureka-server

echo Attente du démarrage de l'infrastructure (45 secondes)...
timeout /t 45 /nobreak

echo Etape 7: Démarrage de l'API Gateway...
docker-compose up -d api-gateway

echo Attente de l'API Gateway (15 secondes)...
timeout /t 15 /nobreak

echo Etape 8: Démarrage des services métier...
docker-compose up -d user-service salon-service appointment-service availability-service review-service

echo Attente des services métier (20 secondes)...
timeout /t 20 /nobreak

echo Etape 9: Démarrage du frontend...
docker-compose up -d frontend

echo.
echo === DÉMARRAGE TERMINÉ ===
echo Frontend: http://localhost:4200
echo API Gateway: http://localhost:8080
echo Eureka Dashboard: http://localhost:8761
echo.

pause
