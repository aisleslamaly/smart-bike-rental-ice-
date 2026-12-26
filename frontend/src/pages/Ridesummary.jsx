import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/client";

export default function RideSummary() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const rentalId = state?.rentalId;
  const [summary, setSummary] = useState(state?.summary || null);
  const [error, setError] = useState("");

  // If the page was refreshed, look the ride up in the history
  useEffect(() => {
    if (summary || !rentalId) return;
    let active = true;
    api
      .get("/rentals/history")
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res.data) ? res.data : res.data?.rentals || [];
        const ride = list.find((r) => String(r.rental_id ?? r.id) === String(rentalId));
        ride ? setSummary(ride) : setError("Ride not found.");
      })
      .catch((err) => active && setError(err?.response?.data?.message || "Failed to load summary."));
    return () => {
      active = false;
    };
  }, [rentalId, summary]);

  if (!rentalId && !summary) {
    return (
      <div className="page narrow">
        <p className="empty">No ride to show.</p>
        <button className="full" onClick={() => navigate("/stations")}>Back to stations</button>
      </div>
    );
  }
  if (error) return <p className="error">{error}</p>;
  if (!summary) return <p className="loading">Loading summary...</p>;

  const duration = summary.duration_min ?? summary.duration_minutes ?? 0;
  const distance = summary.distance_km ?? 0;
  const co2 = summary.co2_saved_g ?? 0;
  const kcal = summary.calories_burned ?? 0;

  return (
    <div className="page narrow">
      <h1>Ride complete</h1>
      <p className="card-sub">Thanks for riding. Here is your trip.</p>

      <div className="stats">
        <div className="stat">
          <div className="stat-value">{Number(distance).toFixed(2)}</div>
          <div className="stat-label">km travelled</div>
        </div>
        <div className="stat">
          <div className="stat-value">{Math.round(duration)}</div>
          <div className="stat-label">minutes</div>
        </div>
        <div className="stat">
          <div className="stat-value">{Math.round(co2)}</div>
          <div className="stat-label">g CO₂ saved</div>
        </div>
        <div className="stat">
          <div className="stat-value">{Math.round(kcal)}</div>
          <div className="stat-label">kcal burned</div>
        </div>
      </div>

      <button className="full" onClick={() => navigate("/history")}>View ride history</button>
      <button className="btn-secondary full" style={{ marginTop: 8 }} onClick={() => navigate("/stations")}>
        Done
      </button>
    </div>
  );
}