import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/client";

export default function RideSummary() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const rentalId = state?.rentalId;
  const [summary, setSummary] = useState(state?.summary || null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (summary || !rentalId) return;
    let active = true;
    api
      .get(`/rentals/${rentalId}`)
      .then((res) => active && setSummary(res.data?.rental || res.data))
      .catch((err) => active && setError(err?.response?.data?.message || "Failed to load summary."));
    return () => {
      active = false;
    };
  }, [rentalId, summary]);

  if (error) return <p>{error}</p>;
  if (!summary) return <p>Loading summary...</p>;

  const duration = summary.duration_minutes ?? summary.duration ?? 0;
  const fare = summary.fare ?? summary.total_cost ?? summary.cost ?? 0;

  return (
    <div>
      <h2>Ride Summary</h2>
      <p>Duration: {duration} min</p>
      <p>Fare: ${fare}</p>
      <button onClick={() => navigate("/stations")}>Done</button>
    </div>
  );
}