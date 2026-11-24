// One control style for toggles and buttons on the dark pages: same height,
// border, type and focus ring everywhere. `on` is the pressed / active state.
// One slider style: 44 px touch target on phones, layered over TrackMarks.
// Colour and focus ring come from index.css (input[type="range"]).
export const slider = 'relative z-[1] h-11 w-full cursor-pointer md:h-6'

export const control = (on = false) =>
  `inline-flex min-h-[44px] cursor-pointer items-center border px-3.5 font-mono text-xs transition-colors hover:border-hud focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hud disabled:cursor-not-allowed disabled:opacity-50 md:min-h-[36px] ${
    on ? 'border-hud bg-hud/10 text-hud' : 'border-white/20 text-ti-100'
  }`
