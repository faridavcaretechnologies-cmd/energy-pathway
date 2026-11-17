// Utilities for 3D Axonometric / Isometric Chart Projection

// Lighten or darken a hex color by a percentage (-100 to 100)
export const adjustBrightness = (hex, percent) => {
  if (!hex || typeof hex !== "string") return hex || "#16A34A";
  const cleanHex = hex.replace("#", "");
  const normalizedHex = cleanHex.length === 3 ? cleanHex.split("").map((c) => c + c).join("") : cleanHex;
  const num = parseInt(normalizedHex, 16);
  if (isNaN(num)) return hex;

  const amt = Math.round(2.55 * percent);
  const R = Math.min(255, Math.max(0, (num >> 16) + amt));
  const G = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt));
  const B = Math.min(255, Math.max(0, (num & 0x0000ff) + amt));

  return (
    "#" +
    (0x1000000 + R * 0x10000 + G * 0x100 + B)
      .toString(16)
      .slice(1)
      .toUpperCase()
  );
};

// Generate 3D face colors (front, top illuminated, side shaded)
export const get3DFaceColors = (baseColor) => {
  return {
    front: baseColor,
    top: adjustBrightness(baseColor, 34), // Lighter top face
    side: adjustBrightness(baseColor, -28), // Darker right side face
    border: adjustBrightness(baseColor, 15),
    glow: adjustBrightness(baseColor, 45)
  };
};

// Compute 3D offset (dx, dy) given depth in pixels and angle in degrees
export const get3DOffset = (depth = 22, angleDeg = 35) => {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    dx: Math.round(depth * Math.cos(rad)),
    dy: Math.round(depth * Math.sin(rad))
  };
};

// Generate SVG path for a 3D column (Front, Top, Right Side, and Floor Shadow)
export const get3DColumnPaths = (x, y, width, height, dx, dy) => {
  const front = `M ${x} ${y} L ${x + width} ${y} L ${x + width} ${y + height} L ${x} ${y + height} Z`;
  const top = `M ${x} ${y} L ${x + dx} ${y - dy} L ${x + width + dx} ${y - dy} L ${x + width} ${y} Z`;
  const side = `M ${x + width} ${y} L ${x + width + dx} ${y - dy} L ${x + width + dx} ${y + height - dy} L ${x + width} ${y + height} Z`;
  const shadow = `M ${x} ${y + height} L ${x + dx} ${y + height - dy} L ${x + width + dx} ${y + height - dy} L ${x + width} ${y + height} Z`;

  return { front, top, side, shadow };
};

// Nice number formatting
export const formatVal = (val, digits = 0) => {
  if (val === undefined || val === null || isNaN(val)) return "0";
  return Number(val).toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
};
