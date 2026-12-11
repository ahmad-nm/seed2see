import api from "../api/axios";

export const fetchPosts = ({ page = 1, search = "", tag = "", perPage } = {}) =>
    api.get("/api/posts", {
        params: {
            page,
            search: search || undefined,
            tag: tag || undefined,
            per_page: perPage,
        },
    });

export const fetchPostTags = () => api.get("/api/posts/tags");

export const fetchPostBySlug = async (slug) => {
    const response = await api.get(`/api/posts/slug/${slug}`);
    return response.data;
};
