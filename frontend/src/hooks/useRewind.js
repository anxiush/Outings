import { useState, useEffect, useCallback } from "react";

import { getRewind } from "../api/rewind";

export function useRewind() {

    const [year, setYear] = useState(
        new Date().getFullYear()
    );

    const [month, setMonth] = useState(null);

    const [rewind, setRewind] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [revision, setRevision] = useState(0);


    useEffect(() => {

        const controller = new AbortController();

        async function loadRewind() {

            setLoading(true);
            setError("");
            setRewind(null);

            try {

                const data = await getRewind(
                    year,
                    month,
                    controller.signal
                );

                if (!controller.signal.aborted) {
                    setRewind(data);
                }

            } catch (error) {

                if (!controller.signal.aborted) {

                    setError(
                        error.response?.status === 401
                            ? "Your session has expired."
                            : "Unable to load your Rewind."
                    );

                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            }

        }

        loadRewind();

        return () => controller.abort();

    }, [year, month, revision]);


    const refreshRewind = useCallback(() => {

        setRevision((previous) => previous + 1);

    }, []);


    return {
        rewind,
        loading,
        error,

        year,
        setYear,

        month,
        setMonth,

        refreshRewind,
    };

}