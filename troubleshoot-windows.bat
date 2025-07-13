@echo off
echo === Résolution des Problèmes Windows ===

echo Verification des ports utilisés...
echo Port 3306 (MySQL):
netstat -ano | findstr :3306

echo Port 8080 (API Gateway):
netstat -ano | findstr :8080

echo Port 8761 (Eureka):
netstat -ano | findstr :8761

echo Port 4200 (Frontend):
netstat -ano | findstr :4200

echo.
echo Verification Docker Desktop...
tasklist | findstr "Docker Desktop"

echo.
echo Logs des services (dernières 10 lignes)...
docker-compose logs --tail=10

echo.
echo === Solutions Communes ===
echo 1. Si Docker Desktop n'est pas démarré: Ouvrir Docker Desktop
echo 2. Si ports occupés: Redémarrer ou changer les ports
echo 3. Si erreurs de build: Exécuter clean-docker.bat puis build-and-start.bat
echo 4. Si services ne répondent pas: Attendre plus longtemps ou redémarrer

pause
