import { Link, NavLink, useLocation } from 'react-router-dom';
import { userNavItems } from '../../data/userMockData';

const brokerNavItems = [
  { label: '대시보드', path: '/broker/dashboard' },
  { label: '매물 등록', path: '/broker/register' },
  { label: '문의 관리', path: '/broker/leads' },
  { label: '성과 분석', path: '/broker/analytics' },
];

export function Header() {
  const { pathname } = useLocation();
  const navItems = pathname.startsWith('/broker') ? brokerNavItems : pathname.startsWith('/user') ? userNavItems : [];

  return (
    <header className="app-header">
      <Link className="brand" to="/">SPOT FIT</Link>
      {navItems.length > 0 && (
        <nav className="nav">
          {navItems.map((item) => (
            <NavLink key={item.path} to={item.path} className={({ isActive }) => (isActive ? 'active' : '')}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
      <Link className="mode-switch" to="/select-role">
        모드 선택
      </Link>
    </header>
  );
}
