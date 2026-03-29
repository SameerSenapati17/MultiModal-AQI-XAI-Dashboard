export const generateMockSensorData = (): number[][] => {
  const data: number[][] = [];

  for (let hour = 0; hour < 24; hour++) {
    const pm25 = 10 + Math.random() * 90 + Math.sin(hour / 24 * Math.PI * 2) * 20;
    const pm10 = pm25 * (1.5 + Math.random() * 0.5);
    const no2 = 20 + Math.random() * 60 + Math.cos(hour / 24 * Math.PI * 2) * 15;
    const co = 0.5 + Math.random() * 2;
    const so2 = 5 + Math.random() * 25;

    data.push([
      parseFloat(pm25.toFixed(2)),
      parseFloat(pm10.toFixed(2)),
      parseFloat(no2.toFixed(2)),
      parseFloat(co.toFixed(2)),
      parseFloat(so2.toFixed(2)),
    ]);
  }

  return data;
};

export const flattenSensorData = (data: number[][]): number[] => {
  return data.flat();
};
