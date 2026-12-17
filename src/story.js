// The single storyline that runs through the page.
// Each chapter is bound to a DOM section (by id). Scroll position inside that
// section drives the camera shot defined in scene/shots.js under the same key.

export const CHAPTERS = [
  { id: 'top', shot: 'orbit', title: 'Signal', line: 'May 2026. My models give this world twenty-four hours. I am looking for builders.' },
  { id: 'about', shot: 'descent', title: 'The initiation', line: 'Two hundred of you answered. Twenty mentors. One campus in Jaipur.' },
  { id: 'countdown', shot: 'pole', title: 'Countdown', line: 'The clock is not a metaphor. Every second you spend here is a second spent building.' },
  { id: 'themes', shot: 'monoliths', title: 'Themes', line: 'Six fronts are failing at once. Choose the one you can save.' },
  { id: 'merch', shot: 'skyline', title: 'Merch', line: 'Every expedition needs a uniform.' },
  { id: 'timeline', shot: 'tunnel', title: 'Timeline', line: 'This is how the final day unfolds, hour by hour.' },
  { id: 'prizes', shot: 'core', title: 'Prizes', line: 'Ship something that survives the night, and the reward is real.' },
  { id: 'sponsors', shot: 'coreOrbit', title: 'Sponsors', line: 'Some believed in you before the first commit.' },
  { id: 'people', shot: 'constellation', title: 'People', line: 'These are the people holding the line.' },
  { id: 'faq', shot: 'horizon', title: 'FAQ', line: 'Ask now. Once the clock starts, there is no time for questions.' },
  { id: 'contact', shot: 'dawn', title: 'Contact', line: 'Signal restored. The world rebooted. We will meet at the next ending.' },
];

export const NAV_LINKS = [
  { href: '#about', label: 'About' },
  { href: '#themes', label: 'Themes' },
  { href: '#timeline', label: 'Timeline' },
  { href: '#prizes', label: 'Prizes' },
  { href: '#sponsors', label: 'Sponsors' },
  { href: '#people', label: 'Team' },
  { href: '#faq', label: 'FAQ' },
];
