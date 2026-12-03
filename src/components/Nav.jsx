import { Home, Trophy, User, Dumbbell, ChatIcon } from './Icons.jsx';

const ITEMS = [
  ['home', 'Learn', Home],
  ['chat', 'Chat', ChatIcon],
  ['arena', 'Arena', Dumbbell],
  ['leaderboard', 'League', Trophy],
  ['profile', 'Profile', User],
];
const GROUP = { quests: 'profile', badges: 'profile', feed: 'profile' };

export default function Nav({ screen, go }) {
  const active = GROUP[screen] || screen;
  return (
    <nav className="nav">
      {ITEMS.map(([id, label, Icon]) => (
        <button key={id} className={active === id ? 'on' : ''} onClick={() => go(id)} aria-label={label}>
          <Icon size={24} />
          {label}
        </button>
      ))}
    </nav>
  );
}
