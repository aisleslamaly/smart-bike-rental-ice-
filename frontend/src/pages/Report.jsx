import { useEffect, useRef, useState } from "react";
import api from "../api/client";

function getErrorMessage(error, fallback) {
  return error.response?.data?.error || error.message || fallback;
}

function bikeLabel(bike) {
  const name = bike.bike_number ? `Bike ${bike.bike_number}` : `Bike #${bike.bike_id}`;
  const details = [bike.bike_type, bike.model, bike.bike_status].filter(Boolean);

  return details.length ? `${name} | ${details.join(" | ")}` : name;
}

export default function Report() {
  const [bikes, setBikes] = useState([]);
  const [selectedBikeId, setSelectedBikeId] = useState("");
  const [description, setDescription] = useState("");
  const [loadingBikes, setLoadingBikes] = useState(true);
  const [bikesError, setBikesError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [success, setSuccess] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const submittingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBikes() {
      setLoadingBikes(true);
      setBikesError("");

      try {
        const response = await api.get("/bikes", {
          signal: controller.signal,
        });

        if (!Array.isArray(response.data)) {
          throw new Error("The server returned an unexpected bike list response.");
        }

        setBikes(response.data);
      } catch (error) {
        if (controller.signal.aborted) return;
        setBikesError(getErrorMessage(error, "Unable to load bikes."));
      } finally {
        if (!controller.signal.aborted) setLoadingBikes(false);
      }
    }

    loadBikes();
    return () => controller.abort();
  }, [retryCount]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");
    setSuccess("");

    if (submittingRef.current) return;

    if (!selectedBikeId || !bikes.some((bike) => String(bike.bike_id) === selectedBikeId)) {
      setSubmitError("Please select a bike.");
      return;
    }

    const trimmedDescription = description.trim();
    if (trimmedDescription.length < 3) {
      setSubmitError("Describe the damage using at least 3 characters.");
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      const response = await api.post("/reports", {
        bike_id: Number(selectedBikeId),
        description: trimmedDescription,
      });

      const reportId = response.data?.report_id;
      setSuccess(
        reportId
          ? `Damage report #${reportId} submitted successfully.`
          : "Damage report submitted successfully."
      );
      setDescription("");
    } catch (error) {
      setSubmitError(getErrorMessage(error, "Unable to submit your damage report."));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  function retryLoadingBikes() {
    setRetryCount((count) => count + 1);
    setSubmitError("");
    setSuccess("");
  }

  return (
    <main className="page report-page" aria-busy={loadingBikes || submitting}>
      <header className="report-header">
        <p className="report-eyebrow">BIKE CARE</p>
        <h1>Report Damage</h1>
        <p>Tell us which bike needs attention and what happened.</p>
      </header>

      <section className="report-panel" aria-labelledby="report-form-title">
        <h2 id="report-form-title">Damage details</h2>

        {loadingBikes ? (
          <p className="report-message" role="status">Loading bikes...</p>
        ) : bikesError ? (
          <div className="report-message report-error" role="alert">
            <p>{bikesError}</p>
            <button type="button" onClick={retryLoadingBikes}>Try again</button>
          </div>
        ) : bikes.length === 0 ? (
          <div className="report-message report-empty">
            <p>No bikes are available to report right now.</p>
          </div>
        ) : (
          <form className="report-form" onSubmit={handleSubmit}>
            <label htmlFor="report-bike">Bike</label>
            <select
              id="report-bike"
              name="bike_id"
              value={selectedBikeId}
              onChange={(event) => {
                setSelectedBikeId(event.target.value);
                setSubmitError("");
                setSuccess("");
              }}
              required
            >
              <option value="" disabled>Select a bike</option>
              {bikes.map((bike) => (
                <option key={bike.bike_id} value={bike.bike_id}>
                  {bikeLabel(bike)}
                </option>
              ))}
            </select>

            <label htmlFor="report-description">Describe the damage</label>
            <textarea
              id="report-description"
              name="description"
              rows={6}
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                setSubmitError("");
                setSuccess("");
              }}
              placeholder="Include the location and a clear description of the problem."
              required
            />
            <p className="report-help">Please enter at least 3 non-space characters.</p>

            {submitError && <p className="report-error" role="alert">{submitError}</p>}
            {success && <p className="report-success" role="status">{success}</p>}

            <button type="submit" disabled={submitting || loadingBikes || bikes.length === 0}>
              {submitting ? "Sending report..." : "Submit damage report"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
