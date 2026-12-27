import axios from "axios";
import { Platform } from "react-native";
import { recupererToken } from "./authStorage";

const API_URL = "http://10.209.221.119:3000/api/taches";
const CATEGORIES_URL = "http://10.209.221.119:3000/api/categories";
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

const categoriesApi = axios.create({
  baseURL: CATEGORIES_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const attacherToken = async (config) => {
  const token = await recupererToken();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

api.interceptors.request.use(attacherToken, (error) => Promise.reject(error));
categoriesApi.interceptors.request.use(attacherToken, (error) =>
  Promise.reject(error),
);

// GET - Récupérer toutes les tâches
export const getTaches = async () => {
  const response = await api.get("/");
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
  const response = await categoriesApi.get("/");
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

const AUTH_URL = API_URL.replace(/\/api\/taches$/, "/api/auth");

const authApi = axios.create({
  baseURL: AUTH_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// POST - Inscription d'un utilisateur
export const inscription = async ({ name, email, password }) => {
  const response = await authApi.post("/inscription", {
    name,
    email,
    password,
  });
  return response.data;
};

// POST - Connexion d'un utilisateur
export const connexion = async ({ email, password }) => {
  const response = await authApi.post("/connexion", {
    email,
    password,
  });
  return response.data;
};
