// Labels for a first run: the store fills the keys of the first deck with
// random ones (seedDefaultLabels)
export const STARTER_LABELS = [
  { text: 'Living Room', icon: 'mdi:sofa' },
  { text: 'Kitchen', icon: 'mdi:stove' },
  { text: 'Bedroom', icon: 'mdi:bed-empty' },
  { text: 'Office', icon: 'mdi:desk' },
  { text: 'Bathroom', icon: 'mdi:shower' },
  { text: 'Garage', icon: 'mdi:garage' },
  { text: 'Lights', icon: 'mdi:lightbulb' },
  { text: 'Thermostat', icon: 'mdi:thermostat' },
  { text: 'AC', icon: 'mdi:air-conditioner' },
  { text: 'Heater', icon: 'mdi:radiator' },
  { text: 'Fan', icon: 'mdi:fan' },
  { text: 'TV', icon: 'mdi:television' },
  { text: 'Music', icon: 'mdi:music' },
  { text: 'Speakers', icon: 'mdi:speaker' },
  { text: 'Vacuum', icon: 'mdi:robot-vacuum' },
  { text: 'Blinds', icon: 'mdi:blinds' },
  { text: 'Curtains', icon: 'mdi:curtains' },
  { text: 'Lock', icon: 'mdi:lock' },
  { text: 'Unlock', icon: 'mdi:lock-open' },
  { text: 'Camera', icon: 'mdi:cctv' },
  { text: 'Alarm', icon: 'mdi:alarm-bell' },
  { text: 'Motion', icon: 'mdi:motion-sensor' },
  { text: 'Night Mode', icon: 'mdi:weather-night' },
  { text: 'Away Mode', icon: 'mdi:car' },
  { text: 'All Off', icon: 'mdi:power' }
]

/** A copy of a random starter label: { text, icon }. */
export const getRandomStarterLabel = () => ({
  ...STARTER_LABELS[Math.floor(Math.random() * STARTER_LABELS.length)]
})
