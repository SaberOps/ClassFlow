# ClassFlow

**ClassFlow** est un portail de vie scolaire qui relie les étudiants, les enseignants et l’administration autour des cours, des devoirs, des présences, des emplois du temps et des communications de l’établissement.

Le dépôt contient une application Angular autonome et une API Spring Boot connectée à MySQL. L’authentification repose sur des sessions serveur et les trois rôles partagent le même modèle de compte.

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [État du périmètre](#état-du-périmètre)
- [Technologies et architecture](#technologies-et-architecture)
- [Démarrage local](#démarrage-local)
- [Configuration](#configuration)
- [Comptes de démonstration](#comptes-de-démonstration)
- [Sécurité et données](#sécurité-et-données)
- [Vérifications](#vérifications)
- [Structure du dépôt](#structure-du-dépôt)

## Fonctionnalités

### Espace étudiant

- Accueil, fil d’actualités et accès aux cours suivis.
- Consultation des ressources, tâches de cours, devoirs, échéances, rendus, notes et commentaires.
- Emploi du temps et suivi des présences, absences et retards.
- Centre de notifications, messagerie liée aux cours et contacts des enseignants.
- Profil, changement de mot de passe et téléchargement des documents de demandes.

### Espace enseignant

- Cours, classes associées et ressources de cours : texte, liens et fichiers.
- Création et suivi des devoirs, consultation des rendus, notation et commentaires.
- Saisie et correction des présences par séance.
- Emploi du temps, notifications, messagerie avec les étudiants et profil.

### Espace administration

- Gestion des comptes étudiants et enseignants, statuts des comptes et affectations.
- Gestion des filières, classes, catalogue des cours et inscriptions.
- Planification des séances et gestion des modifications ponctuelles ou annulations.
- Publication d’annonces par audience et gestion des documents de demandes.

Les écrans sont adaptés aux rôles et conçus pour les formats bureau et mobile. Les API contrôlent les rôles, les inscriptions et la propriété des données : les protections visuelles du frontend ne remplacent pas les contrôles du backend.

## État du périmètre

Le périmètre documenté comprend **37 récits V1** et **6 récits V2 engagés**. Les listes détaillées, les références de code et les vérifications restantes sont suivies dans :

- [Audit des récits V1](docs/USER_STORIES_V1.md)
- [Audit des récits V2](docs/USER_STORIES_V2.md)

La présence d’une fonctionnalité dans l’application ne signifie pas que tous ses critères d’acceptation ont été vérifiés. Les audits indiquent séparément l’implémentation disponible et les vérifications encore nécessaires, notamment les parcours authentifiés en navigateur et les contrôles responsive.

## Technologies et architecture

| Couche | Technologies |
| --- | --- |
| Frontend | Angular 19, composants standalone, TypeScript, RxJS, CSS |
| Backend | Java 25, Spring Boot 4.1.1, Spring MVC, Spring Security, Jakarta Validation |
| Données | MySQL, Spring Data JPA, JdbcTemplate |
| Schéma | Flyway, migrations numérotées dans l’ordre global |
| Tests automatisés | JUnit, Spring test, Jasmine/Karma |

L’interface et l’API communiquent via les routes `/api`. En développement, le serveur Angular transmet ces requêtes au backend sur le port `8081` grâce à `frontend-angular/proxy.conf.json`.

Les règles d’accès sont centralisées dans Spring Security et les contrôleurs/services des fonctionnalités. Les routes frontend offrent une navigation adaptée au rôle `ADMIN`, `TEACHER` ou `STUDENT`, tandis que l’API reste l’autorité pour les permissions.

## Démarrage local

### Prérequis

- JDK 25.
- Node.js et npm compatibles avec Angular 19.
- MySQL 8 accessible en local. XAMPP peut fournir le serveur MySQL.
- Windows PowerShell pour les commandes `mvnw.cmd` ci-dessous.

### 1. Préparer MySQL

1. Démarrer MySQL depuis XAMPP ou votre installation locale.
2. Créer la base à l’aide du script [`database/create_database.sql`](database/create_database.sql), ou créer une base `classflow` équivalente en `utf8mb4`.
3. Par défaut, le profil `local` se connecte à `localhost:3306` avec l’utilisateur `root` et un mot de passe vide. Adaptez les variables de connexion si votre configuration diffère.

Au démarrage, Flyway applique les migrations disponibles dans `backend-springboot/src/main/resources/db/migration`. Hibernate valide ensuite le schéma ; il ne le génère pas.

### 2. Configurer les variables locales (facultatif)

Les valeurs par défaut suffisent pour une installation XAMPP locale sans mot de passe. Pour personnaliser les paramètres, copiez `.env.example` dans `.env` à la racine du dépôt et définissez les valeurs nécessaires. Le fichier `.env` est ignoré par Git et ne doit pas être commité.

`DB_URL` peut remplacer l’URL JDBC locale, par exemple :

```dotenv
DB_URL=jdbc:mysql://localhost:3306/classflow?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
DB_USER=root
DB_PASSWORD=
```

Pour les fonctionnalités qui envoient des e-mails, configurez également les variables SMTP décrites dans [Configuration](#configuration). Sans SMTP configuré, le parcours de réinitialisation de mot de passe ne peut pas délivrer son lien par e-mail.

### 3. Démarrer le backend

Dans un terminal PowerShell, depuis la racine du dépôt :

```powershell
cd backend-springboot
.\mvnw.cmd spring-boot:run
```

L’API est disponible sur `http://localhost:8081`. Le profil `local` est activé par défaut.

### 4. Démarrer le frontend

Dans un second terminal :

```powershell
cd frontend-angular
npm ci
npm start
```

Ouvrez `http://localhost:4200`. Angular sert l’interface et relaie `/api` vers le backend local.

## Configuration

Les valeurs Spring peuvent être définies par variables d’environnement ou dans un fichier `.env` local. Les valeurs ci-dessous correspondent aux noms lus par l’application ; les valeurs de `.env.example` servent de modèle.

| Variable | Utilité | Valeur locale par défaut |
| --- | --- | --- |
| `DB_URL` | URL JDBC MySQL du profil local | Base `classflow` sur `localhost:3306` |
| `DB_USER` / `DB_PASSWORD` | Identifiants MySQL | `root` / vide |
| `INSTITUTIONAL_EMAIL_DOMAIN` | Domaine exigé pour les comptes institutionnels | `fst.utm.tn` |
| `SMTP_HOST` / `SMTP_PORT` | Serveur d’envoi d’e-mails | `smtp.gmail.com` / `587` |
| `SMTP_USERNAME` / `SMTP_PASSWORD` | Identifiants SMTP | Valeur à fournir selon le serveur |
| `SMTP_FROM` | Adresse d’expédition | `SMTP_USERNAME` si non définie |
| `FRONTEND_URL` | Origine frontend utilisée dans les liens e-mail | `http://localhost:4200` |
| `SESSION_COOKIE_SECURE` | Attribut `Secure` du cookie de session | `false` en local |
| `CLASSFLOW_MAX_LOGIN_ATTEMPTS` | Nombre d’échecs avant verrouillage | `5` |
| `CLASSFLOW_LOGIN_LOCK_DURATION_SECONDS` | Durée de verrouillage | `900` secondes |

Les notifications d’échéance utilisent le paramètre Spring `classflow.notifications.assignment-deadline-hours` (24 heures par défaut). Les sessions expirent après 30 minutes d’inactivité. La taille maximale d’un fichier est de 10 MiB ; les formats acceptés par le stockage commun sont PDF, DOCX, PPTX, JPG et PNG.

## Comptes de démonstration

Au premier démarrage avec le profil `local`, l’initialiseur crée les comptes ci-dessous s’ils n’existent pas encore :

| Rôle | E-mail | Mot de passe local |
| --- | --- | --- |
| Administration | `admin@classflow.test` | `Admin123!` |
| Étudiant | `student@classflow.test` | `Student123!` |
| Enseignant | `teacher@classflow.test` | `Teacher123!` |

Ces identifiants sont strictement réservés au développement local. Ils ne doivent jamais être utilisés en production. L’initialiseur crée les comptes, mais ne génère pas automatiquement des cours, classes ou contenus de démonstration.

## Sécurité et données

- Les mots de passe sont stockés sous forme hachée ; les réponses d’authentification ne révèlent pas les secrets.
- L’authentification utilise des sessions serveur et un cookie HTTP-only. Les opérations mutatives passent par la protection CSRF de Spring Security.
- Les rôles, l’accès aux cours et aux fichiers, ainsi que la propriété des rendus sont contrôlés côté serveur.
- Les fichiers sont conservés dans le stockage de l’application et servis après contrôle d’accès ; les chemins de stockage ne sont pas exposés.
- Les comptes temporaires doivent changer leur mot de passe à la première connexion.
- Les migrations Flyway déjà déployées sont immuables. Toute évolution de schéma doit utiliser un nouveau numéro de migration.
- Ne placez jamais de secrets réels dans Git. Les clés SMTP et mots de passe de base sont à fournir par l’environnement de déploiement.

## Vérifications

Depuis `backend-springboot` :

```powershell
.\mvnw.cmd test
.\mvnw.cmd clean package
```

Depuis `frontend-angular` :

```powershell
npm test
npm run build
```

Les tests frontend utilisent Karma et un navigateur configuré localement. Si le navigateur requis n’est pas disponible, le bundle de tests peut compiler sans exécuter les cas. Consultez les audits V1/V2 pour les résultats consignés et les critères qui demandent encore une validation manuelle.

## Structure du dépôt

```text
backend-springboot/   API, sécurité, services, accès MySQL et migrations Flyway
frontend-angular/     application Angular, routes et espaces par rôle
database/             scripts d’initialisation de base
assets/               ressources partagées du dépôt
docs/                 audits des récits V1 et V2
graphify-out/         graphe de navigation et de dépendances du code
tasks.md              suivi des audits, changements et vérifications
```
