import { NavLink, Outlet } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

const navigation = [
  { to: "/", label: "Dashboard" },
  { to: "/products", label: "Products" },
  { to: "/suppliers", label: "Suppliers" },
  { to: "/stock", label: "Stock" },
];


export function AppShell() {
  const { session, logout } = useAuth();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <p className="eyebrow">Stock Pilot</p>
          <h1>{session?.business.name}</h1>
          <p className="muted-text">{session?.business.industry ?? "Inventory business"}</p>
        </div>

        <nav className="sidebar-nav" aria-label="Primary">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                isActive ? "nav-link nav-link--active" : "nav-link"
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <p className="muted-text">Signed in as</p>
          <strong>{session?.user.full_name}</strong>
          <button type="button" className="button button--ghost" onClick={logout}>
            Logout
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div>
            <p className="eyebrow">Business slug</p>
            <strong>{session?.business.slug}</strong>
          </div>
          <div>
            <p className="eyebrow">Currency</p>
            <strong>{session?.business.currency}</strong>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
