import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/client";

export default function Ride() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [rentalId, setRentalId] = useState(state?.rentalId || null);
  const [bikeId, setBikeId] = useState(state?.bikeId || null);
  const [seconds, setSeconds] = useState(0);
  const [loading, setLoading] = useState(!state?.rentalId);
  const [ending, setEnding] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (rentalId) return;
    let active = true;
    api
      .get("/rentals/active")
      .then((res) => {
        if (!active) return;
        const data = res.data?.rental || res.data;
        if (data?.id || data?.rental_id) {
          setRentalId(data.rental_id ?? data.id);
          setBikeId(data.bike_id ?? data.bikeId ?? null);
        }
      })
      .catch(() => active && setError("No active ride found."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [rentalId]);

  useEffect(() => {
    if (!rentalId) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [rentalId]);

  const endRide = async () => {
    if (!rentalId) return;
    setEnding(true);
    setError("");
    try {
      const res = await api.post(`/rentals/${rentalId}/end`);
      navigate("/summary", {
        state: { rentalId, summary: res.data?.rental || res.data },
      });
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to end ride.");
    } finally {
      setEnding(false);
    }
  };

  if (loading) return <p>Loading active ride...</p>;
  if (!rentalId) {
    return (
      <div>
        <p>{error || "No active ride found."}</p>
        <button onClick={() => navigate("/stations")}>Back to Stations</button>
      </div>
    );
  }

  const mins = Math.floor(seconds / 60);
  const secs = String(seconds % 60).padStart(2, "0");

  return (
    <div>
      <h2>Active Ride {bikeId ? `— Bike #${bikeId}` : ""}</h2>
      <p>
        Time: {mins}:{secs}
      </p>
      <button onClick={endRide} disabled={ending}>
        {ending ? "Ending..." : "End Ride"}
      </button>
      {error && <p>{error}</p>}
    </div>
  );
}