import api from "../api/axios";

export const subscribeToNewsletter = (email) => api.post("/api/newsletter", { email });
