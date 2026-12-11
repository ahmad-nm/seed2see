import api from "../../api/axios";

export const fetchProducts = async (page = 1) => {
    return api.get(`/api/products?page=${page}`);
}

export const fetchProductById = async (id) => {
    const response = await api.get(`/api/products/${id}`);
    return response.data;
}

export const createProduct = async (productData) => {
    const response = await api.post("/api/admin/products", productData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
    return response.data;
}

export const updateProduct = async (id, productData) => {
    // PHP only parses multipart bodies (fields + files) on POST, so a real PUT arrives
    // empty. Send POST and let Laravel treat it as PUT via the _method field.
    if (productData instanceof FormData) {
        productData.set("_method", "PUT");
    }

    const response = await api.post(`/api/admin/products/${id}`, productData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
    return response.data;
}

export const deleteProduct = async (id) => {
    const response = await api.delete(`/api/admin/products/${id}`);
    return response.data;
}