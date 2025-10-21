# 🚀 Backend Toumai Solutions - Gestion de Projets

Backend complet pour l'application interne de gestion de projets et tâches collaboratives de Toumai Solutions.

## 📋 Fonctionnalités

- ✅ Authentification JWT sécurisée
- ✅ Gestion des utilisateurs et rôles (Admin/Membre)
- ✅ CRUD complet des projets
- ✅ Gestion des tâches avec assignation
- ✅ Système de commentaires
- ✅ Notifications en temps réel
- ✅ Tableau de bord avec statistiques
- ✅ API RESTful complète
- ✅ Validation des données
- ✅ Gestion centralisée des erreurs
- ✅ Sécurité renforcée (CORS, bcrypt, middleware)

## 🛠️ Installation

1. **Cloner le repository**
```bash
git clone <repository-url>
cd backend


📚 Routes API
Authentification
POST /api/auth/register - Inscription

POST /api/auth/login - Connexion

GET /api/auth/me - Profil utilisateur

Utilisateurs
GET /api/users - Liste des utilisateurs (Admin)

GET /api/users/:id - Détails utilisateur

PUT /api/users/:id - Modifier utilisateur

DELETE /api/users/:id - Supprimer utilisateur (Admin)

Projets
GET /api/projects - Liste des projets

POST /api/projects - Créer projet (Admin)

GET /api/projects/:id - Détails projet

PUT /api/projects/:id - Modifier projet

DELETE /api/projects/:id - Supprimer projet (Admin)

Tâches
GET /api/tasks - Liste des tâches

POST /api/tasks - Créer tâche

GET /api/tasks/:id - Détails tâche

PUT /api/tasks/:id - Modifier tâche

DELETE /api/tasks/:id - Supprimer tâche

GET /api/tasks/project/:projectId - Tâches par projet

Commentaires
GET /api/comments/task/:taskId - Commentaires d'une tâche

POST /api/comments - Créer commentaire

DELETE /api/comments/:id - Supprimer commentaire

Notifications
GET /api/notifications - Liste des notifications

PUT /api/notifications/:id/mark-read - Marquer comme lu

PUT /api/notifications/mark-all-read - Tout marquer comme lu

Tableau de bord
GET /api/dashboard - Statistiques globales

🔐 Rôles et Permissions
Admin
Gestion complète des utilisateurs

Création/suppression de projets

Modification de toutes les tâches

Accès à toutes les données

Membre
Voir ses projets et tâches assignées

Modifier le statut de ses tâches

Commenter les tâches

Voir ses notifications

🗄️ Base de Données
Collections principales
users - Utilisateurs et authentification

projects - Projets et membres

tasks - Tâches et assignations

comments - Commentaires sur les tâches

notifications - Notifications utilisateur

