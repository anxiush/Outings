import { useMemo } from "react";

import {
    Compass,
    Coffee,
    Utensils,
    Trees,
    Landmark,
    Film,
    Wine,
    ShoppingBag,
    Mountain,
    Music,
    BookOpen,
    Palette,
    Dumbbell,
    MapPin,
    Trophy,
} from "lucide-react";

import "../../styles/dashboard-categories.css";


// ========================================
// CATEGORY ICON
// ========================================

function getCategoryIcon(category) {

    const name = String(category).toLowerCase();

    if (/cafe|café|coffee/.test(name)) {
        return Coffee;
    }

    if (/restaurant|food|dining/.test(name)) {
        return Utensils;
    }

    if (/park|garden|nature/.test(name)) {
        return Trees;
    }

    if (/museum|history|heritage/.test(name)) {
        return Landmark;
    }

    if (/cinema|movie|entertainment/.test(name)) {
        return Film;
    }

    if (/bar|pub|nightlife/.test(name)) {
        return Wine;
    }

    if (/shopping|mall|market/.test(name)) {
        return ShoppingBag;
    }

    if (/mountain|adventure|hiking/.test(name)) {
        return Mountain;
    }

    if (/music|concert/.test(name)) {
        return Music;
    }

    if (/library|book/.test(name)) {
        return BookOpen;
    }

    if (/art|gallery/.test(name)) {
        return Palette;
    }

    if (/sport|fitness|gym/.test(name)) {
        return Dumbbell;
    }

    return MapPin;

}


// ========================================
// PREPARE CATEGORY STATISTICS
// ========================================

function prepareCategories(favouriteCategories) {

    if (!Array.isArray(favouriteCategories)) {
        return [];
    }

    const categories = favouriteCategories
        .map((category) => ({

            name:
                category.place__category__name ||
                "Other experiences",

            visits: Number(category.visits),

        }))
        .filter((category) =>

            Number.isFinite(category.visits) &&
            category.visits > 0

        )
        .sort((first, second) =>

            second.visits - first.visits ||
            first.name.localeCompare(second.name)

        );


    const totalVisits = categories.reduce(

        (total, category) => total + category.visits,

        0

    );


    return categories.map((category) => ({

        ...category,

        percentage: totalVisits > 0
            ? (category.visits / totalVisits) * 100
            : 0,

    }));

}


// ========================================
// CATEGORY DISTRIBUTION ROW
// ========================================

function CategoryRow({
    category,
    isFavourite,
}) {

    const Icon = getCategoryIcon(category.name);


    return (

        <div className="dashboard-category-row">

            <div
                className={
                    `dashboard-category-icon ${
                        isFavourite
                            ? "is-favourite"
                            : ""
                    }`
                }
            >

                <Icon
                    size={21}
                    strokeWidth={1.5}
                />

            </div>


            <div className="dashboard-category-content">

                <div className="dashboard-category-topline">

                    <h3>{category.name}</h3>

                    <span>

                        {category.visits}{" "}

                        {category.visits === 1
                            ? "outing"
                            : "outings"}

                        {" · "}

                        {category.percentage.toFixed(1)}%

                    </span>

                </div>


                <div
                    className="dashboard-category-track"
                    role="meter"
                    aria-label={`${category.name} share of outings`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={
                        Number(category.percentage.toFixed(1))
                    }
                >

                    <div
                        className={
                            `dashboard-category-fill ${
                                isFavourite
                                    ? "is-favourite"
                                    : ""
                            }`
                        }
                        style={{
                            width: `${category.percentage}%`,
                        }}
                    />

                </div>

            </div>

        </div>

    );

}


// ========================================
// DASHBOARD FAVOURITE CATEGORIES
// ========================================

function DashboardCategories({
    favouriteCategories = [],
}) {

    const categories = useMemo(

        () => prepareCategories(favouriteCategories),

        [favouriteCategories]

    );


    const favourite = categories[0] || null;


    return (

        <section
            className="dashboard-categories"
            aria-labelledby="dashboard-categories-heading"
        >

            {/* SECTION HEADER */}

            <div className="dashboard-categories-heading">

                <span className="dashboard-categories-eyebrow">

                    03 — Your exploration style

                </span>

                <h2 id="dashboard-categories-heading">

                    What draws you out.

                </h2>

                <p>

                    The experiences you find yourself
                    returning to.

                </p>

            </div>


            {favourite ? (

                <>

                    {/* FAVOURITE CATEGORY HIGHLIGHT */}

                    <div className="dashboard-favourite-highlight">

                        <div className="dashboard-favourite-icon">

                            <Trophy
                                size={26}
                                strokeWidth={1.4}
                            />

                        </div>


                        <div className="dashboard-favourite-info">

                            <span>Most explored category</span>

                            <h3>{favourite.name}</h3>

                            <small>

                                {favourite.visits}{" "}

                                {favourite.visits === 1
                                    ? "outing"
                                    : "outings"}

                            </small>

                        </div>


                        <strong className="dashboard-favourite-percentage">

                            {favourite.percentage.toFixed(1)}%

                        </strong>

                    </div>


                    {/* CATEGORY DISTRIBUTION */}

                    <div className="dashboard-category-list">

                        {categories.map((category) => (

                            <CategoryRow
                                key={category.name}
                                category={category}
                                isFavourite={
                                    category.visits === favourite.visits
                                }
                            />

                        ))}

                    </div>


                    {/* FOOTER */}

                    <div className="dashboard-categories-footer">

                        <Compass
                            size={15}
                            strokeWidth={1.5}
                        />

                        Based on your complete outing history.

                    </div>

                </>

            ) : (

                /* EMPTY STATE */

                <div className="dashboard-categories-empty">

                    <Compass
                        size={42}
                        strokeWidth={1.2}
                    />

                    <h3>Discover your exploration style.</h3>

                    <p>

                        As you record more outings,
                        your favourite categories will
                        begin to take shape.

                    </p>

                </div>

            )}

        </section>

    );

}

export default DashboardCategories;