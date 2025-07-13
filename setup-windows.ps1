# PowerShell script pour la configuration initiale sur Windows

Write-Host "=== Configuration initiale pour Windows ===" -ForegroundColor Green

# Vérifier les prérequis
Write-Host "Vérification des prérequis..." -ForegroundColor Yellow

# Java
try {
    $javaVersion = java -version 2>&1 | Select-String "version"
    Write-Host "✓ Java trouvé: $javaVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Java 17 requis. Téléchargez depuis: https://adoptium.net/" -ForegroundColor Red
}

# Node.js
try {
    $nodeVersion = node -v
    Write-Host "✓ Node.js trouvé: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js requis. Téléchargez depuis: https://nodejs.org/" -ForegroundColor Red
}

# Docker
try {
    $dockerVersion = docker -v
    Write-Host "✓ Docker trouvé: $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Docker requis. Téléchargez Docker Desktop depuis: https://www.docker.com/products/docker-desktop" -ForegroundColor Red
}

# Maven
try {
    $mavenVersion = mvn -v | Select-String "Apache Maven"
    Write-Host "✓ Maven trouvé: $mavenVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Maven requis. Téléchargez depuis: https://maven.apache.org/download.cgi" -ForegroundColor Red
}

Write-Host "`n=== Instructions de démarrage ===" -ForegroundColor Green
Write-Host "1. Exécutez: build.bat" -ForegroundColor Cyan
Write-Host "2. Exécutez: start-infrastructure.bat" -ForegroundColor Cyan
Write-Host "3. Attendez 30 secondes" -ForegroundColor Cyan
Write-Host "4. Exécutez: start-all-services.bat" -ForegroundColor Cyan
Write-Host "5. Utilisez: check-services.bat pour vérifier" -ForegroundColor Cyan

Read-Host "Appuyez sur Entrée pour continuer..."
