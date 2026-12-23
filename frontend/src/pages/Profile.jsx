import { useEffect, useState } from "react";
import api from "../api/client";

function getErrorMessage(error, fallback) {
  return error.response?.data?.error || error.message || fallback;
}

function formatNumber(value, maximumFractionDigits = 1) {
  if (value == null || !Number.isFinite(Number(value))) return "N/A";

  return Number(value).toLocaleString(undefined, { maximumFractionDigits });
}

function Stat({ label, value, unit, maximumFractionDigits }) {
  const formattedValue = formatNumber(value, maximumFractionDigits);

  return (
    <article className="profile-stat">
      <p>{label}</p>
      <strong>
        {formattedValue}
        {unit && formattedValue !== "N/A" ? ` ${unit}` : ""}
      </strong>
    </article>
  );
}

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState({ name: "", phone_number: "" });
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [statsError, setStatsError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfile() {
      setLoading(true);
      setProfileError("");
      setStatsError("");

      const [profileResult, statsResult] = await Promise.allSettled([
        api.get("/users/me", { signal: controller.signal }),
        api.get("/users/me/stats", { signal: controller.signal }),
      ]);

      if (controller.signal.aborted) return;

      if (
        profileResult.status === "fulfilled" &&
        profileResult.value.data &&
        typeof profileResult.value.data === "object" &&
        !Array.isArray(profileResult.value.data)
      ) {
        const profileData = profileResult.value.data;
        setProfile(profileData);
        setForm({
          name: profileData.name ?? "",
          phone_number: profileData.phone_number ?? "",
        });
      } else {
        setProfileError(
          profileResult.status === "rejected"
            ? getErrorMessage(profileResult.reason, "Unable to load your profile.")
            : "The server returned an unexpected profile response."
        );
      }

      if (
        statsResult.status === "fulfilled" &&
        statsResult.value.data &&
        typeof statsResult.value.data === "object" &&
        !Array.isArray(statsResult.value.data)
      ) {
        setStats(statsResult.value.data);
      } else {
        setStatsError(
          statsResult.status === "rejected"
            ? getErrorMessage(statsResult.reason, "Unable to load your rental statistics.")
            : "The server returned an unexpected statistics response."
        );
      }

      setLoading(false);
    }

    loadProfile();
    return () => controller.abort();
  }, [reloadCount]);

  function updateForm(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setSaveError("");
    setSuccess("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaveError("");
    setSuccess("");

    const name = form.name.trim();
    if (!name) {
      setSaveError("Name is required.");
      return;
    }

    setSaving(true);
    try {
      const response = await api.patch("/users/me", {
        name,
        phone_number: form.phone_number.trim(),
      });

      setProfile(response.data);
      setForm({
        name: response.data.name ?? "",
        phone_number: response.data.phone_number ?? "",
      });
      setSuccess("Profile updated successfully.");
    } catch (error) {
      setSaveError(getErrorMessage(error, "Unable to save your profile."));
    } finally {
      setSaving(false);
    }
  }

  function retryLoading() {
    setReloadCount((count) => count + 1);
    setSuccess("");
    setSaveError("");
  }

  return (
    <main className="page profile-page" aria-busy={loading}>
      <header className="profile-header">
        <p className="profile-eyebrow">ACCOUNT</p>
        <h1>My Profile</h1>
        <p>Manage your personal details and review your completed rides.</p>
      </header>

      <div className="profile-layout">
        <section className="profile-panel" aria-labelledby="profile-details-title">
          <h2 id="profile-details-title">Personal details</h2>

          {loading && !profile ? (
            <p className="profile-message" role="status">Loading your profile...</p>
          ) : profileError ? (
            <div className="profile-message profile-error" role="alert">
              <p>{profileError}</p>
              <button type="button" onClick={retryLoading}>Try again</button>
            </div>
          ) : profile ? (
            <>
              <dl className="profile-readonly">
                <div>
                  <dt>Account ID</dt>
                  <dd>{profile.user_id}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{profile.email || "Not provided"}</dd>
                </div>
                <div>
                  <dt>Role</dt>
                  <dd>{profile.role || "Not assigned"}</dd>
                </div>
              </dl>

              <form className="profile-form" onSubmit={handleSubmit}>
                <label htmlFor="profile-name">Name</label>
                <input
                  id="profile-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  maxLength={100}
                  value={form.name}
                  onChange={updateForm}
                  required
                />

                <label htmlFor="profile-phone">Phone number</label>
                <input
                  id="profile-phone"
                  name="phone_number"
                  type="tel"
                  autoComplete="tel"
                  maxLength={20}
                  value={form.phone_number}
                  onChange={updateForm}
                />

                {saveError && <p className="profile-error" role="alert">{saveError}</p>}
                {success && <p className="profile-success" role="status">{success}</p>}

                <button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </form>
            </>
          ) : null}
        </section>

        <section className="profile-panel" aria-labelledby="profile-stats-title">
          <h2 id="profile-stats-title">Rental statistics</h2>

          {loading && !stats ? (
            <p className="profile-message" role="status">Loading your statistics...</p>
          ) : statsError ? (
            <div className="profile-message profile-error" role="alert">
              <p>{statsError}</p>
              <button type="button" onClick={retryLoading}>Try again</button>
            </div>
          ) : stats ? (
            <div className="profile-stats">
              <Stat label="Completed rides" value={stats.rides} maximumFractionDigits={0} />
              <Stat label="Distance" value={stats.total_km} unit="km" />
              <Stat label="CO2 saved" value={stats.total_co2_saved_g} unit="g" />
              <Stat label="Calories" value={stats.total_calories} unit="kcal" />
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
