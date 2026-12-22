import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ExperiencesProvider from "./context/ExperiencesProvider";
import WishlistProvider from "./context/WishlistProvider";

import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";

import WorkspaceLayout from "./layouts/WorkspaceLayout";

import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

import WorkspacePage from "./pages/WorkspacePage";
import JournalPage from "./pages/JournalPage";
import JournalDetailPage from "./pages/JournalDetailPage";
import DiscoverPage from "./pages/DiscoverPage";
import WishlistPage from "./pages/WishlistPage";
import DashboardPage from "./pages/DashboardPage";
import RewindPage from "./pages/RewindPage";
import PublicExperiencePage from "./pages/PublicExperiencePage";


export default function App() {

  return (

    <BrowserRouter>

      <AuthProvider>

        <Routes>

          {/* Public routes — guests only */}

          <Route
            path="/"
            element={
              <PublicRoute>
                <LandingPage />
              </PublicRoute>
            }
          />

          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />

          <Route
            path="/register"
            element={
              <PublicRoute>
                <RegisterPage />
              </PublicRoute>
            }
          />


          {/* Protected workspace */}

          <Route
            path="/app"
            element={

              <ProtectedRoute>

                <ExperiencesProvider>

                  <WishlistProvider>

                    <WorkspaceLayout />

                  </WishlistProvider>

                </ExperiencesProvider>

              </ProtectedRoute>

            }
          >

            <Route index element={<WorkspacePage />} />

            <Route
              path="journal"
              element={<JournalPage />}
            />

            <Route
              path="journal/:experienceId"
              element={<JournalDetailPage />}
            />

            <Route
              path="discover"
              element={<DiscoverPage />}
            />

            <Route
              path="discover/:experienceId"
              element={<PublicExperiencePage />}
            />

            <Route
              path="wishlist"
              element={<WishlistPage />}
            />

            <Route
              path="dashboard"
              element={<DashboardPage />}
            />

            <Route
              path="rewind"
              element={<RewindPage />}
            />

            <Route
              path="*"
              element={<Navigate to="/app" replace />}
            />

          </Route>


          {/* Unknown routes */}

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>

      </AuthProvider>

    </BrowserRouter>

  );

}