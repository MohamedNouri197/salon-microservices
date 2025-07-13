# Salon Management Microservices

Un système de gestion de salon de coiffure basé sur une architecture microservices avec Spring Boot, Node.js, MySQL et Angular.

## Architecture

### Microservices
- **Config Server** (Port 8888) - Configuration centralisée
- **Eureka Server** (Port 8761) - Service Discovery
- **API Gateway** (Port 8080) - Point d'entrée unique
- **User Service** (Port 8081) - Gestion des utilisateurs (Spring Boot + MySQL)
- **Salon Service** (Port 8082) - Gestion des salons (Spring Boot + MySQL)
- **Appointment Service** (Port 8083) - Gestion des rendez-vous (Spring Boot + MySQL)
- **Availability Service** (Port 8084) - Gestion des disponibilités (Spring Boot + MySQL)
- **Review Service** (Port 3000) - Gestion des avis (Node.js + MySQL)

### Frontend
- **Angular App** (Port 4200) - Interface utilisateur

### Base de données
- **MySQL** (Port 3306) - Base de données relationnelle partagée

### Communication Inter-Services
- **OpenFeign** - Communication synchrone entre services Spring Boot
- **Eureka Discovery** - Service Discovery pour tous les services

## Prérequis

- Docker et Docker Compose
- Java 17
- Node.js 18+
- Maven 3.6+

## Installation et Démarrage

### Étape 1: Cloner le projet
\`\`\`bash
git clone <repository-url>
cd salon-microservices
\`\`\`

### Étape 2: Construire tous les services
\`\`\`bash
chmod +x build.sh
./build.sh
\`\`\`

### Étape 3: Démarrer l'infrastructure (Base de données + Services de découverte)
\`\`\`bash
docker-compose up -d mysql-db config-server eureka-server
\`\`\`

### Étape 4: Attendre que les services d'infrastructure soient prêts (environ 30 secondes)
\`\`\`bash
# Vérifier que Eureka est prêt
curl http://localhost:8761/eureka/apps

# Vérifier que MySQL est prêt
docker-compose logs mysql-db
\`\`\`

### Étape 5: Démarrer tous les services
\`\`\`bash
docker-compose up --build
\`\`\`

### Étape 6: Vérifier le démarrage
\`\`\`bash
# Vérifier tous les services dans Eureka
curl http://localhost:8761/eureka/apps

# Tester l'API Gateway
curl http://localhost:8080/api/users
curl http://localhost:8080/api/salons
curl http://localhost:8080/api/reviews
\`\`\`

## Accès aux Applications

- **Frontend Angular**: http://localhost:4200
- **API Gateway**: http://localhost:8080
- **Eureka Dashboard**: http://localhost:8761
- **Config Server**: http://localhost:8888

## Services Disponibles

### API Endpoints via Gateway (http://localhost:8080)

#### User Service
- GET /api/users - Liste des utilisateurs
- POST /api/users - Créer un utilisateur
- GET /api/users/{id} - Détails d'un utilisateur
- PUT /api/users/{id} - Modifier un utilisateur
- DELETE /api/users/{id} - Supprimer un utilisateur

#### Salon Service
- GET /api/salons - Liste des salons
- POST /api/salons - Créer un salon
- GET /api/salons/{id} - Détails d'un salon
- GET /api/salons/{id}/services - Services d'un salon
- GET /api/salons/{id}/employees - Employés d'un salon

#### Review Service (Node.js)
- GET /api/reviews - Liste des avis
- POST /api/reviews - Créer un avis
- GET /api/reviews/{id} - Détails d'un avis
- PUT /api/reviews/{id} - Modifier un avis
- DELETE /api/reviews/{id} - Supprimer un avis
- GET /api/reviews/salon/{salonId}/stats - Statistiques d'un salon

#### Appointment Service
- GET /api/appointments - Liste des rendez-vous
- POST /api/appointments - Créer un rendez-vous

#### Availability Service
- GET /api/availability - Liste des disponibilités
- POST /api/availability - Créer une disponibilité

## Communication Inter-Services

Les services Spring Boot utilisent **OpenFeign** pour communiquer entre eux :

\`\`\`java
@FeignClient(name = "salon-service")
public interface SalonClient {
    @GetMapping("/salons/{id}")
    SalonDto getSalonById(@PathVariable Long id);
}
\`\`\`

Le service Node.js utilise **Axios** et **Eureka Discovery** pour communiquer avec les autres services.

## Base de données

La base de données MySQL est partagée entre tous les services et contient :
- Tables pour utilisateurs, salons, services, employés
- Tables pour rendez-vous et disponibilités  
- Tables pour les avis et évaluations
- Données de test pré-chargées

## Développement Local

### Démarrer seulement l'infrastructure
\`\`\`bash
docker-compose up -d mysql-db config-server eureka-server api-gateway
\`\`\`

### Démarrer un service individuellement
\`\`\`bash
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

## Monitoring et Debug

- **Eureka Dashboard**: http://localhost:8761 - Voir tous les services enregistrés
- **Spring Boot Actuator**: Disponible sur tous les services Spring Boot
- **Logs Docker**: \`docker-compose logs [service-name]\`

## Arrêt du Système

\`\`\`bash
# Arrêt gracieux
docker-compose down

# Arrêt avec suppression des volumes
docker-compose down -v
\`\`\`

## Technologies Utilisées

### Backend
- **Spring Boot 3.2.0** avec Java 17
- **Spring Cloud 2023.0.0** (Eureka, Gateway, OpenFeign)
- **Node.js 18** avec Express
- **MySQL 8.0**
- **Docker & Docker Compose**

### Frontend
- **Angular 17** avec TypeScript
- **Angular Material** pour l'UI
- **RxJS** pour la programmation réactive

### Communication
- **OpenFeign** - Communication synchrone entre services Spring Boot
- **Eureka Discovery** - Service Discovery
- **API Gateway** - Routage et load balancing
