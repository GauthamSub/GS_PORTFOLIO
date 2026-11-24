// ParkSense zone rules and outputs, shared by the garage view and the event
// recorder (kept out of the lazily loaded garage chunk).
// MAX7219 bitmaps from the prototype sketch.
const ICON = {
  clear: ['00000000', '00000000', '00000000', '11111111', '11111111', '00000000', '00000000', '00000000'],
  warn: ['00011000', '00111100', '01111110', '11111111', '11111111', '01111110', '00111100', '00011000'],
  stop: ['10000001', '01000010', '00100100', '00011000', '00011000', '00100100', '01000010', '10000001'],
}
export const ZONES = {
  clear: { label: 'CLEAR', test: 'd > 120', color: '#91A8B6', rgb: null, rgbName: 'off', icon: null, iconName: 'clearDisplay()', angle: 0, buzzer: 'off', say: 'Bay clear: keep driving' },
  blue: { label: 'CAUTION', test: '70 < d ≤ 120', color: '#60A5FA', rgb: '#3B82F6', rgbName: 'blue', icon: ICON.clear, iconName: 'iconClear (keep going)', angle: 0, buzzer: 'off', say: 'Keep going' },
  green: { label: 'WARNING', test: '20 ≤ d ≤ 70', color: '#4ADE80', rgb: '#22C55E', rgbName: 'green', icon: ICON.warn, iconName: 'iconWarn (diamond)', angle: 45, buzzer: 'beeping', say: 'Almost there: slow down' },
  red: { label: 'STOP', test: 'd < 20', color: '#F87171', rgb: '#EF4444', rgbName: 'red', icon: ICON.stop, iconName: 'iconStop (X)', angle: 90, buzzer: 'solid tone', say: 'Stop: barrier down' },
}
export const zoneOf = (d) => (d > 120 ? 'clear' : d > 70 ? 'blue' : d >= 20 ? 'green' : 'red')
