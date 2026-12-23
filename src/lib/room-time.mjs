export const TIME_SLOTS = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
];

export function endTimes(start) {
  const startHour = parseInt(start?.split(":")[0] || "8", 10);
  return TIME_SLOTS.filter(time => parseInt(time, 10) > startHour);
}

export function bookingCost(start, end, rate) {
  const hours = Math.max(0, parseInt(end || "0", 10) - parseInt(start || "0", 10));
  return hours * (rate || 0);
}
