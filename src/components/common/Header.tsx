import { Link, NavLink, useLocation } from 'react-router-dom';

const userNavItems = [
  { label: '입지 조건 입력', path: '/user/input' },
  { label: '추천 매물 비교', path: '/user/properties' },
  { label: '수익성 시뮬레이션', path: '/user/simulator' },
  { label: 'AI 입지 리포트', path: '/user/report' },
];

export function Header() {
  const { pathname } = useLocation();
  const navItems = pathname.startsWith('/user') ? userNavItems : [];

  return (
    <header className="app-header">
      <Link className="brand" to="/">SPOT FIT</Link>
      {navItems.length > 0 && (
        <nav className="nav" aria-label="주요 메뉴">
          {navItems.map((item) => (
            <NavLink key={item.path} to={item.path} className={({ isActive }) => (isActive ? 'active' : '')} end>
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
