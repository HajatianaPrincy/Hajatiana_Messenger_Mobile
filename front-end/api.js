import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

const BASE_URL = 'http://192.168.88.18:8000/api'; // adapte ton IP

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, error => Promise.reject(error));

api.interceptors.response.use(
  response => response,
  async (error) => {
    if (!error.response) {
      Alert.alert('Erreur réseau', 'Vérifiez votre connexion ou l’IP du serveur Laravel.');
      return Promise.reject(new Error('network_error'));
    }
    if (error.response.status >= 500) Alert.alert('Erreur serveur', 'Réessayez plus tard.');
    return Promise.reject(error.response.data?.message || error.message);
  }
);

export default api;
