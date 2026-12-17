// All event content, carried over from the previous DevSummit 2026 site.
// Edit facts here; components only render what is in this file.

export const REGISTER_URL =
  'https://vision.hack2skill.com/event/devsummit?utm_source=hack2skill&utm_medium=homepage&sectionid=69c7a84ee339f97e64d585e6';
export const MAP_URL = 'https://maps.app.goo.gl/VRfJ5w9cmkNZdLP19';
export const SPONSOR_FORM_URL = 'https://forms.gle/8De2H2LQSftnpvL5A';
export const MERCH_FORM_URL = 'https://forms.gle/sp2SEr4K6RTVZG4t9';

export const EVENT = {
  name: 'DevSummit',
  year: '2026',
  tagline: 'Hack before doomsday',
  date: '1–2 May 2026',
  startsAt: '2026-05-01T00:00:00',
  venue: 'Jagannath University (Sitapura Campus), Jaipur',
  registrationStatus: 'Registration closed',
  registrationDate: '15th April, 2026',
};

export const ABOUT = {
  paragraphs: [
    'Step into the last day before doomsday at DevSummit 2026, a high-stakes 24-hour hackathon designed for those ready to hack before the end. This isn’t just a coding marathon — it’s an immersive challenge to flip your perspective and build the future across AI, Web3, and beyond.',
    'Gather your crew, prepare your supplies, and get ready to battle the monsters of spaghetti code in a race against the clock. Reality as you know it is just a suggestion; the question is, will your code survive the night?',
  ],
  stats: [
    { value: '200+', label: 'Hackers', icon: 'users' },
    { value: '₹5,00,000', label: 'Prize pool', icon: 'gem' },
    { value: '24', label: 'Hours', icon: 'clock' },
    { value: '20+', label: 'Mentors', icon: 'flag' },
  ],
};

export const THEMES = [
  { title: 'Web3 & Blockchain', desc: 'Build decentralized networks immune to centralized control.', icon: 'web3' },
  { title: 'Bio Tech', desc: 'Push the boundaries of human endurance and biology.', icon: 'bio' },
  { title: 'Next Gen AI/ML', desc: 'Train models that blur the line between human and synthetic consciousness.', icon: 'ai' },
  { title: 'Open Innovation', desc: 'No rules. No limits. Build whatever your twisted mind conceives.', icon: 'open' },
  { title: 'IOT', desc: 'Build smart, connected solutions using IoT to solve real-world problems through automation and data.', icon: 'iot' },
  { title: 'Green Tech', desc: 'Create sustainable solutions using green technology to tackle environmental challenges and promote a cleaner future.', icon: 'green' },
];

export const MERCH = {
  intro: 'Equip yourself for the journey to the end of the world. Limited edition DevSummit 2026 gear to survive the void.',
  images: [
    { src: '/t-front.webp', alt: 'DevSummit 2026 T-shirt, front' },
    { src: '/t-back.webp', alt: 'DevSummit 2026 T-shirt, back' },
    { src: '/t-both.webp', alt: 'DevSummit 2026 T-shirt, front and back' },
  ],
};

export const TIMELINE = [
  {
    day: 'Pre-Event',
    date: 'March – April 2026',
    events: [
      { time: '', title: 'Registration Start', description: '28 March, 2026' },
      { time: '', title: 'Registration Close', description: '15 April, 2026' },
      { time: '', title: 'Screening Result', description: '25 April, 2026' },
    ],
  },
  {
    day: 'Day 1',
    date: '1st May 2026',
    events: [
      { time: '08:30 – 10:00', title: 'Registration Starts', description: 'Global registration begins on the official platform' },
      { time: '09:30 – 10:30', title: 'Refreshments' },
      { time: '10:00', title: 'Inauguration' },
      { time: '10:30', title: 'Welcome Address', description: 'By Program Chair' },
      { time: '10:30 – 11:00', title: 'Speech by Dignitaries' },
      { time: '11:00 – 11:30', title: 'Chief Guest Speech' },
      { time: '12:00', title: 'Hackathon Start', description: 'Let the coding begin!' },
      { time: '01:00 – 02:00', title: 'Mentoring Session 1' },
      { time: '02:00 – 03:00', title: 'Lunch Break' },
      { time: '03:00 – 04:00', title: 'Session 1' },
      { time: '04:00 – 05:00', title: 'Mentoring Session 2' },
      { time: '05:00 – 06:00', title: 'Session 2' },
      { time: '06:00 – 08:30', title: 'First Assessment Round' },
      { time: '08:30 – 10:00', title: 'Dinner' },
    ],
  },
  {
    day: 'Night Activities',
    date: '1st – 2nd May',
    events: [
      { time: '09:30 – 11:00', title: 'Cultural Activity' },
      { time: '11:00 – 11:30', title: 'Tea & Snacks' },
    ],
  },
  {
    day: 'Day 2',
    date: '2nd May 2026',
    events: [
      { time: '12:00 – 02:00', title: 'Midnight Games' },
      { time: '07:30 – 08:30', title: 'Breakfast' },
      { time: '09:00 – 11:30', title: 'Second Round of Assessment' },
      { time: '12:00 – 01:30', title: 'Power Judging & Final Pitch', description: 'Grand Finale' },
    ],
  },
];

export const PRIZES = {
  total: '₹11,00,000',
  totalLabel: 'Total prize pool worth',
  intro: 'Compete for exciting prizes, goodies, and industry-level connections. Every participant goes home with something special!',
  items: [
    { title: 'Cash rewards', desc: 'Amazing cash rewards for top performing teams', amount: '₹50,000', icon: 'trophy' },
    { title: 'Goodies & swags', desc: 'Exciting goodies and swag for top performers', icon: 'gift' },
    { title: 'Certificates', desc: 'Official certificates for all participants', icon: 'cert' },
  ],
};

export const SPONSORS = {
  intro: 'Entities funding our expedition into the unknown.',
  featured: [
    { tier: 'Banking partner', name: 'ICICI Bank', logo: '/sponsor/icici.webp' },
    { tier: 'Official platform partner', name: 'H2S Media', logo: '/sponsor/h2s.webp', note: 'Premium platform provider' },
    { tier: 'Powered by', name: 'Prabony', logo: '/sponsor/prabony.webp' },
  ],
  others: [
    { name: 'xyz', role: 'Domain Sponsor', logo: '/sponsor/xyz.webp' },
    { name: 'Engineers Academy', role: 'Technical Partner', logo: '/sponsor/ea.webp' },
    { name: 'NIMBUS', role: 'Technical Partner', logo: '/sponsor/nimbus.webp' },
    { name: 'Upflairs', role: 'Technical Partner', logo: '/sponsor/upflairs.webp' },
    { name: 'Pedestal', role: 'Technical Partner', logo: '/sponsor/pedestal.webp' },
    { name: 'GRRAS', role: 'Technical Partner', logo: '/sponsor/grras.webp' },
    { name: 'Snoozeit', role: 'Media Partner', logo: '/sponsor/snooze.webp' },
    { name: 'GDG', role: 'Community Partner', logo: '/sponsor/gdg.webp' },
  ],
};

export const PROGRAM_CHAIR = {
  name: 'Prof.(Dr.) Om Prakash Sharma',
  description: 'Pro President, Jagan Nath University, Jaipur\nDean, Faculty of Engineering and Technology',
  imageUrl: '/people/opsharma.webp',
};

export const CONVENERS = [
  { name: 'Dr. Renu Bagoria', description: 'Professor, TIC(CS)', imageUrl: '/people/renu.webp' },
  { name: 'Dr. Rahul Misra', description: 'Associate Professor', imageUrl: '/people/rahul.webp' },
  { name: 'Dr. Rishi Kumar Sharma', description: 'Associate Professor', imageUrl: '/people/rishi.webp' },
  { name: 'Mr. Raghu Nandan Singh Hada', description: 'Assistant Professor', imageUrl: '/people/raghu.webp' },
];

const comingSoon = (prefix) =>
  Array.from({ length: 6 }, (_, i) => ({ id: `${prefix}${i + 1}`, name: 'Coming Soon', role: 'Coming Soon', company: 'Coming Soon', imageUrl: '' }));

export const MENTORS = comingSoon('m');
export const JUDGES = comingSoon('j');

export const CREW = [
  { name: 'Yogesh Khandelwal', role: 'Lead', imageUrl: '/people/party/yogesh.webp' },
  { name: 'Dev Sharan', role: 'Co-Lead', imageUrl: '/people/party/devsharan.webp' },
  { name: 'Mayank Biswas', role: 'Technical Head', imageUrl: '/people/party/mayank.webp' },
  { name: 'Anup', role: 'Technical Head', imageUrl: '/people/party/anup.webp' },
  { name: 'Jaydeep', role: 'Treasurer', imageUrl: '/people/party/jaydeep.webp' },
  { name: 'Abhinay Yadav', role: 'Operation Head', imageUrl: '/people/party/abhinay.webp' },
  { name: 'Rehan Kumar Singh', role: 'Logistics Head', imageUrl: '/people/party/rehan.webp' },
  { name: 'Mihir', role: 'Social Media Head', imageUrl: '/people/party/mihir.webp' },
  { name: 'Ayush', role: 'Social Media Head', imageUrl: '/people/party/ayush.webp' },
  { name: 'Priyanshu Kumar', role: 'Marketing & Outreach', imageUrl: '/people/party/priyanshu.webp' },
  { name: 'Ashish', role: 'Marketing & Outreach', imageUrl: '/people/party/ashish.webp' },
  { name: 'Milan Singh', role: 'Marketing & Outreach', imageUrl: '/people/party/milan.webp' },
  { name: 'Deepika Kumari', role: 'Decoration Head', imageUrl: '/people/party/deepika.webp' },
];

export const FAQ = [
  { q: 'Who can participate?', a: 'Anyone brave enough. Students, professionals, and entities from parallel dimensions are all welcome. You must be at least 16 years old to enter the portal.' },
  { q: 'How many members in a team?', a: 'Your squad can have 2 to 4 members. Solo adventurers are allowed, but it’s dangerous to go alone.' },
  { q: 'What should I bring?', a: 'Your rig (laptop), chargers, personal hygiene items. We provide the rest.' },
  { q: 'Are we allowed to use AI?', a: 'Yes. Taming synthetic intelligence is highly encouraged. Just don’t let it tame you.' },
  { q: 'Can we build on past projects?', a: 'No. All code must be written during the 24-hour window. Existing libraries and frameworks are fine.' },
  { q: 'Where do we sleep?', a: 'Designated safe zones will be provided. Sleeping is optional, but hallucinations due to sleep deprivation will not grant you extra points.' },
];

export const CONTACTS = {
  faculties: [
    { name: 'Dr. Renu Bagoria', phone: '+91 97722 78440' },
    { name: 'Dr. Rahul Misra', phone: '+91 70172 95199' },
    { name: 'Dr. Rishi Kumar Sharma', phone: '+91 78691 46750' },
    { name: 'Mr. Raghu Nandan Singh Hada', phone: '+91 90572 25149' },
  ],
  students: [
    { name: 'Yogesh Khandelwal', phone: '+91 81281 83912' },
    { name: 'Mihir', phone: '+91 88529 99238' },
    { name: 'Devsharan', phone: '+91 82588 12100' },
    { name: 'Anup', phone: '+91 78700 04165' },
  ],
};

export const QUICK_LINKS = [
  { label: 'Brochure', href: '/brochure.pdf' },
  { label: 'Poster', href: '/poster.pdf' },
];

export const SOCIALS = [
  { label: 'X (Twitter)', href: 'https://x.com/Devsummit2026?s=20', icon: 'x' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/devsummit-2026/', icon: 'linkedin' },
  { label: 'Instagram', href: 'https://www.instagram.com/devsummit2026/', icon: 'instagram' },
  { label: 'Discord', href: 'https://discord.gg/rmcpwX27MG', icon: 'discord' },
];
