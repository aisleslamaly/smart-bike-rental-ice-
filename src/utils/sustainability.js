// Distance, CO2 and calorie calculations for a finished ride.
const CO2_G_PER_KM = 120;      // grams of CO2 a car would emit per km
const KCAL_PER_KM = 30;        // average calories burned cycling 1 km
const AVG_SPEED_KMH = 12;      // used only when there is no position data

function toRad(deg) { return (deg * Math.PI) / 180; }

// Straight-line distance between two points on Earth, in km (haversine formula).
function haversineKm(a, b) {
  if (!a || !b || a.lat == null || a.lng == null || b.lat == null || b.lng == null) return 0;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2
          + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// start -> last GPS point during the ride (if any) -> end station.
// If that gives 0 (round trip with no GPS data), estimate from ride duration.
function rideDistanceKm(start, lastGps, end, durationMinutes) {
  let km = lastGps ? haversineKm(start, lastGps) + haversineKm(lastGps, end) : haversineKm(start, end);
  if (km === 0) km = (AVG_SPEED_KMH * durationMinutes) / 60;
  return Number(km.toFixed(3));
}

function sustainability(distanceKm) {
  return {
    co2_saved_g: Number((distanceKm * CO2_G_PER_KM).toFixed(2)),
    calories_burned: Number((distanceKm * KCAL_PER_KM).toFixed(2)),
  };
}

module.exports = { haversineKm, rideDistanceKm, sustainability, CO2_G_PER_KM, KCAL_PER_KM };
