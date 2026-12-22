import api from "./axios";


// ========================================
// GET PERSONAL DASHBOARD STATISTICS
// ========================================

export async function getDashboard(signal) {

    const response = await api.get("dashboard/", {
        signal,
    });

    return response.data;

}