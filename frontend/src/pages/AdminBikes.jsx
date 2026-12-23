import { useEffect, useRef, useState } from "react";
import api from "../api/client";

const EMPTY_FORM = {
  bike_number: "",
  bike_type: "",
  model: "",
  station_id: "",
  battery_level: "",
  price_per_minute: "",
};

function getErrorMessage(error, fallback) {
  return error.response?.data?.error || error.message || fallback;
}

function statusClass(status) {
  if (status === "available") return "admin-bike-status-available";
  if (status === "maintenance") return "admin-bike-status-maintenance";
  if (status === "rented") return "admin-bike-status-rented";
  return "admin-bike-status-other";
}

function displayValue(value) {
  return value == null || value === "" ? "Not available" : value;
}

function formatPrice(value) {
  if (value == null || !Number.isFinite(Number(value))) return "Not set";
  return `${Number(value).toFixed(2)} / min`;
}

export default function AdminBikes() {
  const [bikes, setBikes] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");
  const [updatingBikeId, setUpdatingBikeId] = useState(null);
  const [statusError, setStatusError] = useState("");
  const [statusSuccess, setStatusSuccess] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const submittingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBikes() {
      setLoading(true);
      setListError("");

      try {
        const response = await api.get("/bikes", {
          signal: controller.signal,
        });

        if (!Array.isArray(response.data)) {
          throw new Error("The server returned an unexpected bikes response.");
        }

        setBikes(response.data);
      } catch (error) {
        if (controller.signal.aborted) return;
        setListError(getErrorMessage(error, "Unable to load bikes."));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadBikes();
    return () => controller.abort();
  }, [reloadCount]);

  function updateForm(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setSubmitError("");
    setCreateSuccess("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");
    setCreateSuccess("");

    if (submittingRef.current) return;

    const bikeNumber = form.bike_number.trim();
    const bikeType = form.bike_type.trim();
    const model = form.model.trim();
    const stationIdText = form.station_id.trim();
    const batteryText = form.battery_level.trim();
    const priceText = form.price_per_minute.trim();

    if (!bikeNumber || !bikeType || !model) {
      setSubmitError("Bike number, type, and model are required.");
      return;
    }

    const payload = {
      bike_number: bikeNumber,
      bike_type: bikeType,
      model,
    };

    if (stationIdText) {
      const stationId = Number(stationIdText);
      if (!Number.isInteger(stationId) || stationId <= 0) {
        setSubmitError("Station ID must be a positive whole number.");
        return;
      }
      payload.station_id = stationId;
    }

    if (batteryText) {
      const batteryLevel = Number(batteryText);
      if (
        !Number.isInteger(batteryLevel) ||
        batteryLevel < 0 ||
        batteryLevel > 100
      ) {
        setSubmitError("Battery level must be a whole number from 0 to 100.");
        return;
      }
      payload.battery_level = batteryLevel;
    }

    if (priceText) {
      const price = Number(priceText);
      if (!Number.isFinite(price) || price < 0) {
        setSubmitError("Price per minute must be zero or greater.");
        return;
      }
      payload.price_per_minute = price;
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      const response = await api.post("/bikes", payload);
      const createdBike = response.data;

      setCreateSuccess(
        createdBike?.bike_id != null
          ? `Bike ${createdBike.bike_number || `#${createdBike.bike_id}`} created successfully.`
          : "Bike created successfully."
      );
      setForm(EMPTY_FORM);
      setReloadCount((count) => count + 1);
    } catch (error) {
      setSubmitError(getErrorMessage(error, "Unable to create the bike."));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  async function updateStatus(bike, status) {
    if (updatingBikeId != null || bike.bike_status === "rented") return;

    setUpdatingBikeId(bike.bike_id);
    setStatusError("");
    setStatusSuccess("");

    try {
      const response = await api.patch(
        `/bikes/${encodeURIComponent(bike.bike_id)}/status`,
        { status }
      );
      const updatedBike = response.data;

      setBikes((current) =>
        current.map((item) =>
          item.bike_id === updatedBike.bike_id ? updatedBike : item
        )
      );
      setStatusSuccess(
        `Bike ${updatedBike.bike_number || `#${updatedBike.bike_id}`} status updated to ${updatedBike.bike_status}.`
      );
    } catch (error) {
      setStatusError(getErrorMessage(error, "Unable to update bike status."));
    } finally {
      setUpdatingBikeId(null);
    }
  }

  return (
    <main className="page admin-bikes-page" aria-busy={loading || submitting}>
      <header className="admin-bikes-header">
        <p className="admin-bikes-eyebrow">ADMINISTRATION</p>
        <h1>Manage Bikes</h1>
        <p>Add bikes to the fleet and manage their operating status.</p>
      </header>

      <section className="admin-bikes-panel" aria-labelledby="create-bike-title">
        <h2 id="create-bike-title">Add a bike</h2>
        <form className="admin-bike-form" onSubmit={handleSubmit}>
          <div className="admin-bike-form-grid">
            <div>
              <label htmlFor="bike-number">Bike number</label>
              <input
                id="bike-number"
                name="bike_number"
                type="text"
                value={form.bike_number}
                onChange={updateForm}
                maxLength={30}
                required
              />
            </div>
            <div>
              <label htmlFor="bike-type">Bike type</label>
              <input
                id="bike-type"
                name="bike_type"
                type="text"
                value={form.bike_type}
                onChange={updateForm}
                maxLength={50}
                required
              />
            </div>
            <div>
              <label htmlFor="bike-model">Model</label>
              <input
                id="bike-model"
                name="model"
                type="text"
                value={form.model}
                onChange={updateForm}
                maxLength={100}
                required
              />
            </div>
            <div>
              <label htmlFor="bike-station">Station ID (optional)</label>
              <input
                id="bike-station"
                name="station_id"
                type="number"
                min="1"
                step="1"
                value={form.station_id}
                onChange={updateForm}
              />
            </div>
            <div>
              <label htmlFor="bike-battery">Battery level (optional)</label>
              <input
                id="bike-battery"
                name="battery_level"
                type="number"
                min="0"
                max="100"
                step="1"
                value={form.battery_level}
                onChange={updateForm}
              />
            </div>
            <div>
              <label htmlFor="bike-price">Price per minute (optional)</label>
              <input
                id="bike-price"
                name="price_per_minute"
                type="number"
                min="0"
                step="any"
                value={form.price_per_minute}
                onChange={updateForm}
              />
            </div>
          </div>

          <p className="admin-bike-form-help">
            If omitted, the backend uses its defaults for station, battery, and price.
          </p>
          {submitError && <p className="admin-bike-error" role="alert">{submitError}</p>}
          {createSuccess && <p className="admin-bike-success" role="status">{createSuccess}</p>}

          <button type="submit" disabled={submitting}>
            {submitting ? "Adding bike..." : "Add bike"}
          </button>
        </form>
      </section>

      <section className="admin-bikes-panel admin-bike-list-panel" aria-labelledby="bike-list-title">
        <div className="admin-bike-list-heading">
          <div>
            <h2 id="bike-list-title">Fleet bikes</h2>
            {!loading && !listError && (
              <p>{bikes.length} {bikes.length === 1 ? "bike" : "bikes"}</p>
            )}
          </div>
          {listError && (
            <button type="button" onClick={() => setReloadCount((count) => count + 1)}>
              Retry
            </button>
          )}
        </div>

        {statusError && <p className="admin-bike-error" role="alert">{statusError}</p>}
        {statusSuccess && <p className="admin-bike-success" role="status">{statusSuccess}</p>}

        {loading ? (
          <p className="admin-bike-message" role="status">Loading bikes...</p>
        ) : listError ? (
          <p className="admin-bike-message admin-bike-error" role="alert">{listError}</p>
        ) : bikes.length === 0 ? (
          <p className="admin-bike-message">No bikes have been added to the fleet yet.</p>
        ) : (
          <div className="admin-bike-cards">
            {bikes.map((bike) => {
              const isUpdating = updatingBikeId === bike.bike_id;
              const isRented = bike.bike_status === "rented";

              return (
                <article className="admin-bike-card" key={bike.bike_id}>
                  <div className="admin-bike-card-heading">
                    <div>
                      <p>Bike {bike.bike_id}</p>
                      <h3>{displayValue(bike.bike_number)}</h3>
                      <span className="admin-bike-model">
                        {[bike.bike_type, bike.model].filter(Boolean).join(" | ") || "Model not set"}
                      </span>
                    </div>
                    <span className={`admin-bike-status ${statusClass(bike.bike_status)}`}>
                      {displayValue(bike.bike_status)}
                    </span>
                  </div>

                  <dl className="admin-bike-details">
                    <div>
                      <dt>Station ID</dt>
                      <dd>{displayValue(bike.station_id)}</dd>
                    </div>
                    <div>
                      <dt>Battery</dt>
                      <dd>{bike.battery_level == null ? "Not available" : `${bike.battery_level}%`}</dd>
                    </div>
                    <div>
                      <dt>Price</dt>
                      <dd>{formatPrice(bike.price_per_minute)}</dd>
                    </div>
                    <div>
                      <dt>Lock</dt>
                      <dd>{displayValue(bike.lock_state)}</dd>
                    </div>
                  </dl>

                  <div className="admin-bike-actions">
                    <span>Status</span>
                    <div>
                      <button
                        type="button"
                        onClick={() => updateStatus(bike, "available")}
                        disabled={isUpdating || updatingBikeId != null || isRented || bike.bike_status === "available"}
                      >
                        {isUpdating ? "Updating..." : "Set available"}
                      </button>
                      <button
                        className="admin-bike-secondary-action"
                        type="button"
                        onClick={() => updateStatus(bike, "maintenance")}
                        disabled={isUpdating || updatingBikeId != null || isRented || bike.bike_status === "maintenance"}
                      >
                        Set maintenance
                      </button>
                    </div>
                  </div>
                  {isRented && (
                    <p className="admin-bike-form-help">A rented bike cannot be changed until it is returned.</p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
