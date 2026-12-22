import { useState, useEffect, useRef } from "react";

import {
  Link,
  NavLink,
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  Map,
  BookOpen,
  Compass,
  Bookmark,
  ChartNoAxesColumn,
  History,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRight,
  X,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import WorkspaceRightPanel from "../components/WorkspaceRightPanel";

import "../styles/workspace.css";

const navigationItems = [
  {
    label: "Explore map",
    shortLabel: "Map",
    icon: Map,
    path: "/app",
  },
  {
    label: "My journal",
    shortLabel: "Journal",
    icon: BookOpen,
    path: "/app/journal",
  },
  {
    label: "Discover",
    shortLabel: "Discover",
    icon: Compass,
    path: "/app/discover",
  },
  {
    label: "Wishlist",
    shortLabel: "Saved",
    icon: Bookmark,
    path: "/app/wishlist",
  },
  {
    label: "Dashboard",
    shortLabel: "Stats",
    icon: ChartNoAxesColumn,
    path: "/app/dashboard",
  },
  {
    label: "Rewind",
    shortLabel: "Rewind",
    icon: History,
    path: "/app/rewind",
  },
];

function WorkspaceLayout() {
  const { user, logout } = useAuth();

  const location = useLocation();

  const panelRef = useRef(null);

  // Desktop sidebar preference
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return (
        localStorage.getItem("outings_sidebar_collapsed") ===
        "true"
      );
    } catch {
      return false;
    }
  });

  // Save sidebar preference
  useEffect(() => {
    try {
      localStorage.setItem(
        "outings_sidebar_collapsed",
        String(collapsed)
      );
    } catch {
      // Storage is optional
    }
  }, [collapsed]);

  // Close the responsive panel when navigating
  useEffect(() => {
    panelRef.current?.close();
  }, [location.pathname]);

  // Close the responsive panel on desktop resize
  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(min-width: 1001px)"
    );

    function handleResize(event) {
      if (event.matches) {
        panelRef.current?.close();
      }
    }

    mediaQuery.addEventListener("change", handleResize);

    return () => {
      mediaQuery.removeEventListener(
        "change",
        handleResize
      );
    };
  }, []);

  function toggleSidebar() {
    setCollapsed((previous) => !previous);
  }

  function openRightPanel() {
    if (panelRef.current && !panelRef.current.open) {
      panelRef.current.showModal();
    }
  }

  function closeRightPanel() {
    panelRef.current?.close();
  }

  const displayName = user.first_name || user.username;

  const initials = (
    (user.first_name?.[0] || user.username[0]) +
    (user.last_name?.[0] || "")
  ).toUpperCase();

  return (
    <div
      className={`workspace-layout ${
        collapsed ? "sidebar-collapsed" : ""
      }`}
    >

      {/* Desktop sidebar */}
      <aside className="workspace-sidebar">

        <div className="workspace-brand">

          <div className="workspace-brand-row">

            <Link
              to="/"
              className="wordmark workspace-full-logo"
            >
              outings<span>.</span>
            </Link>

            <button
              type="button"
              className="workspace-sidebar-toggle"
              onClick={toggleSidebar}
              aria-expanded={!collapsed}
              aria-controls="workspace-navigation"
              aria-label={
                collapsed
                  ? "Expand sidebar"
                  : "Collapse sidebar"
              }
              title={
                collapsed
                  ? "Expand sidebar"
                  : "Collapse sidebar"
              }
            >
              {collapsed ? (
                <PanelLeftOpen
                  size={20}
                  strokeWidth={1.7}
                />
              ) : (
                <PanelLeftClose
                  size={20}
                  strokeWidth={1.7}
                />
              )}
            </button>

          </div>

          <p className="workspace-brand-tagline">
            A life well explored.
          </p>

        </div>

        {/* Desktop navigation */}
        <nav
          id="workspace-navigation"
          className="workspace-navigation"
          aria-label="Workspace navigation"
        >

          <p className="workspace-nav-label">
            Workspace
          </p>

          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/app"}
                className={({ isActive }) =>
                  `workspace-nav-item ${
                    isActive ? "active" : ""
                  }`
                }
                aria-label={item.label}
                title={item.label}
              >
                <Icon size={19} strokeWidth={1.7} />

                <span className="workspace-nav-text">
                  {item.label}
                </span>
              </NavLink>
            );
          })}

        </nav>

        {/* Desktop account section */}
        <div className="workspace-account">

          <div
            className="workspace-account-info"
            title={displayName}
          >

            <div className="workspace-avatar">
              {initials}
            </div>

            <div className="workspace-user-details">
              <strong>{displayName}</strong>
              <span>Personal workspace</span>
            </div>

          </div>

          <button
            type="button"
            className="workspace-logout"
            onClick={logout}
            aria-label="Log out"
            title="Log out"
          >
            <LogOut size={17} strokeWidth={1.7} />

            <span className="workspace-logout-text">
              Log out
            </span>
          </button>

        </div>

      </aside>

      {/* Mobile header */}
      <header className="workspace-mobile-header">

        <Link to="/" className="wordmark">
          outings<span>.</span>
        </Link>

        <div className="workspace-mobile-actions">

          <button
            type="button"
            className="workspace-icon-button"
            onClick={openRightPanel}
            aria-label="Open outings panel"
            aria-haspopup="dialog"
            title="Your outings"
          >
            <PanelRight size={21} strokeWidth={1.7} />
          </button>

          <div
            className="workspace-avatar"
            title={displayName}
            aria-label={displayName}
          >
            {initials}
          </div>

          <button
            type="button"
            className="workspace-icon-button"
            onClick={logout}
            aria-label="Log out"
            title="Log out"
          >
            <LogOut size={19} strokeWidth={1.7} />
          </button>

        </div>

      </header>

      {/* Main workspace */}
      <main className="workspace-main">

        {/* Tablet right-panel toolbar */}
        <div className="workspace-tablet-toolbar">

          <span>Your personal workspace</span>

          <button
            type="button"
            className="workspace-panel-trigger"
            onClick={openRightPanel}
            aria-haspopup="dialog"
          >
            <PanelRight size={17} />
            Your outings
          </button>

        </div>

        <div className="workspace-route-content">
          <Outlet />
        </div>

      </main>

      {/* Desktop right panel */}
      <div className="workspace-desktop-panel">
        <WorkspaceRightPanel key={user.id} />
      </div>

      {/* Responsive right-panel drawer */}
      <dialog
        ref={panelRef}
        className="workspace-panel-dialog"
        aria-label="Your outings"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeRightPanel();
          }
        }}
      >

        <div className="workspace-drawer">

          <div className="workspace-drawer-header">

            <span>Your personal collection</span>

            <button
              type="button"
              className="workspace-icon-button"
              onClick={closeRightPanel}
              aria-label="Close outings panel"
              autoFocus
            >
              <X size={22} strokeWidth={1.7} />
            </button>

          </div>

          <WorkspaceRightPanel key={user.id} />

        </div>

      </dialog>

      {/* Mobile bottom navigation */}
      <nav
        className="workspace-mobile-navigation"
        aria-label="Mobile workspace navigation"
      >

        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/app"}
              className={({ isActive }) =>
                `workspace-mobile-nav-item ${
                  isActive ? "active" : ""
                }`
              }
              aria-label={item.label}
            >
              <Icon size={21} strokeWidth={1.7} />

              <span>{item.shortLabel}</span>

            </NavLink>
          );
        })}

      </nav>

    </div>
  );
}

export default WorkspaceLayout;