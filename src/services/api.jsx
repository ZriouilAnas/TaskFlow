import axios from "axios";
import { Platform } from "react-native";

const API_URL = "http://10.209.221.119:3000/api/taches";
const Categories_URL = "http://10.209.221.119:3000/api/categories";
export const WS_URL = API_URL.replace(/^http/, "ws").replace(
  /\/api\/taches$/,
  "",
);

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// GET - Récupérer toutes les tâches
export const getTaches = async () => {
  console.log("gettaches");
  const response = await api.get("/");
  console.log("Réponse de l'API:", response.data); // Ajout du log pour vérifier la réponse
  return response.data;
};

// POST - Créer une tâche
export const creerTache = async (tache) => {
  const response = await api.post("/", tache);
  return response.data;
};

// PUT - Modifier une tâche
export const modifierTache = async (id, tache) => {
  const response = await api.put(`/${id}`, tache);
  return response.data;
};

// DELETE - Supprimer une tâche
export const supprimerTache = async (id) => {
  const response = await api.delete(`/${id}`);
  return response.data;
};

// GET - Récupérer toutes les catégories
export const getCategories = async () => {
  const response = await axios.get("http://10.209.221.119:3000/api/categories");
  return response.data;
};

// POST - Envoyer une photo pour une tâche
export const envoyerPhotoTache = async (id, photoUri) => {
  const formData = new FormData();

  if (Platform.OS === "web") {
    const res = await fetch(photoUri);
    const blob = await res.blob();
    formData.append("photo", blob, `tache_${id}.jpg`);
  } else {
    formData.append("photo", {
      uri: photoUri,
      name: `tache_${id}.jpg`,
      type: "image/jpeg",
    });
  }

  const response = await api.post(`/${id}/photo`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};
