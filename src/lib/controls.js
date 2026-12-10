// One control style for toggles and buttons on the dark pages: same height,
// border, type and focus ring everywhere. `on` is the pressed / active state.
// One slider style: 44 px touch target on phones, layered over TrackMarks.
// Colour and focus ring come from index.css (input[type="range"]).
export const slider = 'relative z-[1] h-11 w-full cursor-pointer md:h-6'

export const control = (on = false) =>
  `glass-control glass-focus inline-flex min-h-11 cursor-pointer items-center px-3.5 font-mono text-xs disabled:cursor-not-allowed disabled:opacity-50 md:min-h-10${on ? ' glass-control-active' : ''}`
