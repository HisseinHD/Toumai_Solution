# 📚 Documentation API Toumai Solutions

## Base URL
`http://localhost:5000/api`

## Authentification
Toutes les routes (sauf /auth) nécessitent un header:
`Authorization: Bearer <JWT_TOKEN>`

## Endpoints Principaux

### 🔐 Authentification
- `POST /auth/register` - Inscription
- `POST /auth/login` - Connexion  
- `GET /auth/me` - Profil utilisateur

### 👥 Utilisateurs
- `GET /users` - Liste utilisateurs (Admin)
- `GET /users/:id` - Détails utilisateur
- `PUT /users/:id` - Modifier utilisateur
- `DELETE /users/:id` - Supprimer utilisateur (Admin)

### 📁 Projets
- `GET /projects` - Liste projets
- `POST /projects` - Créer projet (Admin)
- `GET /projects/:id` - Détails projet
- `PUT /projects/:id` - Modifier projet
- `DELETE /projects/:id` - Supprimer projet (Admin)

### ✅ Tâches
- `GET /tasks` - Liste tâches
- `POST /tasks` - Créer tâche
- `GET /tasks/:id` - Détails tâche
- `PUT /tasks/:id` - Modifier tâche
- `DELETE /tasks/:id` - Supprimer tâche
- `GET /tasks/project/:projectId` - Tâches par projet

### 💬 Commentaires
- `GET /comments/task/:taskId` - Commentaires d'une tâche
- `POST /comments` - Créer commentaire
- `DELETE /comments/:id` - Supprimer commentaire

### 🔔 Notifications
- `GET /notifications` - Liste notifications
- `PUT /notifications/:id/mark-read` - Marquer comme lu
- `PUT /notifications/mark-all-read` - Tout marquer comme lu

### 📊 Tableau de bord
- `GET /dashboard` - Statistiques globales