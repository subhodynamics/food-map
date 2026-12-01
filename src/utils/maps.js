/**
 * Build a Google Maps Directions URL using the spot's name and area so Google
 * resolves its verified place listing/entrance, falling back to coordinates.
 */
export function getGoogleMapsDirectionsUrl(outletOrLat, maybeLng) {
  if (outletOrLat && typeof outletOrLat === "object") {
    const { name, neighborhood, city, lat, lng } = outletOrLat;
    const placeParts = [name, neighborhood, city]
      .map(part => (typeof part === "string" ? part.trim() : ""))
      .filter(Boolean);

    const destination = placeParts.length
      ? placeParts.join(", ")
      : `${lat},${lng}`;

    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
  }

  return `https://www.google.com/maps/dir/?api=1&destination=${outletOrLat},${maybeLng}`;
}
