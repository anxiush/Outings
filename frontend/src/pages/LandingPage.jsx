import {
  ArrowUpRight,
  ArrowRight,
  Map,
  BookOpen,
  History,
  Compass,
  Bookmark,
  ChartNoAxesColumn,
} from "lucide-react";

import { Link } from "react-router-dom";

import "../styles/preview.css";


const collections = [
  {
    category: "Food & Drink",
    title: "The coffee edit",
    description: "Slow mornings and somewhere new to sit.",
    image:
      "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=900&q=85&fit=crop",
  },
  {
    category: "Art & Culture",
    title: "A little culture",
    description: "Discover spaces that change your perspective.",
    image:
      "https://images.unsplash.com/photo-1531058020387-3be344556be6?w=900&q=85&fit=crop",
  },
  {
    category: "The Outdoors",
    title: "The great escape",
    description: "A little distance from the everyday.",
    image:
      "https://images.unsplash.com/photo-1472396961693-142e6e269027?w=900&q=85&fit=crop",
  },
];


const features = [
  {
    number: "01",
    icon: Map,
    title: "Your world, mapped.",
    description:
      "See every place you've explored on your own interactive map.",
  },
  {
    number: "02",
    icon: BookOpen,
    title: "Memories that stay.",
    description:
      "Capture your experiences with personal stories, ratings and photographs.",
  },
  {
    number: "03",
    icon: Compass,
    title: "Discover something new.",
    description:
      "Find inspiration through experiences shared by fellow explorers.",
  },
  {
    number: "04",
    icon: Bookmark,
    title: "Somewhere for someday.",
    description:
      "Save the places you'd love to visit and make your next outing count.",
  },
  {
    number: "05",
    icon: ChartNoAxesColumn,
    title: "A life in numbers.",
    description:
      "Understand your exploration habits through personal statistics and insights.",
  },
  {
    number: "06",
    icon: History,
    title: "Relive your adventures.",
    description:
      "Look back at your favourite memories with monthly and yearly Rewind stories.",
  },
];


function LandingPage() {

  return (

    <div className="landing-page">

      {/* NAVIGATION */}

      <header className="preview-navbar">

        <div className="container preview-nav-inner">

          <Link to="/" className="wordmark">
            outings<span>.</span>
          </Link>

          <nav
            className="preview-nav-links"
            aria-label="Main navigation"
          >

            <a href="#discover">Discover</a>

            <a href="#community">Community</a>

            <a href="#about">About</a>

          </nav>

          <div className="public-nav-actions">

            <Link to="/login" className="nav-login">
              Log in
            </Link>

            <Link to="/register" className="btn btn-dark">

              Get started

              <ArrowUpRight size={16} />

            </Link>

          </div>

        </div>

      </header>


      <main className="content-container">

        {/* HERO SECTION */}

        <section className="preview-hero">

          <div className="hero-copy">

            <p className="eyebrow">
              The art of going out
            </p>

            <h1 className="display-heading">
              A life well <em>explored.</em>
            </h1>

            <p className="hero-description">

              Discover new places. Collect meaningful moments.
              Make the everyday extraordinary.

              Outings is your personal space to remember
              where you've been and discover where to go next.

            </p>

            <div className="hero-actions">

              <Link
                to="/register"
                className="btn btn-primary"
              >

                Start your journey

                <ArrowUpRight size={17} />

              </Link>

              <a
                href="#discover"
                className="btn btn-secondary"
              >
                Explore Outings
              </a>

            </div>

            <div className="hero-note">

              <span className="hero-note-dot" />

              Your places. Your memories. Your world.

            </div>

          </div>


          <div className="hero-visual">

            <img
              className="hero-image"
              src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1400&q=85&fit=crop"
              alt="A welcoming cafe waiting to be explored"
              fetchPriority="high"
            />

            <div className="hero-image-label">

              <Compass size={22} strokeWidth={1.4} />

              <div>

                <strong>Somewhere new.</strong>

                <span>Every place has a story.</span>

              </div>

            </div>

            <div className="image-caption">

              <span>THE OUTINGS EDIT</span>

              <span>001 — EXPLORATION</span>

            </div>

          </div>

        </section>


        {/* BRAND STRIP */}

        <div className="landing-brand-strip">

          <span>Go somewhere.</span>

          <span className="brand-strip-dot" />

          <span>Feel something.</span>

          <span className="brand-strip-dot" />

          <span>Remember everything.</span>

        </div>


        {/* DISCOVERY SECTION */}

        <section
          id="discover"
          className="section landing-discovery"
        >

          <div className="editorial-header">

            <div>

              <p className="eyebrow">
                The discovery edit
              </p>

              <h2 className="section-heading">
                Worth stepping out for.
              </h2>

            </div>

            <Link
              to="/register"
              className="btn btn-text"
            >

              Discover more

              <ArrowRight size={16} />

            </Link>

          </div>

          <div className="editorial-grid">

            {collections.map((item) => (

              <article
                className="editorial-item"
                key={item.category}
              >

                <div className="editorial-image-wrapper">

                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                  />

                </div>

                <p className="eyebrow">
                  {item.category}
                </p>

                <h3>{item.title}</h3>

                <p>{item.description}</p>

              </article>

            ))}

          </div>

        </section>


        {/* FEATURES SECTION */}

        <section
          id="about"
          className="landing-features"
        >

          <div className="landing-features-header">

            <p className="eyebrow">
              Your world, your story
            </p>

            <h2>More than just places.</h2>

            <p>

              A thoughtful space for everything
              you experience outside your everyday routine.

            </p>

          </div>


          <div className="landing-feature-grid">

            {features.map((feature) => {

              const Icon = feature.icon;

              return (

                <article
                  className="landing-feature"
                  key={feature.number}
                >

                  <div className="landing-feature-top">

                    <Icon size={30} strokeWidth={1.3} />

                    <span>{feature.number}</span>

                  </div>

                  <h3>{feature.title}</h3>

                  <p>{feature.description}</p>

                </article>

              );

            })}

          </div>

        </section>


        {/* COMMUNITY SECTION */}

        <section
          id="community"
          className="landing-community"
        >

          <div className="landing-community-image">

            <img
              src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1200&q=85&fit=crop"
              alt="Friends spending time together outdoors"
              loading="lazy"
            />

          </div>


          <div className="landing-community-copy">

            <p className="eyebrow">
              Better when shared
            </p>

            <h2>
              Different people.
              <br />
              Different places.
              <br />
              Endless stories.
            </h2>

            <p>

              Explore experiences shared by others,
              find inspiration for your next adventure,
              and share your own discoveries with the world.

            </p>

            <Link
              to="/register"
              className="btn btn-primary"
            >

              Join the community

              <ArrowUpRight size={17} />

            </Link>

          </div>

        </section>


        {/* FINAL CALL TO ACTION */}

        <section className="landing-cta">

          <Compass size={44} strokeWidth={1} />

          <p className="eyebrow">
            The world is waiting
          </p>

          <h2>Your next story starts outside.</h2>

          <p>

            Somewhere you've never been.
            Something you've never tried.
            A memory you haven't made yet.

          </p>

          <Link
            to="/register"
            className="btn btn-primary"
          >

            Create your account

            <ArrowUpRight size={17} />

          </Link>

          <span className="landing-cta-login">

            Already exploring?

            <Link to="/login">Log in</Link>

          </span>

        </section>

      </main>


      {/* FOOTER */}

      <footer className="preview-footer">

        <div className="container">

          <div className="landing-footer-main">

            <div className="landing-footer-brand">

              <Link to="/" className="wordmark">
                outings<span>.</span>
              </Link>

              <p>
                The places we go.
                The memories we keep.
              </p>

            </div>


            <div className="landing-footer-links">

              <div>

                <h4>Explore</h4>

                <a href="#discover">Discover</a>

                <a href="#community">Community</a>

                <a href="#about">About Outings</a>

              </div>

              <div>

                <h4>Account</h4>

                <Link to="/login">Log in</Link>

                <Link to="/register">Get started</Link>

              </div>

            </div>

          </div>


          <div className="landing-footer-bottom">

            <p>
              © {new Date().getFullYear()} Outings
            </p>

            <p>Made for the curious.</p>

          </div>

        </div>

      </footer>

    </div>

  );

}

export default LandingPage;