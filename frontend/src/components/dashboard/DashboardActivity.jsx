import { useMemo } from "react";

import {
    CalendarDays,
    TrendingUp,
    BarChart3,
} from "lucide-react";

import "../../styles/dashboard-activity.css";


// ========================================
// PREPARE MONTHLY ACTIVITY
// ========================================

function prepareMonthlyActivity(monthlyOutings) {

    const activityMap = new Map();

    const records = Array.isArray(monthlyOutings)
        ? monthlyOutings
        : [];

    records.forEach((record) => {

        const month = String(record.month || "").slice(0, 7);

        const visits = Number(record.visits);

        if (
            /^\d{4}-\d{2}$/.test(month) &&
            Number.isFinite(visits) &&
            visits >= 0
        ) {

            activityMap.set(
                month,
                (activityMap.get(month) || 0) + visits
            );

        }

    });


    const today = new Date();

    const months = [];


    // Generate the last six calendar months

    for (let index = 5; index >= 0; index--) {

        const date = new Date(
            today.getFullYear(),
            today.getMonth() - index,
            1
        );

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const key = `${year}-${month}`;


        months.push({

            id: key,

            label: date.toLocaleDateString("en-GB", {
                month: "short",
            }),

            fullLabel: date.toLocaleDateString("en-GB", {
                month: "long",
                year: "numeric",
            }),

            visits: activityMap.get(key) || 0,

        });

    }

    return months;

}


// ========================================
// DASHBOARD ACTIVITY COMPONENT
// ========================================

function DashboardActivity({ monthlyOutings = [] }) {

    const months = useMemo(

        () => prepareMonthlyActivity(monthlyOutings),

        [monthlyOutings]

    );


    const totalOutings = months.reduce(

        (total, month) => total + month.visits,

        0

    );


    const highestVisits = Math.max(

        0,

        ...months.map((month) => month.visits)

    );


    const mostActiveMonth = months.reduce(

        (best, month) =>

            month.visits >= best.visits
                ? month
                : best,

        months[0]

    );


    // Calculate a suitable chart scale

    const chartStep = Math.max(
        1,
        Math.ceil(highestVisits / 4)
    );

    const chartMaximum = chartStep * 4;

    const axisValues = [
        chartMaximum,
        chartStep * 3,
        chartStep * 2,
        chartStep,
        0,
    ];


    return (

        <section
            className="dashboard-activity"
            aria-labelledby="dashboard-activity-heading"
        >

            {/* SECTION HEADER */}

            <div className="activity-heading">

                <div className="activity-heading-content">

                    <span className="activity-eyebrow">

                        02 — Exploration activity

                    </span>

                    <h2 id="dashboard-activity-heading">

                        The rhythm of your adventures.

                    </h2>

                    <p>

                        A month-by-month look at your
                        exploration journey.

                    </p>

                </div>


                <div className="activity-period">

                    <CalendarDays
                        size={15}
                        strokeWidth={1.5}
                    />

                    Last 6 months

                </div>

            </div>


            {/* ACTIVITY SUMMARY */}

            <div className="activity-summary">

                <div className="activity-summary-item">

                    <span>Total outings</span>

                    <strong>

                        {totalOutings.toLocaleString("en-IN")}

                    </strong>

                    <small>In the last six months</small>

                </div>


                <div className="activity-summary-item">

                    <span>Most active month</span>

                    <strong className="activity-best-month">

                        {highestVisits > 0
                            ? mostActiveMonth.fullLabel
                            : "—"}

                    </strong>

                    <small className="activity-highlight">

                        <TrendingUp
                            size={14}
                            strokeWidth={1.6}
                        />

                        {highestVisits}{" "}

                        {highestVisits === 1
                            ? "outing"
                            : "outings"}

                    </small>

                </div>

            </div>


            {/* MONTHLY ACTIVITY CHART */}

            {totalOutings > 0 ? (

                <>

                    <div
                        className="activity-chart"
                        role="group"
                        aria-label="Monthly outings over the last six months"
                    >

                        {/* VERTICAL AXIS */}

                        <div
                            className="activity-y-axis"
                            aria-hidden="true"
                        >

                            {axisValues.map((value) => (

                                <span key={value}>

                                    {value}

                                </span>

                            ))}

                        </div>


                        {/* CHART BODY */}

                        <div className="activity-chart-body">

                            <div className="activity-plot">

                                {/* GRID LINES */}

                                <div
                                    className="activity-grid-lines"
                                    aria-hidden="true"
                                >

                                    {axisValues.map((value) => (

                                        <div key={value} />

                                    ))}

                                </div>


                                {/* MONTHLY BARS */}

                                <div className="activity-bars">

                                    {months.map((month) => {

                                        const height =
                                            (month.visits / chartMaximum) * 100;

                                        const isHighest =
                                            month.visits === highestVisits &&
                                            month.visits > 0;

                                        return (

                                            <div
                                                key={month.id}
                                                className="activity-bar-column"
                                                tabIndex={0}
                                                aria-label={
                                                    `${month.fullLabel}: ${month.visits} outings`
                                                }
                                            >

                                                <div
                                                    className={
                                                        `activity-bar ${
                                                            isHighest
                                                                ? "activity-bar-highlight"
                                                                : ""
                                                        }`
                                                    }
                                                    style={{
                                                        height: `${height}%`,
                                                    }}
                                                >

                                                    <span className="activity-bar-value">

                                                        {month.visits}

                                                    </span>

                                                </div>


                                                <div className="activity-tooltip">

                                                    <strong>

                                                        {month.fullLabel}

                                                    </strong>

                                                    <span>

                                                        {month.visits}{" "}

                                                        {month.visits === 1
                                                            ? "outing"
                                                            : "outings"}

                                                    </span>

                                                </div>

                                            </div>

                                        );

                                    })}

                                </div>

                            </div>


                            {/* HORIZONTAL AXIS */}

                            <div className="activity-x-axis">

                                {months.map((month) => (

                                    <span key={month.id}>

                                        {month.label}

                                    </span>

                                ))}

                            </div>

                        </div>

                    </div>


                    {/* CHART LEGEND */}

                    <div className="activity-legend">

                        <div className="activity-legend-item">

                            <span className="activity-legend-dot" />

                            Monthly outings

                        </div>


                        <div className="activity-legend-item">

                            <span className="activity-legend-dot highlight" />

                            Most active month

                        </div>

                    </div>

                </>

            ) : (

                /* EMPTY ACTIVITY STATE */

                <div className="activity-empty">

                    <BarChart3
                        size={42}
                        strokeWidth={1.2}
                    />

                    <h3>

                        Your next chapter awaits.

                    </h3>

                    <p>

                        Add an outing to start building
                        your personal exploration timeline.

                    </p>

                </div>

            )}

        </section>

    );

}

export default DashboardActivity;