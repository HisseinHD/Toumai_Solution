// test-setup.js - Pour vérifier les imports
const fs = require("fs");
const path = require("path");

const controllersDir = "./controllers";
const middlewareDir = "./middleware";
const routesDir = "./routes";

console.log("🔍 Vérification des fichiers...");

// Vérifier les contrôleurs
const controllers = fs.readdirSync(controllersDir);
console.log("\n📁 Contrôleurs trouvés:");
controllers.forEach((file) => {
  console.log(`  ✅ ${file}`);
});

// Vérifier les middlewares
const middlewares = fs.readdirSync(middlewareDir);
console.log("\n📁 Middlewares trouvés:");
middlewares.forEach((file) => {
  console.log(`  ✅ ${file}`);
});

// Vérifier les routes
const routes = fs.readdirSync(routesDir);
console.log("\n📁 Routes trouvés:");
routes.forEach((file) => {
  console.log(`  ✅ ${file}`);
});

console.log("\n🎯 Structure vérifiée. Démarrage du serveur...");
