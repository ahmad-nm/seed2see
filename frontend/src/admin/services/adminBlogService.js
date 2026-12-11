import api from "../../api/axios";

export const fetchAdminPosts = (page = 1, search = "") =>
    api.get("/api/admin/posts", { params: { page, search: search || undefined } });

export const fetchAdminPost = async (id) => {
    const response = await api.get(`/api/admin/posts/${id}`);
    return response.data;
};

export const previewPost = async (body) => {
    const response = await api.post("/api/admin/posts/preview", { body });
    return response.data;
};

export const createPost = async (formData) => {
    const response = await api.post("/api/admin/posts", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
};

export const updatePost = async (id, formData) => {
    // POST + _method=PUT so PHP parses the multipart body (see adminProductsServices)
    formData.set("_method", "PUT");

    const response = await api.post(`/api/admin/posts/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
};

export const deletePost = async (id) => {
    const response = await api.delete(`/api/admin/posts/${id}`);
    return response.data;
};
