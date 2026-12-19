import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";

export default function Stations() {
  const [stations, setStations] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    api
      .get("/stations")
      .then((res) => {
        if (!active) return;
        setStations(Array.isArray(res.data) ? res.data : res.data?.stations || []);
      })
      .catch((err) => active && setError(err?.response?.data?.message || "Failed to load stations."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const filtered = stations.filter((s) =>
    (s.name || "").toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <p>Loading stations...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div>
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search station"
      />
      <ul>
        {filtered.map((s) => {
          const id = s.id ?? s.station_id;
          const free = s.available_bikes ?? s.bikes_available ?? 0;
          return (
            <li key={id}>
              <strong>{s.name}</strong> — {free} bikes free
              <button onClick={() => navigate(`/bikes?stationId=${id}`)}>Bikes</button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";

export default function Stations() {
  const [stations, setStations] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    api
      .get("/stations")
      .then((res) => {
        if (!active) return;
        setStations(Array.isArray(res.data) ? res.data : res.data?.stations || []);
      })
      .catch((err) => active && setError(err?.response?.data?.message || "Failed to load stations."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const filtered = stations.filter((s) =>
    (s.name || "").toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <p>Loading stations...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div>
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search station"
      />
      <ul>
        {filtered.map((s) => {
          const id = s.id ?? s.station_id;
          const free = s.available_bikes ?? s.bikes_available ?? 0;
          return (
            <li key={id}>
              <strong>{s.name}</strong> — {free} bikes free
              <button onClick={() => navigate(`/bikes?stationId=${id}`)}>Bikes</button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}