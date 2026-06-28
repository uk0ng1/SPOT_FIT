import { Link, NavLink, useLocation } from 'react-router-dom';

const userNavItems = [
  { label: '상권 분석', path: '/user/input' },
  { label: '매물 비교', path: '/user/properties' },
  { label: '수익 시뮬레이터', path: '/user/simulator' },
  { label: 'AI 리포트', path: '/user/report' },
];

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
        <nav className="nav" aria-label="주요 메뉴">
          {navItems.map((item) => (
            <NavLink key={item.path} to={item.path} className={({ isActive }) => (isActive ? 'active' : '')} end>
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
