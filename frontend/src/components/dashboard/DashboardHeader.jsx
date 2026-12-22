import {
    Compass,
    RefreshCw,
} from "lucide-react";


// ========================================
// DASHBOARD HEADER
// ========================================

function DashboardHeader({
    loading = false,
    onRefresh,
}) {

    return (

        <header className="dashboard-header">

            <div className="dashboard-header-content">

                <div className="dashboard-eyebrow">

                    <Compass
                        size={15}
                        strokeWidth={1.6}
                    />

                    Your world in numbers

                </div>


                <h1>A life well explored.</h1>


                <p>

                    A little perspective on everywhere
                    you've been, everything you've
                    experienced, and the memories
                    you've made along the way.

                </p>

            </div>


            {/* REFRESH DASHBOARD */}

            <button
                type="button"
                className="dashboard-refresh"
                onClick={onRefresh}
                disabled={loading}
                aria-label="Refresh dashboard statistics"
            >

                <RefreshCw
                    size={17}
                    strokeWidth={1.6}
                    className={
                        loading
                            ? "dashboard-spinner"
                            : ""
                    }
                />

                <span>Refresh</span>

            </button>

        </header>

    );

}

export default DashboardHeader;