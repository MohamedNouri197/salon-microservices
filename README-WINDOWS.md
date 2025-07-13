# Guide de Démarrage pour Windows

## Prérequis Windows

### 1. Installer les outils nécessaires

**Java 17:**
- Télécharger depuis: https://adoptium.net/
- Ajouter JAVA_HOME aux variables d'environnement
- Vérifier: `java -version`

**Node.js 18+:**
- Télécharger depuis: https://nodejs.org/
- Vérifier: `node -v` et `npm -v`

**Maven:**
- Télécharger depuis: https://maven.apache.org/download.cgi
- Ajouter au PATH
- Vérifier: `mvn -v`

**Docker Desktop:**
- Télécharger depuis: https://www.docker.com/products/docker-desktop
- Démarrer Docker Desktop
- Vérifier: `docker -v` et `docker-compose -v`

**Git (optionnel):**
- Télécharger depuis: https://git-scm.com/download/win

### 2. Configuration initiale

\`\`\`cmd
# Ouvrir PowerShell en tant qu'administrateur
PowerShell -ExecutionPolicy Bypass -File setup-windows.ps1
\`\`\`

## Étapes de Démarrage

### Méthode 1: Démarrage par étapes (Recommandé)

**Étape 1: Construction des services**
\`\`\`cmd
# Ouvrir Command Prompt dans le dossier du projet
build.bat
\`\`\`

**Étape 2: Démarrer l'infrastructure**
\`\`\`cmd
start-infrastructure.bat
\`\`\`
*Attendre que le script se termine (environ 30 secondes)*

**Étape 3: Démarrer tous les services**
\`\`\`cmd
start-all-services.bat
\`\`\`

**Étape 4: Vérifier le statut**
\`\`\`cmd
check-services.bat
\`\`\`

### Méthode 2: Démarrage complet

\`\`\`cmd
# Construction et démarrage en une fois
build.bat
docker-compose up --build
\`\`\`

### Méthode 3: Démarrage manuel avec Docker Desktop

1. **Ouvrir Docker Desktop**
2. **Construire les services:**
   \`\`\`cmd
   build.bat
   \`\`\`
3. **Dans Docker Desktop:**
   - Aller dans l'onglet "Compose"
   - Importer le fichier `docker-compose.yml`
   - Cliquer sur "Start"

## Vérification du Système

### URLs d'accès:
- **Frontend Angular**: http://localhost:4200
- **API Gateway**: http://localhost:8080
- **Eureka Dashboard**: http://localhost:8761
- **Review Service**: http://localhost:3000/health

### Commandes de test:
\`\`\`cmd
# Tester les APIs
curl http://localhost:8080/api/users
curl http://localhost:8080/api/salons
curl http://localhost:3000/reviews
\`\`\`

## Gestion des Services

### Arrêter tous les services:
\`\`\`cmd
stop-all.bat
\`\`\`

### Redémarrage complet:
\`\`\`cmd
clean-restart.bat
\`\`\`

### Voir les logs:
\`\`\`cmd
# Logs de tous les services
docker-compose logs

# Logs d'un service spécifique
docker-compose logs user-service
docker-compose logs review-service
\`\`\`

## Résolution des Problèmes Windows

### Problème 1: Port déjà utilisé
\`\`\`cmd
# Voir les ports utilisés
netstat -ano | findstr :8080
netstat -ano | findstr :3306

# Tuer un processus
taskkill /PID <PID> /F
\`\`\`

### Problème 2: Docker Desktop non démarré
- Ouvrir Docker Desktop
- Attendre que l'icône devienne verte
- Redémarrer les services

### Problème 3: Erreur de permissions
- Ouvrir Command Prompt en tant qu'administrateur
- Ou utiliser PowerShell en tant qu'administrateur

### Problème 4: Maven non trouvé
\`\`\`cmd
# Vérifier la variable PATH
echo %PATH%

# Ajouter Maven au PATH dans les variables d'environnement système
\`\`\`

### Problème 5: Services ne démarrent pas
\`\`\`cmd
# Vérifier les logs
docker-compose logs [nom-du-service]

# Redémarrer un service spécifique
docker-compose restart [nom-du-service]
\`\`\`

## Développement Local sur Windows

### Démarrer seulement l'infrastructure:
\`\`\`cmd
docker-compose up -d mysql-db config-server eureka-server api-gateway
\`\`\`

### Démarrer un service en mode développement:
\`\`\`cmd
# Service Spring Boot
cd user-service
mvn spring-boot:run

# Service Node.js
cd review-service
npm run dev

# Frontend Angular
cd frontend
npm start
\`\`\`

## Scripts PowerShell Avancés

### Surveillance automatique:
```powershell
# Créer un script de surveillance
while ($true) {
    Clear-Host
    Write-Host "=== Status des Services ===" -ForegroundColor Green
    docker-compose ps
    Start-Sleep -Seconds 5
}
