import { useState } from "react";

import {
    Compass,
    ArrowRight,
    RefreshCw,
    LoaderCircle,
    AlertCircle,
} from "lucide-react";

import { useRewind } from "../hooks/useRewind";

import RewindStories from "../components/rewind/RewindStories";

import "../styles/rewind.css";


const MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];


function RewindPage() {

    const {
        rewind,
        loading,
        error,
        year,
        setYear,
        month,
        setMonth,
        refreshRewind,
    } = useRewind();

    const [isPlaying, setIsPlaying] = useState(false);

    const currentYear = new Date().getFullYear();

    const years = Array.from(
        { length: 10 },
        (_, index) => currentYear - index
    );

    const period = month
        ? `${MONTHS[month - 1]} ${year}`
        : String(year);

    const hasOutings =
        Number(rewind?.total_outings) > 0;


    return (

        <section className="rewind-page">

            {/* PAGE HEADER */}

            <header className="rewind-header">

                <span className="rewind-eyebrow">
                    Your memories, reimagined
                </span>

                <h1>Rewind.</h1>

                <p>
                    Take a moment to remember
                    how far you've come.
                </p>

            </header>


            {/* PERIOD SELECTION */}

            <div className="rewind-filters">

                <label>

                    <span>Select year</span>

                    <select
                        value={year}
                        onChange={(event) => {
                            setIsPlaying(false);
                            setYear(Number(event.target.value));
                        }}
                    >

                        {years.map((item) => (

                            <option key={item} value={item}>
                                {item}
                            </option>

                        ))}

                    </select>

                </label>


                <label>

                    <span>Select period</span>

                    <select
                        value={month ?? ""}
                        onChange={(event) => {

                            setIsPlaying(false);

                            setMonth(
                                event.target.value === ""
                                    ? null
                                    : Number(event.target.value)
                            );

                        }}
                    >

                        <option value="">Entire year</option>

                        {MONTHS.map((name, index) => (

                            <option
                                key={name}
                                value={index + 1}
                            >
                                {name}
                            </option>

                        ))}

                    </select>

                </label>

            </div>


            {/* LOADING */}

            {loading ? (

                <div className="rewind-state" role="status">

                    <LoaderCircle
                        size={36}
                        className="rewind-spinner"
                    />

                    <h2>Revisiting your memories.</h2>

                    <p>Preparing your personal Rewind.</p>

                </div>

            ) : error ? (

                /* ERROR */

                <div className="rewind-state" role="alert">

                    <AlertCircle size={36} />

                    <h2>Something went wrong.</h2>

                    <p>{error}</p>

                    <button
                        type="button"
                        className="rewind-button"
                        onClick={refreshRewind}
                    >
                        <RefreshCw size={16} />
                        Try again
                    </button>

                </div>

            ) : !hasOutings ? (

                /* EMPTY PERIOD */

                <div className="rewind-state">

                    <Compass
                        size={48}
                        strokeWidth={1.2}
                    />

                    <h2>No memories for {period}.</h2>

                    <p>
                        Select another period or
                        record some new adventures.
                    </p>

                </div>

            ) : isPlaying ? (

                /* REWIND STORIES */

                <RewindStories
                    key={`${year}-${month ?? "all"}`}
                    rewind={rewind}
                    period={period}
                    onClose={() => setIsPlaying(false)}
                />

            ) : (

                /* OPENING COVER */

                <div className="rewind-cover">

                    <span className="rewind-cover-label">
                        Outings / Rewind
                    </span>

                    <div className="rewind-compass">

                        <Compass
                            size={100}
                            strokeWidth={0.7}
                        />

                    </div>

                    <h2>{period}.</h2>

                    <h3>

                        {month
                            ? "A month worth remembering."
                            : "A year worth remembering."}

                    </h3>

                    <p>
                        The places you explored.
                        The moments you collected.
                        The memories that stayed.
                    </p>

                    <button
                        type="button"
                        className="rewind-button"
                        onClick={() => setIsPlaying(true)}
                    >

                        Begin your Rewind

                        <ArrowRight size={18} />

                    </button>

                </div>

            )}

        </section>

    );

}

export default RewindPage;