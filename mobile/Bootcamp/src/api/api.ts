import axios from 'axios';
import * as Keychain from 'react-native-keychain';

const TOKEN_KEY = 'com.bootcamp.token';

export const IMAGE_BASE_URL = 'http://10.0.2.2:4566/bootcamp/';

export function getHeaders() {
  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };
}

export function getHeadersMultipart() {
  return {
    'Content-Type': 'multipart/form-data',
    'Accept': 'application/json',
  };
}

export function getAuthHeaders(token: string) {
  return {
    ...getHeaders(),
    'Authorization': `Bearer ${token}`,
  };
}

// export function getAuthHeadersMultipart(token: string) {
//   return {
//     'Content-Type': 'multipart/form-data',
//     'Accept': 'application/json',
//     'Authorization': `Bearer ${token}`,
//   };
// }



const api = axios.create({ baseURL: 'http://10.0.2.2:3000' });

api.interceptors.request.use(async (config) => {
  const creds = await Keychain.getGenericPassword({ service: TOKEN_KEY });
  if (creds) {
    config.headers.Authorization = `Bearer ${creds.password}`;
  }
  return config;
});

export default api;
