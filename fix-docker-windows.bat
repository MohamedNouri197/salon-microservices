@echo off
echo === Diagnostic Docker pour Windows ===

echo Verification de Docker Desktop...
docker version
if %errorlevel% neq 0 (
    echo ERREUR: Docker Desktop n'est pas demarré!
    echo 1. Ouvrez Docker Desktop
    echo 2. Attendez que l'icone devienne verte
    echo 3. Relancez ce script
    pause
    exit /b 1
)

echo Docker Desktop est actif!

echo.
echo Verification des images existantes...
docker images | findstr salon-microservices

echo.
echo Nettoyage des anciens conteneurs...
docker-compose down -v

echo.
echo Construction forcée de toutes les images...
docker-compose build --no-cache

echo.
echo Images construites avec succès!
docker images | findstr salon-microservices

pause
