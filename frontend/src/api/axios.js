import axios from "axios";

const api = axios.create({
    // Set VITE_API_URL in frontend/.env (e.g. http://localhost:8000) to run against a local backend
    baseURL: import.meta.env.VITE_API_URL || "https://api.seed2see.com",
    withCredentials: true, // This allows cookies to be sent with requests
    withXSRFToken: true, // This allows the XSRF token to be sent with requests
    headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
    }
});

export default api;