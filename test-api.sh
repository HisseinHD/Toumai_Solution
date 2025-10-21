#!/bin/bash

echo "🧪 Test de l'API Toumai Solutions"
echo "=================================="

# 1. Health Check
echo "1. Test de santé..."
response=$(curl -s http://localhost:5000/api/health)
status_code=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:5000/api/health)

if [ "$status_code" -eq 200 ]; then
    echo "✅ Health check: OK"
    echo "   Response: $response"
else
    echo "❌ Health check: Échec (code: $status_code)"
    exit 1
fi

# 2. Inscription admin
echo "2. Inscription admin..."
register_response=$(curl -s -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nom": "Test Admin",
    "email": "testadmin@toumai.com",
    "password": "test123",
    "poste": "Testeur",
    "role": "admin"
  }')

register_code=$(curl -s -o /dev/null -w "%{http_code}" -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nom": "Test Admin",
    "email": "testadmin@toumai.com",
    "password": "test123",
    "poste": "Testeur",
    "role": "admin"
  }')

if [ "$register_code" -eq 201 ] || [ "$register_code" -eq 200 ]; then
    echo "✅ Inscription: OK (code: $register_code)"
elif [ "$register_code" -eq 400 ]; then
    echo "⚠️  Inscription: Utilisateur existe déjà (code: $register_code)"
else
    echo "❌ Inscription: Échec (code: $register_code)"
fi

# 3. Connexion
echo "3. Connexion..."
login_response=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"testadmin@toumai.com","password":"test123"}')

# Extraire le token de la réponse JSON
token=$(echo "$login_response" | python3 -c "
import sys, json
try:
    data = json.load(sys.stdin)
    print(data.get('data', {}).get('token', ''))
except:
    print('')
" 2>/dev/null)

# Alternative si Python n'est pas disponible
if [ -z "$token" ]; then
    token=$(echo "$login_response" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
fi

login_code=$(curl -s -o /dev/null -w "%{http_code}" -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"testadmin@toumai.com","password":"test123"}')

if [ "$login_code" -eq 200 ] && [ -n "$token" ]; then
    echo "✅ Connexion: OK"
    echo "🔑 Token reçu: ${token:0:20}..."
else
    echo "❌ Connexion: Échec (code: $login_code)"
    echo "Essayez avec l'email admin@toumai.com..."
    
    # Essai avec admin@toumai.com
    login_response=$(curl -s -X POST http://localhost:5000/api/auth/login \
      -H "Content-Type: application/json" \
      -d '{"email":"admin@toumai.com","password":"admin123"}')
    
    token=$(echo "$login_response" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
    
    if [ -n "$token" ]; then
        echo "✅ Connexion avec admin@toumai.com: OK"
        echo "🔑 Token reçu: ${token:0:20}..."
    else
        echo "❌ Échec de connexion avec les deux comptes"
        echo "Création d'un nouvel admin..."
        
        # Créer un nouvel admin
        curl -X POST http://localhost:5000/api/auth/register \
          -H "Content-Type: application/json" \
          -d '{
            "nom": "Super Admin",
            "email": "superadmin@toumai.com",
            "password": "admin123",
            "poste": "Administrateur",
            "role": "admin"
          }'
        
        # Réessayer la connexion
        login_response=$(curl -s -X POST http://localhost:5000/api/auth/login \
          -H "Content-Type: application/json" \
          -d '{"email":"superadmin@toumai.com","password":"admin123"}')
        
        token=$(echo "$login_response" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
        
        if [ -n "$token" ]; then
            echo "✅ Connexion avec superadmin@toumai.com: OK"
            echo "🔑 Token reçu: ${token:0:20}..."
        else
            echo "❌ Échec critique de connexion"
            exit 1
        fi
    fi
fi

# 4. Test des routes protégées
echo "4. Test des routes protégées..."

if [ -z "$token" ]; then
    echo "❌ Aucun token disponible pour les tests protégés"
    exit 1
fi

# Profil
me_code=$(curl -s -o /dev/null -w "%{http_code}" -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer $token")
if [ "$me_code" -eq 200 ]; then
    echo "✅ Route /auth/me: OK (code: $me_code)"
else
    echo "❌ Route /auth/me: Échec (code: $me_code)"
fi

# Dashboard
dashboard_code=$(curl -s -o /dev/null -w "%{http_code}" -X GET http://localhost:5000/api/dashboard \
  -H "Authorization: Bearer $token")
if [ "$dashboard_code" -eq 200 ]; then
    echo "✅ Route /dashboard: OK (code: $dashboard_code)"
else
    echo "❌ Route /dashboard: Échec (code: $dashboard_code)"
fi

# Utilisateurs
users_code=$(curl -s -o /dev/null -w "%{http_code}" -X GET http://localhost:5000/api/users \
  -H "Authorization: Bearer $token")
if [ "$users_code" -eq 200 ]; then
    echo "✅ Route /users: OK (code: $users_code)"
else
    echo "⚠️  Route /users: Code $users_code (normal si non-admin)"
fi

echo "=================================="
echo "🎉 Tests terminés!"
echo "🔑 Token pour tests: $token"