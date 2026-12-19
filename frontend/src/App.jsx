import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
} from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";
import OfflineBanner from "./components/OfflineBanner";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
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
        <Link to="/admin">Admin</Link>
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
            <Route path="/stations" element={<Placeholder title="Stations" />} />
            <Route path="/bikes" element={<Placeholder title="Bikes" />} />
            <Route path="/history" element={<Placeholder title="Rental History" />} />
            <Route path="/profile" element={<Placeholder title="My Profile" />} />
            <Route path="/reports" element={<Placeholder title="Report Damage" />} />
          </Route>

          <Route element={<ProtectedRoute adminOnly />}>
            <Route path="/admin" element={<Placeholder title="Admin Dashboard" />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;