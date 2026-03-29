export const applyJetColormap = (value: number): [number, number, number] => {
  const r = Math.max(0, Math.min(255, Math.round(255 * (1.5 - 4 * Math.abs(value - 0.75)))));
  const g = Math.max(0, Math.min(255, Math.round(255 * (1.5 - 4 * Math.abs(value - 0.5)))));
  const b = Math.max(0, Math.min(255, Math.round(255 * (1.5 - 4 * Math.abs(value - 0.25)))));

  return [r, g, b];
};

export const normalizeHeatmap = (data: number[][]): number[][] => {
  let min = Infinity;
  let max = -Infinity;

  for (const row of data) {
    for (const val of row) {
      if (val < min) min = val;
      if (val > max) max = val;
    }
  }

  const range = max - min || 1;

  return data.map(row => row.map(val => (val - min) / range));
};
