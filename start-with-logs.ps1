# Script PowerShell pour démarrer avec surveillance des logs

Write-Host "=== Démarrage avec Surveillance des Logs ===" -ForegroundColor Green

# Vérifier Docker
try {
    docker version | Out-Null
    Write-Host "✓ Docker Desktop actif" -ForegroundColor Green
} catch {
    Write-Host "✗ Docker Desktop non démarré!" -ForegroundColor Red
    Read-Host "Démarrez Docker Desktop et appuyez sur Entrée"
}

# Démarrer les services
Write-Host "Démarrage des services..." -ForegroundColor Yellow
docker-compose up -d

# Surveiller les logs en temps réel
Write-Host "Surveillance des logs (Ctrl+C pour arrêter)..." -ForegroundColor Cyan

try {
    docker-compose logs -f
} catch {
    Write-Host "Surveillance arrêtée" -ForegroundColor Yellow
}

Write-Host "`nServices accessibles:" -ForegroundColor Green
Write-Host "Frontend: http://localhost:4200" -ForegroundColor Cyan
Write-Host "API Gateway: http://localhost:8080" -ForegroundColor Cyan
Write-Host "Eureka: http://localhost:8761" -ForegroundColor Cyan
