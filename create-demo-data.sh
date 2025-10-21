#!/bin/bash

TOKEN="YOUR_TOKEN_HERE"

echo "📦 Création des données de démonstration..."

# Créer un projet
PROJECT_RESPONSE=$(curl -s -X POST http://localhost:5000/api/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "titre": "Application Mobile Toumai",
    "description": "Développement d'\''une application mobile pour la gestion des projets",
    "dateDebut": "2024-01-15",
    "dateFin": "2024-06-30",
    "chefDeProjet": "68f2101fce7dcfc46b621446",
    "membres": ["68f2101fce7dcfc46b621446"],
    "statut": "en cours",
    "priorite": "haute"
  }')

echo "✅ Projet créé"

# Extraire l'ID du projet
PROJECT_ID=$(echo "$PROJECT_RESPONSE" | grep -o '"id":"[^"]*' | cut -d'"' -f4)

# Créer des tâches
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{
    \"titre\": \"Conception UX/UI\",
    \"description\": \"Créer les maquettes et prototypes de l'\''application\",
    \"priorite\": \"haute\",
    \"echeance\": \"2024-02-15\",
    \"projetId\": \"$PROJECT_ID\",
    \"assigneA\": \"68f2101fce7dcfc46b621446\",
    \"statut\": \"en cours\"
  }"

curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{
    \"titre\": \"Développement Backend\",
    \"description\": \"Implémenter les API pour l'\''application mobile\",
    \"priorite\": \"haute\", 
    \"echeance\": \"2024-03-30\",
    \"projetId\": \"$PROJECT_ID\",
    \"assigneA\": \"68f2101fce7dcfc46b621446\",
    \"statut\": \"à faire\"
  }"

echo "🎉 Données de démonstration créées avec succès!"