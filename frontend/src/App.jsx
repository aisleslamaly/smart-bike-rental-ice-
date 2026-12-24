import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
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
import "./App.css";

function Navbar() {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <nav className="navbar">
      <strong>Smart Bike Rental</strong>

      <Link to="/stations">Stations</Link>
      <Link to="/bikes">Bikes</Link>
      <Link to="/history">History</Link>
      <Link to="/profile">Profile</Link>
      <Link to="/reports">Report Damage</Link>

      {user.role === "admin" && (
        <>
          <Link to="/admin/stats">Admin Statistics</Link>
          <Link to="/admin/stations">Manage Stations</Link>
          <Link to="/admin/bikes">Manage Bikes</Link>
          <Link to="/admin/reports">Manage Reports</Link>
        </>
      )}

      <button onClick={logout}>Logout</button>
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