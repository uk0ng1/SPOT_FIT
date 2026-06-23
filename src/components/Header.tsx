import { navItems } from '../data/mockData';

type HeaderProps = {
  active: string;
  onNavigate: (page: string) => void;
};

export function Header({ active, onNavigate }: HeaderProps) {
  return (
    <header className="app-header">
      <button className="brand" onClick={() => onNavigate('서비스 소개')}>SPOT FIT</button>
      <nav className="nav">
        {navItems.map((item) => (
          <button
            key={item}
            className={active === item ? 'active' : ''}
            onClick={() => onNavigate(item)}
          >
            {item}
          </button>
        ))}
      </nav>
    </header>
  );
}
