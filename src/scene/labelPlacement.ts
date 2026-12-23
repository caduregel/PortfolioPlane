export type Box = { x: number; y: number; width: number; height: number };
type Direction = { x: number; y: number };

function overlaps(a: Box, b: Box, gap: number) {
  return a.x < b.x + b.width + gap && a.x + a.width + gap > b.x &&
    a.y < b.y + b.height + gap && a.y + a.height + gap > b.y;
}

// Test the whole label rectangle against an infinite line through the origin.
function clearsLine(box: Box, origin: Direction, direction: Direction, gap: number) {
  const cx = box.x + box.width / 2 - origin.x;
  const cy = box.y + box.height / 2 - origin.y;
  const distance = Math.abs(cx * direction.y - cy * direction.x);
  const reach = Math.abs(direction.y) * box.width / 2 + Math.abs(direction.x) * box.height / 2;
  return distance > reach + gap * Math.hypot(direction.x, direction.y);
}

export function placeTimelineLabel(
  marker: Direction, size: { width: number; height: number },
  width: number, height: number, direction: Direction, occupied: Box[],
): Box | null {
  const origin = { x: width / 2, y: height / 2 };
  const lines = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: direction.x, y: -direction.y }];
  const valid = (box: Box) =>
    box.x >= 8 && box.y >= 8 && box.x + box.width <= width - 8 && box.y + box.height <= height - 8 &&
    lines.every((line) => clearsLine(box, origin, line, 7)) &&
    occupied.every((other) => !overlaps(box, other, 6));

  // Search outward from the marker, preferring nearby positions.
  const angles = [-Math.PI / 4, Math.PI / 4, -3 * Math.PI / 4, 3 * Math.PI / 4,
    0, -Math.PI / 2, Math.PI / 2, Math.PI];
  for (let radius = 20; radius <= Math.hypot(width, height); radius += 12) {
    for (const angle of angles) {
      const box = {
        x: marker.x + Math.cos(angle) * radius - size.width / 2,
        y: marker.y + Math.sin(angle) * radius - size.height / 2,
        ...size,
      };
      if (valid(box)) return box;
    }
  }
  return null;
}
