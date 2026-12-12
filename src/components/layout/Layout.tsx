import { Outlet } from 'react-router';
import { Sidebar } from './Sidebar';
import './Layout.css';

/** Shared shell: sidebar on the left (on top on phones), page content on the right. */
export function Layout() {
  return (
    <div className="layout">
      <div className="layout__sidebar">
        <Sidebar />
      </div>
      <main className="layout__main" id="contenu">
        <Outlet />
      </main>
    </div>
  );
}
