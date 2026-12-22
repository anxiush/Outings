import api from "./axios";

export async function getRewind(year, month = null, signal) {

    const params = { year };

    if (month !== null) {
        params.month = month;
    }

    const response = await api.get("rewind/", {
        params,
        signal,
    });

    return response.data;
}