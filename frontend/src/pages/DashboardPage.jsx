import {
    Compass,
    AlertCircle,
    RefreshCw,
    LoaderCircle,
} from "lucide-react";

import { useDashboard } from "../hooks/useDashboard";

import DashboardHeader from "../components/dashboard/DashboardHeader";

import DashboardStats from "../components/dashboard/DashboardStats";

import DashboardActivity from "../components/dashboard/DashboardActivity";

import DashboardCategories from "../components/dashboard/DashboardCategories";

import DashboardPlaces from "../components/dashboard/DashboardPlaces";

import DashboardHighlights from "../components/dashboard/DashboardHighlights";

import "../styles/dashboard.css";


// ========================================
// DASHBOARD PAGE
// ========================================

function DashboardPage() {

    const {
        dashboard,
        loading,
        error,
        refreshDashboard,
    } = useDashboard();


    return (

        <section className="dashboard-page">

            {/* DASHBOARD HEADER */}

            <DashboardHeader
                loading={loading}
                onRefresh={refreshDashboard}
            />


            {/* DASHBOARD CONTENT */}

            <div className="dashboard-content">

                {loading ? (

                    /* LOADING STATE */

                    <div
                        className="dashboard-state"
                        role="status"
                    >

                        <LoaderCircle
                            size={36}
                            strokeWidth={1.4}
                            className="dashboard-spinner"
                        />

                        <h2>

                            Gathering your memories.

                        </h2>

                        <p>

                            Preparing your personal
                            exploration statistics.

                        </p>

                    </div>

                ) : error ? (

                    /* ERROR STATE */

                    <div
                        className="dashboard-state"
                        role="alert"
                    >

                        <AlertCircle
                            size={40}
                            strokeWidth={1.3}
                        />

                        <h2>

                            Something went wrong.

                        </h2>

                        <p>{error}</p>

                        <button
                            type="button"
                            className="dashboard-retry"
                            onClick={refreshDashboard}
                        >

                            <RefreshCw size={16} />

                            Try again

                        </button>

                    </div>

                ) : dashboard ? (

                    /* DASHBOARD ANALYTICS */

                    <>

                        {/* PERSONAL STATISTICS */}

                        <DashboardStats
                            dashboard={dashboard}
                        />


                        {/* MONTHLY EXPLORATION ACTIVITY */}

                        <DashboardActivity
                            monthlyOutings={
                                dashboard.monthly_outings
                            }
                        />


                        {/* PERSONAL EXPLORATION INSIGHTS */}

                        <div className="dashboard-insights-grid">

                            <DashboardCategories
                                favouriteCategories={
                                    dashboard.favourite_categories
                                }
                            />

                            <DashboardPlaces
                                mostVisitedPlaces={
                                    dashboard.most_visited_places
                                }
                            />

                        </div>


                        {/* PERSONAL HIGHLIGHTS */}

                        <DashboardHighlights
                            dashboard={dashboard}
                        />

                    </>

                ) : (

                    /* FALLBACK STATE */

                    <div className="dashboard-state">

                        <Compass
                            size={40}
                            strokeWidth={1.2}
                        />

                        <h2>

                            Statistics unavailable.

                        </h2>

                        <p>

                            Refresh your dashboard
                            to try again.

                        </p>

                        <button
                            type="button"
                            className="dashboard-retry"
                            onClick={refreshDashboard}
                        >

                            <RefreshCw size={16} />

                            Refresh dashboard

                        </button>

                    </div>

                )}

            </div>

        </section>

    );

}

export default DashboardPage;