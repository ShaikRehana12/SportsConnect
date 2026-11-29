import axios from "axios";

const localBackendUrl = "http://localhost:5000";
const deployedBackendUrl = "https://sportsconnect-backend-ac08.onrender.com";
const isLocalFrontend = typeof window !== "undefined" &&
  ["localhost", "127.0.0.1"].includes(window.location.hostname);

export const API_BASE_URL = (
  process.env.REACT_APP_API_URL || (isLocalFrontend ? localBackendUrl : deployedBackendUrl)
).replace(/\/+$/, "");

const apiClient = axios.create({ baseURL: API_BASE_URL });

export default apiClient;
