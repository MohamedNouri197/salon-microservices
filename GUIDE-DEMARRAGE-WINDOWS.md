# Guide de Démarrage Windows - Résolution des Problèmes

## Problème Rencontré
\`\`\`
unable to get image 'salon-microservices-config-server': error during connect
\`\`\`

## Solution Étape par Étape

### 1. Vérifier Docker Desktop
\`\`\`cmd
# Ouvrir Docker Desktop depuis le menu Démarrer
# Attendre que l'icône devienne verte dans la barre des tâches
\`\`\`

### 2. Diagnostic Initial
\`\`\`cmd
check-docker-status.bat
\`\`\`

### 3. Nettoyage (si nécessaire)
\`\`\`cmd
clean-docker.bat
\`\`\`

### 4. Construction et Démarrage Complet
\`\`\`cmd
build-and-start.bat
\`\`\`

### 5. Alternative: Démarrage Rapide
\`\`\`cmd
# Si déjà construit précédemment
quick-start.bat
\`\`\`

## Ordre de Démarrage Recommandé

1. **Première fois:**
   \`\`\`cmd
   build-and-start.bat
   \`\`\`

2. **Démarrages suivants:**
   \`\`\`cmd
   quick-start.bat
   \`\`\`

3. **En cas de problème:**
   \`\`\`cmd
   clean-docker.bat
   build-and-start.bat
   \`\`\`

## Vérification du Succès

Après le démarrage, vérifier:
- Docker Desktop affiche les conteneurs en cours
- http://localhost:8761 affiche Eureka
- http://localhost:4200 affiche le frontend

## Scripts de Dépannage

- `troubleshoot-windows.bat` - Diagnostic complet
- `fix-docker-windows.bat` - Réparation Docker
- `check-docker-status.bat` - Status détaillé

## Temps d'Attente Typiques

- Infrastructure: 45 secondes
- Services métier: 20 secondes  
- Frontend: 10 secondes
- **Total: ~75 secondes**
