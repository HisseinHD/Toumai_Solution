// Test direct de l'API
async function testUpdate() {
  const token = localStorage.getItem("auth_token");
  const testData = {
    titre: "Test Direct",
    description: "Description test direct",
    chefDeProjet: "68f34137f3647f65584086be",
    dateDebut: "2023-10-10",
    dateFin: "2025-10-30",
    statut: "terminé",
    priorite: "haute",
    budget: 1000,
    membres: [],
  };

  try {
    const response = await fetch(
      "http://localhost:5000/api/projects/68f398d9b400f798bad4563c",
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(testData),
      }
    );

    console.log("Status:", response.status);
    console.log("Status Text:", response.statusText);

    const result = await response.json();
    console.log("Réponse du serveur:", result);
  } catch (error) {
    console.error("Erreur test direct:", error);
  }
}

testUpdate();
