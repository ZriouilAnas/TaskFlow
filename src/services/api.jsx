import axios from 'axios';

const API_URL = 'http://10.209.221.119:3000/api/taches';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// GET - Récupérer toutes les tâches
export const getTaches = async () => {
    console.log('gettaches');
  const response = await api.get('/');
  console.log('Réponse de l\'API:', response.data); // Ajout du log pour vérifier la réponse
  return response.data;
};

// POST - Créer une tâche
export const creerTache = async (tache) => {
  const response = await api.post('/', tache);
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
  const response = await api.get('/categories');
  return response.data;
};
