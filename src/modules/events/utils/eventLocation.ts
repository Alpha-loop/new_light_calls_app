// Location check-in helpers.

// Fallback for how close (metres) a member must be to the venue to
// check in by location, used when the event's venue doesn't set its
// own radius (event.location.checkinRadiusMeters).
export const CHECKIN_RADIUS_METERS = 100;

const toNumber = (v: unknown): number | null => {
  const n =
    typeof v === "string" ? parseFloat(v) : (v as number);

  return typeof n === "number" && Number.isFinite(n) ? n : null;
};

const validPair = (lat: number | null, lng: number | null) =>
  lat !== null &&
  lng !== null &&
  Math.abs(lat) <= 90 &&
  Math.abs(lng) <= 180 &&
  // 0,0 is what an unset location usually looks like.
  !(lat === 0 && lng === 0)
    ? { latitude: lat, longitude: lng }
    : null;

// The events API's coordinate field names aren't documented, so this
// looks in the usual places: flat fields, a nested location / venue /
// address object, or a coordinates pair.
export function getEventCoordinates(
  event: any
): { latitude: number; longitude: number } | null {
  if (!event) return null;

  const sources = [
    event,
    event.location,
    event.venue,
    event.address,
    event.geo,
    event.geoLocation,
    event.coordinates,
  ];

  for (const src of sources) {
    if (!src || typeof src !== "object") continue;

    if (Array.isArray(src) && src.length >= 2) {
      const found = validPair(toNumber(src[0]), toNumber(src[1]));
      if (found) return found;
      continue;
    }

    const lats = ["latitude", "lat", "venueLatitude", "locationLatitude"];
    const lngs = ["longitude", "lng", "long", "lon", "venueLongitude", "locationLongitude"];

    for (const la of lats) {
      for (const lo of lngs) {
        const found = validPair(toNumber(src[la]), toNumber(src[lo]));
        if (found) return found;
      }
    }
  }

  return null;
}

// The venue's own check-in radius, else the default above.
export function getEventCheckinRadius(event: any): number {
  const r = toNumber(
    event?.location?.checkinRadiusMeters ??
      event?.checkinRadiusMeters
  );

  return r !== null && r > 0 ? r : CHECKIN_RADIUS_METERS;
}

// Straight-line distance in metres (haversine).
export function distanceMeters(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number }
): number {
  const R = 6371000;
  const rad = (d: number) => (d * Math.PI) / 180;

  const dLat = rad(b.latitude - a.latitude);
  const dLng = rad(b.longitude - a.longitude);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) *
      Math.cos(rad(b.latitude)) *
      Math.sin(dLng / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(h));
}

export const formatDistance = (m: number) =>
  m < 1000
    ? `${Math.round(m / 10) * 10} m`
    : `${(m / 1000).toFixed(1)} km`;

// If the event has sessions (checkInAttendances), a check-in goes to
// the session happening today, or the only one there is. Otherwise
// it goes to the event itself.
export function pickCheckinSessionId(event: any): string | null {
  const list = (
    Array.isArray(event?.checkInAttendances)
      ? event.checkInAttendances
      : []
  ).filter((s: any) => s?.id);

  if (list.length === 0) return null;

  if (list.length === 1) return String(list[0].id);

  const now = new Date();

  const sameDay = (d: any) => {
    if (!d) return false;
    const x = new Date(d);
    return (
      !isNaN(x.getTime()) &&
      x.getFullYear() === now.getFullYear() &&
      x.getMonth() === now.getMonth() &&
      x.getDate() === now.getDate()
    );
  };

  const today = list.find((s: any) => sameDay(s.date));

  return today ? String(today.id) : null;
}