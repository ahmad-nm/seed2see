import api from "../../api/axios";

export const fetchCategories = async () => {
    return api.get("/api/categories");
}

export const fetchCategoryById = async (id) => {
    const response = await api.get(`/api/categories/${id}`);
    return response.data;
}

export const createCategory = async (categoryData) => {
    const response = await api.post("/api/admin/categories", categoryData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
    return response.data;
}

export const updateCategory = async (id, categoryData) => {
    // PHP only parses multipart bodies (fields + files) on POST, so a real PUT arrives
    // empty. Send POST and let Laravel treat it as PUT via the _method field.
    if (categoryData instanceof FormData) {
        categoryData.set("_method", "PUT");
    }

    const response = await api.post(`/api/admin/categories/${id}`, categoryData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
    return response.data;
}

export const deleteCategory = async (id) => {
    const response = await api.delete(`/api/admin/categories/${id}`);
    return response.data;
}