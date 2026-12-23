import { useEffect, useRef, useState } from "react";
import api from "../api/client";

const EMPTY_FORM = {
  station_name: "",
  latitude: "",
  longitude: "",
  capacity: "",
};

function getErrorMessage(error, fallback) {
  return error.response?.data?.error || error.message || fallback;
}

function formatCoordinate(value) {
  if (value == null || !Number.isFinite(Number(value))) return "Not available";
  return Number(value).toFixed(5);
}

function formatCount(value) {
  if (value == null || !Number.isFinite(Number(value))) return "Not available";
  return Number(value).toLocaleString();
}

export default function AdminStations() {
  const [stations, setStations] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [success, setSuccess] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const submittingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadStations() {
      setLoading(true);
      setListError("");

      try {
        const response = await api.get("/stations", {
          signal: controller.signal,
        });

        if (!Array.isArray(response.data)) {
          throw new Error("The server returned an unexpected stations response.");
        }

        setStations(response.data);
      } catch (error) {
        if (controller.signal.aborted) return;
        setListError(getErrorMessage(error, "Unable to load stations."));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadStations();
    return () => controller.abort();
  }, [reloadCount]);

  function updateForm(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setSubmitError("");
    setSuccess("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");
    setSuccess("");

    if (submittingRef.current) return;

    const stationName = form.station_name.trim();
    const latitude = Number(form.latitude);
    const longitude = Number(form.longitude);
    const capacity = Number(form.capacity);

    if (
      !stationName ||
      form.latitude.trim() === "" ||
      form.longitude.trim() === "" ||
      form.capacity.trim() === ""
    ) {
      setSubmitError("Complete all station fields before submitting.");
      return;
    }

    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      setSubmitError("Latitude must be between -90 and 90.");
      return;
    }

    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      setSubmitError("Longitude must be between -180 and 180.");
      return;
    }

    if (!Number.isInteger(capacity) || capacity <= 0) {
      setSubmitError("Capacity must be a positive whole number.");
      return;
    }

    submittingRef.current = true;
    setSaving(true);

    try {
      const response = await api.post("/stations", {
        station_name: stationName,
        latitude,
        longitude,
        capacity,
      });

      const createdStation = response.data;
      setSuccess(
        createdStation?.station_id != null
          ? `Station "${createdStation.station_name}" created successfully (ID ${createdStation.station_id}).`
          : "Station created successfully."
      );
      setForm(EMPTY_FORM);
      setReloadCount((count) => count + 1);
    } catch (error) {
      setSubmitError(getErrorMessage(error, "Unable to create the station."));
    } finally {
      submittingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <main className="page admin-stations-page" aria-busy={loading || saving}>
      <header className="admin-stations-header">
        <p className="admin-stations-eyebrow">ADMINISTRATION</p>
        <h1>Manage Stations</h1>
        <p>Review station capacity and locations, or add a new station.</p>
      </header>

      <div className="admin-stations-layout">
        <section className="admin-stations-panel" aria-labelledby="create-station-title">
          <h2 id="create-station-title">Add a station</h2>
          <form className="admin-station-form" onSubmit={handleSubmit}>
            <label htmlFor="station-name">Station name</label>
            <input
              id="station-name"
              name="station_name"
              type="text"
              value={form.station_name}
              onChange={updateForm}
              autoComplete="off"
              maxLength={100}
              required
            />

            <div className="admin-station-coordinates">
              <div>
                <label htmlFor="station-latitude">Latitude</label>
                <input
                  id="station-latitude"
                  name="latitude"
                  type="number"
                  min="-90"
                  max="90"
                  step="any"
                  value={form.latitude}
                  onChange={updateForm}
                  required
                />
              </div>
              <div>
                <label htmlFor="station-longitude">Longitude</label>
                <input
                  id="station-longitude"
                  name="longitude"
                  type="number"
                  min="-180"
                  max="180"
                  step="any"
                  value={form.longitude}
                  onChange={updateForm}
                  required
                />
              </div>
            </div>

            <label htmlFor="station-capacity">Dock capacity</label>
            <input
              id="station-capacity"
              name="capacity"
              type="number"
              min="1"
              step="1"
              value={form.capacity}
              onChange={updateForm}
              required
            />

            {submitError && <p className="admin-station-error" role="alert">{submitError}</p>}
            {success && <p className="admin-station-success" role="status">{success}</p>}

            <button type="submit" disabled={saving}>
              {saving ? "Creating station..." : "Create station"}
            </button>
          </form>
        </section>

        <section
          className="admin-stations-panel admin-stations-list-panel"
          aria-labelledby="stations-list-title"
        >
          <div className="admin-stations-list-heading">
            <div>
              <h2 id="stations-list-title">Existing stations</h2>
              {!loading && !listError && (
                <p>{stations.length} {stations.length === 1 ? "station" : "stations"}</p>
              )}
            </div>
            {listError && (
              <button
                className="admin-station-retry"
                type="button"
                onClick={() => setReloadCount((count) => count + 1)}
              >
                Retry
              </button>
            )}
          </div>

          {loading ? (
            <p className="admin-stations-message" role="status">Loading stations...</p>
          ) : listError ? (
            <p className="admin-stations-message admin-station-error" role="alert">
              {listError}
            </p>
          ) : stations.length === 0 ? (
            <p className="admin-stations-message">
              No stations have been added yet.
            </p>
          ) : (
            <div className="admin-station-cards">
              {stations.map((station) => (
                <article className="admin-station-card" key={station.station_id}>
                  <div className="admin-station-card-heading">
                    <div>
                      <p>Station {station.station_id}</p>
                      <h3>{station.station_name}</h3>
                    </div>
                    <span
                      className={`admin-station-status${station.station_status ? ` admin-station-status-${station.station_status.toLowerCase()}` : ""}`}
                    >
                      {station.station_status || "Status not set"}
                    </span>
                  </div>
                  <dl className="admin-station-details">
                    <div>
                      <dt>Location</dt>
                      <dd>
                        {formatCoordinate(station.latitude)}, {formatCoordinate(station.longitude)}
                      </dd>
                    </div>
                    <div>
                      <dt>Capacity</dt>
                      <dd>{formatCount(station.capacity)}</dd>
                    </div>
                    <div>
                      <dt>Available bikes</dt>
                      <dd>{formatCount(station.available_bikes)}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
