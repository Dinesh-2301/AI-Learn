import axios from "axios";
import { BASE_URL } from "./constants.js";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 120000, // ✅ 120 seconds — Gemini needs up to 60-90s for 10 questions
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem("token");
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      if (error.response.status === 500) {
        console.error("Internal Server Error");
      }
    } else if (error.code === "ECONNABORTED") {
      console.error("Request timeout — AI is taking too long, try again");
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;