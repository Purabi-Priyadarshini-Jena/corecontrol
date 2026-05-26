import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: '⬡', roles: null },
  { path: '/tasks', label: 'Tasks', icon: '✦', roles: null },
  { path: '/workflows', label: 'Workflows', icon: '⟳', roles: null },
  { path: '/teams', label: 'Teams', icon: '◈', roles: null },
  { path: '/resources', label: 'Resources', icon: '◻', roles: ['admin','superadmin','manager'] },
  { path: '/users', label: 'Users', icon: '◉', roles: ['admin','superadmin','manager'] },
  { path: '/reports', label: 'Reports', icon: '▦', roles: ['admin','superadmin','manager'] },
  { path: '/webhooks', label: 'Webhooks', icon: '⟁', roles: ['admin','superadmin'] },
];

const roleColors = {
  superadmin: { color: '#00d4ff', label: 'Super Admin' },
  admin: { color: '#7c3aed', label: 'Admin' },
  manager: { color: '#f59e0b', label: 'Manager' },
  employee: { color: '#10b981', label: 'Employee' },
};

export default function Sidebar() {
  const { user } = useAuth();

  const visibleItems = NAV_ITEMS.filter(item =>
    !item.roles || item.roles.includes(user?.role)
  );

  return (
    <aside style={{
      position: 'fixed', top: 0, left: 0, height: '100vh',
      width: 'var(--sidebar-width)', background: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border)', display: 'flex',
      flexDirection: 'column', zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 700, color: 'var(--accent)', letterSpacing: 2 }}>
          CORE<span style={{ color: 'var(--text-secondary)' }}>CTRL</span>
        </div>
        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: 2, letterSpacing: 1 }}>BUSINESS AUTOMATION</div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 10px', overflowY: 'auto' }}>
        {visibleItems.map((item) => (
          <NavLink key={item.path} to={item.path} style={({ isActive }) => ({
            display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
            borderRadius: 'var(--radius)', marginBottom: 2, textDecoration: 'none',
            fontSize: 14, fontWeight: isActive ? 600 : 400, transition: 'all 0.15s',
            background: isActive ? 'var(--accent-dim)' : 'transparent',
            color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
            borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
          })}>
            <span style={{ fontSize: 16 }}>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div style={{ padding: '16px', borderTop: '1px solid var(--border)' }}>
        <NavLink to="/profile" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div className="avatar avatar-sm" style={{ width: 34, height: 34 }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
            <div style={{ fontSize: 11, color: roleColors[user?.role]?.color }}>{roleColors[user?.role]?.label}</div>
          </div>
        </NavLink>
      </div>
    </aside>
  );
}
