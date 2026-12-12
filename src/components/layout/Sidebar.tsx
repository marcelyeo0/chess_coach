import type { ComponentType } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { BarsIcon, GearIcon, Logo, PlayIcon, SparkleIcon, TargetIcon, TrendIcon } from '../icons';
import './Sidebar.css';

interface NavItem {
  to: string;
  label: string;
  icon: ComponentType<{ size?: number; color?: string }>;
  color: string;
  /** Extra path prefixes that also mark this entry as active. */
  alsoActive?: string[];
}

const NAV_ITEMS: NavItem[] = [
  { to: '/new', label: 'Nouvelle partie', icon: PlayIcon, color: '#81b64c' },
  { to: '/play', label: 'Partie coachée', icon: SparkleIcon, color: '#c07de0' },
  { to: '/test', label: 'Mode test', icon: TargetIcon, color: '#e5a742' },
  {
    to: '/games',
    label: 'Revues de parties',
    icon: TrendIcon,
    color: '#5d9be0',
    alsoActive: ['/review'],
  },
  { to: '/stats', label: 'Statistiques', icon: BarsIcon, color: '#bababa' },
  {
    to: '/settings',
    label: 'Paramètres et API',
    icon: GearIcon,
    color: '#bababa',
    alsoActive: ['/about'],
  },
];

export function Sidebar() {
  const { pathname } = useLocation();

  return (
    <nav className="sidebar" aria-label="Navigation principale">
      <NavLink to="/new" className="sidebar__brand" aria-label="Coach64, accueil">
        <Logo />
        <span className="sidebar__name">Coach64</span>
      </NavLink>
      <ul className="sidebar__list">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.to ||
            pathname.startsWith(item.to + '/') ||
            (item.alsoActive?.some((p) => pathname.startsWith(p)) ?? false);
          return (
            <li key={item.to}>
              <Link
                to={item.to}
                className={'sidebar__link' + (active ? ' sidebar__link--active' : '')}
                aria-current={active ? 'page' : undefined}
              >
                <span className="sidebar__icon" style={{ color: item.color }}>
                  <Icon size={20} />
                </span>
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
