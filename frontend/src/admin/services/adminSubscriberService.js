import api from "../../api/axios";

export const fetchSubscribers = (page = 1, search = "") =>
    api.get("/api/admin/subscribers", { params: { page, search: search || undefined } });

export const deleteSubscriber = async (id) => {
    const response = await api.delete(`/api/admin/subscribers/${id}`);
    return response.data;
};

/** Downloads the CSV through axios so the admin's session cookie is sent. */
export const exportSubscribers = async () => {
    const response = await api.get("/api/admin/subscribers/export", { responseType: "blob" });

    const url = URL.createObjectURL(response.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = `seed2see-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
};
