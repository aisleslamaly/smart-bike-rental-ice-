import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  NavLink,
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./context/useAuth";
import OfflineBanner from "./components/OfflineBanner";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminBikes from "./pages/AdminBikes";
import AdminReports from "./pages/AdminReports";
import AdminStats from "./pages/AdminStats";
import AdminStations from "./pages/AdminStations";
import History from "./pages/History";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Register from "./pages/Register";
import Report from "./pages/Report";
import Stations from "./pages/Stations";
import Bikes from "./pages/Bikes";
import Unlock from "./pages/Unlock";
import Ride from "./pages/Ride";
import RideSummary from "./pages/Ridesummary";
import "./App.css";

function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  if (!user) return null;

  const close = () => setOpen(false);

  return (
    <nav className="navbar">
      <div className="nav-top">
        <NavLink to="/stations" className="nav-brand" onClick={close}>
          Smart Bike Rental
        </NavLink>
        <button
          className="nav-toggle"
          onClick={() => setOpen((o) => !o)}
          aria-label="Open menu"
        >
          ☰
        </button>
      </div>

      <div className={open ? "nav-links open" : "nav-links"}>
        <NavLink to="/stations" onClick={close}>Stations</NavLink>
        <NavLink to="/bikes" onClick={close}>Bikes</NavLink>
        <NavLink to="/history" onClick={close}>History</NavLink>
        <NavLink to="/profile" onClick={close}>Profile</NavLink>
        <NavLink to="/reports" onClick={close}>Report Damage</NavLink>

        {user.role === "admin" && (
          <>
            <span className="nav-divider">Admin</span>
            <NavLink to="/admin/stats" onClick={close}>Statistics</NavLink>
            <NavLink to="/admin/stations" onClick={close}>Stations</NavLink>
            <NavLink to="/admin/bikes" onClick={close}>Bikes</NavLink>
            <NavLink to="/admin/reports" onClick={close}>Reports</NavLink>
          </>
        )}

        <button className="btn-secondary nav-logout" onClick={logout}>
          Logout
        </button>
      </div>
    </nav>
  );
}

function Placeholder({ title }) {
  return (
    <main className="page">
      <h1>{title}</h1>
    </main>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <OfflineBanner />
        <Navbar />

        <Routes>
          <Route path="/" element={<Navigate to="/stations" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/stations" element={<Stations />} />
            <Route path="/bikes" element={<Bikes />} />
            <Route path="/history" element={<History />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/reports" element={<Report />} />
            <Route path="/unlock/:bikeId" element={<Unlock />} />
<Route path="/ride" element={<Ride />} />
<Route path="/summary" element={<RideSummary />} />
          </Route>

          <Route element={<ProtectedRoute adminOnly />}>
            <Route path="/admin" element={<Navigate to="/admin/stats" replace />} />
            <Route path="/admin/stats" element={<AdminStats />} />
            <Route path="/admin/stations" element={<AdminStations />} />
            <Route path="/admin/bikes" element={<AdminBikes />} />
            <Route path="/admin/reports" element={<AdminReports />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;