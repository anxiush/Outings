import { useState } from "react";

import {
  ArrowDown,
} from "lucide-react";

import ExperienceCard from "./ExperienceCard";

import "../../styles/discover-cards.css";


const PAGE_SIZE = 9;


// ========================================
// EXPERIENCE GRID
// ========================================

function ExperienceGrid({
  experiences = [],
}) {

  const [visibleCount, setVisibleCount] =
    useState(PAGE_SIZE);


  const visibleExperiences =
    experiences.slice(0, visibleCount);


  const remainingCount =
    Math.max(
      experiences.length - visibleCount,
      0
    );


  const hasMore =
    remainingCount > 0;


  function handleLoadMore() {

    setVisibleCount(
      (previous) => previous + PAGE_SIZE
    );

  }


  return (

    <div className="discover-grid-wrapper">

      {/* EXPERIENCE CARDS */}

      <div className="discover-experience-grid">

        {visibleExperiences.map((experience) => (

          <ExperienceCard
            key={experience.id}
            experience={experience}
          />

        ))}

      </div>


      {/* LOAD MORE SECTION */}

      <div className="discover-grid-footer">

        <p role="status">

          Showing {visibleExperiences.length}

          {" of "}

          {experiences.length}

          {" experiences"}

        </p>


        {hasMore && (

          <button
            type="button"
            className="discover-load-more"
            onClick={handleLoadMore}
          >

            Explore more

            <ArrowDown
              size={17}
              strokeWidth={1.6}
            />

          </button>

        )}

      </div>

    </div>

  );

}

export default ExperienceGrid;