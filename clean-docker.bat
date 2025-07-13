@echo off
echo === Nettoyage Complet Docker ===

echo Arrêt de tous les conteneurs...
docker-compose down -v

echo Suppression des images du projet...
for /f "tokens=1" %%i in ('docker images -q salon-microservices*') do docker rmi %%i

echo Nettoyage des images non utilisées...
docker image prune -f

echo Nettoyage des volumes non utilisés...
docker volume prune -f

echo Nettoyage des réseaux non utilisés...
docker network prune -f

echo Nettoyage terminé!
pause
