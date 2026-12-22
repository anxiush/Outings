import {
    useState,
    useEffect,
    useCallback,
} from "react";

import { getDashboard } from "../api/dashboard";


// ========================================
// ERROR MESSAGE HANDLER
// ========================================

function getErrorMessage(error) {

    const status = error.response?.status;

    if (status === 401) {
        return "Your session has expired. Please log in again.";
    }

    if (status === 403) {
        return "You do not have permission to access this dashboard.";
    }

    if (!error.response) {
        return "Unable to connect to the server. Please check your connection.";
    }

    return "Unable to load your dashboard. Please try again.";

}


// ========================================
// DASHBOARD HOOK
// ========================================

export function useDashboard() {

    const [dashboard, setDashboard] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [revision, setRevision] = useState(0);


    // ========================================
    // FETCH DASHBOARD DATA
    // ========================================

    useEffect(() => {

        const controller = new AbortController();

        async function loadDashboard() {

            setLoading(true);
            setError("");

            try {

                const data = await getDashboard(
                    controller.signal
                );

                if (!controller.signal.aborted) {

                    setDashboard(data);

                }

            } catch (error) {

                if (!controller.signal.aborted) {

                    setError(getErrorMessage(error));

                }

            } finally {

                if (!controller.signal.aborted) {

                    setLoading(false);

                }

            }

        }

        loadDashboard();


        // Cancel request when component unmounts

        return () => {

            controller.abort();

        };

    }, [revision]);


    // ========================================
    // REFRESH DASHBOARD
    // ========================================

    const refreshDashboard = useCallback(() => {

        setRevision((previous) => previous + 1);

    }, []);


    // ========================================
    // RETURN DASHBOARD STATE
    // ========================================

    return {

        dashboard,

        loading,

        error,

        refreshDashboard,

    };

}