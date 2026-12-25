/* Where the real stars stood over Hebron some four thousand years ago. */
export type V3 = [number, number, number];
export const LAT = 31.53, YEAR = -1999, D = Math.PI / 180;
/** Own motion of the bright stars that move most, in arcseconds a year: east (as seen on the sky), north. */
export const MOVE: Record<number, [number, number]> = { 69673: [-1.093, -2.0], 32349: [-0.546, -1.223], 71683: [-3.679, 0.474], 71681: [-3.614, 0.803], 37279: [-0.715, -1.037], 8102: [-1.721, 0.854], 16537: [-0.975, 0.02], 104214: [4.156, 3.259], 104217: [4.109, 3.144], 108870: [3.961, -2.539], 19849: [-2.24, -3.42], 2021: [2.22, 0.324], 37826: [-0.627, -0.046], 97649: [0.536, 0.386], 113368: [0.329, -0.165], 91262: [0.201, 0.286], 24608: [0.075, -0.427], 57632: [-0.499, -0.114], 5336: [3.422, -1.599], 99240: [1.211, -1.131], 3821: [1.087, -0.56], 15510: [3.038, 0.727], 1599: [1.707, 1.165], 96100: [0.598, -1.738], 27072: [-0.292, -0.369], 22449: [0.463, 0.012], 14632: [1.263, -0.092], 7513: [-0.173, -0.381], 57757: [0.741, -0.271], 61317: [-0.705, 0.292], 64394: [-0.802, 0.883], 78072: [0.311, -1.283], 77257: [-0.224, -0.069], 12777: [0.334, -0.09], 86974: [-0.292, -0.75], 116771: [0.377, -0.437], 746: [0.523, -0.18], 21421: [0.063, -0.189] };
const mul = (a: number[], b: number[]) => { const o = new Array(9).fill(0); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) o[i * 3 + j] += a[i * 3 + k] * b[k * 3 + j]; return o; };
const rz = (t: number) => [Math.cos(t), Math.sin(t), 0, -Math.sin(t), Math.cos(t), 0, 0, 0, 1], ry = (t: number) => [Math.cos(t), 0, -Math.sin(t), 0, 1, 0, Math.sin(t), 0, Math.cos(t)];
/** Turning of the earth's axis from the year 2000 to another year (IAU 1976 angles). */
export const precess = (year: number) => { const t = (year - 2000) / 100, s = D / 3600, a = (2306.2181 * t + 0.30188 * t * t + 0.017998 * t ** 3) * s, z = (2306.2181 * t + 1.09468 * t * t + 0.018203 * t ** 3) * s, h = (2004.3109 * t - 0.42665 * t * t - 0.041833 * t ** 3) * s; return mul(rz(-z), mul(ry(h), rz(-a))); };
export const turn = (m: number[], v: V3): V3 => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
export const unit = (ra: number, de: number): V3 => [Math.cos(de * D) * Math.cos(ra * D), Math.cos(de * D) * Math.sin(ra * D), Math.sin(de * D)];
/** A star of the catalogue, moved back to the year. Equator and equinox of that year. */
export const past = (id: number, ra: number, de: number, year = YEAR, m = precess(year)): V3 => { const p = MOVE[id], n = year - 2000; if (p) { de += (p[1] * n) / 3600; ra += (p[0] * n) / 3600 / Math.cos(de * D); } return turn(m, unit(ra, de)); };
/** Equator to horizon: x east, y north, z up. `lst` in degrees. */
export const horizon = (lst: number, lat = LAT) => { const s = Math.sin(lat * D), c = Math.cos(lat * D), S = Math.sin(lst * D), C = Math.cos(lst * D); return [-S, C, 0, -s * C, -s * S, c, c * C, c * S, s]; };
export const altaz = (v: V3) => ({ alt: Math.asin(v[2]) / D, az: ((Math.atan2(v[0], v[1]) / D) + 360) % 360 });
