import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, CircleMarker, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import api from "../api/client";

function Recenter({ pos }) {
  const map = useMap();
  useEffect(() => {
    if (pos) map.setView(pos);
  }, [pos, map]);
  return null;
}

const asList = (data, key) => (Array.isArray(data) ? data : data?.[key] || []);

export default function Ride() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [rentalId, setRentalId] = useState(state?.rentalId || null);
  const [bikeId, setBikeId] = useState(state?.bikeId || null);
  const [startTime, setStartTime] = useState(null);
  const [seconds, setSeconds] = useState(0);
  const [stations, setStations] = useState([]);
  const [endStation, setEndStation] = useState("");
  const [pos, setPos] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ending, setEnding] = useState(false);
  const [error, setError] = useState("");

  // Find the current ride (and its start time) from the rider's history
  useEffect(() => {
    let active = true;
    api
      .get("/rentals/history")
      .then((res) => {
        if (!active) return;
        const list = asList(res.data, "rentals");
        const current = rentalId
          ? list.find((r) => String(r.rental_id ?? r.id) === String(rentalId))
          : list.find((r) => r.is_active || !r.end_time);
        if (current && !current.end_time) {
          setRentalId(current.rental_id ?? current.id);
          setBikeId(current.bike_id ?? bikeId);
          setStartTime(current.start_time);
        }
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Stations the rider can return the bike to
  useEffect(() => {
    api
      .get("/stations")
      .then((res) => setStations(asList(res.data, "stations")))
      .catch(() => {});
  }, []);

  // Ride timer
  useEffect(() => {
    if (!rentalId) return;
    const tick = () => {
      if (startTime) {
        setSeconds(Math.max(0, Math.floor((Date.now() - new Date(startTime).getTime()) / 1000)));
      } else {
        setSeconds((s) => s + 1);
      }
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [rentalId, startTime]);

  // Live bike location, refreshed every 5 seconds
  useEffect(() => {
    if (!bikeId) return;
    let active = true;
    const load = () =>
      api
        .get(`/bikes/${bikeId}/location`)
        .then((res) => {
          const d = res.data?.location || res.data;
          if (active && d?.lat != null && d?.lng != null) setPos([Number(d.lat), Number(d.lng)]);
        })
        .catch(() => {});
    load();
    const t = setInterval(load, 5000);
    return () => {
      active = false;
      clearInterval(t);
    };
  }, [bikeId]);

  const endRide = async () => {
    if (!endStation) return setError("Choose the station where you are returning the bike.");
    if (!navigator.onLine) return setError("You are offline. Ending a ride needs internet.");
    setEnding(true);
    setError("");
    try {
      const res = await api.post(`/rentals/${rentalId}/end`, { end_station_id: Number(endStation) });
      navigate("/summary", { state: { rentalId, summary: res.data?.rental || res.data } });
    } catch (err) {
      setError(err?.response?.data?.error || err?.response?.data?.message || "Failed to end ride.");
    } finally {
      setEnding(false);
    }
  };

  if (loading) return <p className="loading">Loading your ride...</p>;
  if (!rentalId) {
    return (
      <div className="page narrow">
        <p className="empty">You have no active ride.</p>
        <button className="full" onClick={() => navigate("/stations")}>Find a bike</button>
      </div>
    );
  }

  const mins = Math.floor(seconds / 60);
  const secs = String(seconds % 60).padStart(2, "0");

  return (
    <div className="page narrow">
      <h1>Your ride {bikeId ? `· Bike #${bikeId}` : ""}</h1>

      <div className="panel">
        <div className="timer">{mins}:{secs}</div>
        <p className="card-sub" style={{ textAlign: "center" }}>Ride time</p>
      </div>

      <div className="panel">
        <h3>Bike location</h3>
        {pos ? (
          <MapContainer center={pos} zoom={15} scrollWheelZoom={false} className="map">
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap contributors"
            />
            <CircleMarker
              center={pos}
              radius={10}
              pathOptions={{ color: "#B8812A", fillColor: "#B8812A", fillOpacity: 0.8 }}
            />
            <Recenter pos={pos} />
          </MapContainer>
        ) : (
          <p className="card-sub">Waiting for the bike to send its location...</p>
        )}
      </div>

      <div className="panel">
        <h3>End your ride</h3>
        <select value={endStation} onChange={(e) => setEndStation(e.target.value)}>
          <option value="">Choose a return station</option>
          {stations.map((s) => {
            const id = s.id ?? s.station_id;
            return (
              <option key={id} value={id}>{s.name || s.station_name}</option>
            );
          })}
        </select>
        <button className="btn-danger full" onClick={endRide} disabled={ending}>
          {ending ? "Ending..." : "End ride"}
        </button>
      </div>

      {error && <p className="error">{error}</p>}
    </div>
  );
}