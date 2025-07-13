@echo off
echo === Démarrage Rapide (si déjà construit) ===

echo Verification Docker Desktop...
docker version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERREUR: Docker Desktop n'est pas démarré!
    pause
    exit /b 1
)

echo Démarrage de tous les services...
docker-compose up -d

echo Attente du démarrage complet (60 secondes)...
timeout /t 60 /nobreak

echo Vérification des services...
docker-compose ps

echo.
echo Services démarrés!
echo Frontend: http://localhost:4200
echo API Gateway: http://localhost:8080
echo Eureka Dashboard: http://localhost:8761

pause
