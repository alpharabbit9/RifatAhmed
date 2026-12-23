/**
 * Which points of an evenly spread sphere are land, one bit each, taken from
 * Natural Earth's public-domain 1:110m map (Antarctica left out).
 *
 * Point `i` sits at latitude `asin(1 - 2 * (i + 0.5) / GLOBE_POINTS)` and
 * longitude `i * 137.50776405003785` degrees.
 */
export const GLOBE_POINTS = 4800;

const LAND =
  "AACEhJAEEhICBkLAgZk4ArNm4tNea7t/f+3t/7+dv7/yVt7eytv5OysnZ+Sk3J2UnTNyemZOyM+ZOT0/p+Tm3Jycm3Nzcm5OzcmpOT03p+bk3Jyak1MzMk5Oz8mpGTUnI2ZUjIyY0xNzKkZOzKkZMTEnJ+RUjJyYERNyekZMzegJETUjJmTUhJiS0VMyak5MyagpMSWlpuSUlJiSU1JyakpJySkoMSWnpOQUlJKCUlIySkpJwSkpFSSlpMCUlJICUlMoSEhJhSkpFASkpsKQkJoCQlJoCEhNASEoBASEprAQlBICQlFICEhBASEoJASEhLAQkAIKQlFJCEgJBaGgJBSEgIIQUBIKQkBJKAhBBQGgJBUVgIIAUAAKAkBBKCpABQGgABQVgIJAVIAKAkABKCpABYWoABQVgQJCVISKikEBKShCBcSggBQUgQJCUAAOilEBKSgCBcSggBQUgAJiUAAKCkEBKSgABYSgCBQUgSJSUAAKCEBRKCgARYSgCBQUgaJQUASKCEBRKCACRQWgCBQRgaJQRASKiEARKCICRQGoCBQBoSJQRASKgFARKAICRcCICBQBoSJQBASKgBARKAICRcAICBQBISJQBAQKgBEQKAACBIAACBAAAQBAAAQIAAEAIAAAAIBAAAAAAgBAAAAAAIEAAAAEAIAAAAAAAgAAAAAEAAEAAAAEAAAAAAAAAgAAAAgAAAAAAAAEAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

export function landPoints(): { lat: number; lon: number }[] {
  const bytes = atob(LAND);
  const points: { lat: number; lon: number }[] = [];
  for (let i = 0; i < GLOBE_POINTS; i += 1) {
    if (!((bytes.charCodeAt(i >> 3) >> (i & 7)) & 1)) continue;
    points.push({
      lat: (Math.asin(1 - (2 * (i + 0.5)) / GLOBE_POINTS) * 180) / Math.PI,
      lon: (i * 137.50776405003785) % 360,
    });
  }
  return points;
}
