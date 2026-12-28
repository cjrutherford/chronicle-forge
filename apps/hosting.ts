// Static hosts serve the campaign but cannot run the River referee.
export function hasRiverHost() {
  return (
    typeof location !== "undefined" &&
    location.protocol?.startsWith("http") &&
    !document.querySelector('meta[name="chronicle-static"]')
  );
}
