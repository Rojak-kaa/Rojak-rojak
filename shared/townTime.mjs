const malaysiaHour = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kuala_Lumpur', hour: '2-digit', hourCycle: 'h23'
})

export function townTime(now = new Date()) {
  const hour = Number(malaysiaHour.format(now))
  if (hour < 7 || hour >= 19) return 'night'
  return hour === 18 ? 'dusk' : 'day'
}
