import axios from "axios";

const rawBaseUrl = (import.meta.env.VITE_API_URL || "http://localhost:5000/api")
  .trim()
  .replace(/\/+$/, "");

const baseURL = rawBaseUrl.endsWith("/api") ? rawBaseUrl : `${rawBaseUrl}/api`;

const api = axios.create({
  baseURL,
  // 35s timeout accommodates Render free-tier cold starts without dropping requests
  timeout: 35000,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
