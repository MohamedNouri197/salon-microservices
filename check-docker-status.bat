@echo off
echo === Diagnostic Complet Docker ===

echo 1. Status Docker Desktop...
docker version
echo.

echo 2. Status Docker Compose...
docker-compose version
echo.

echo 3. Images disponibles...
docker images
echo.

echo 4. Conteneurs en cours...
docker ps -a
echo.

echo 5. Réseaux Docker...
docker network ls
echo.

echo 6. Volumes Docker...
docker volume ls
echo.

echo 7. Espace disque Docker...
docker system df
echo.

pause
