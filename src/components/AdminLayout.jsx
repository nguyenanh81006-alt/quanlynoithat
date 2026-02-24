import React from 'react';
import './AdminLayout.css';

const TABS = [
  'Tong quan',
  'San pham',
  'Danh muc',
  'Don hang',
  'Hoan tra',
  'Khach hang',
  'Tin nhan',
];

export function AdminLayout({ currentTab, onChangeTab, user, onLogout, children }) {
  return (
    <div className="admin-root">
      <header className="admin-header">
        <div className="admin-logo">Quản Lý</div>
        <div className="admin-header-right">
          <button className="admin-header-btn admin-header-btn--king">Quan tri</button>
          <div className="admin-header-user">
            {user?.hoTen || 'Quan tri vien'}
          </div>
          {onLogout && (
            <button
              className="admin-header-btn"
              style={{ backgroundColor: '#fee2e2', color: '#b91c1c' }}
              onClick={onLogout}
            >
              Dang xuat
            </button>
          )}
        </div>
      </header>
      <main className="admin-main">
        <div className="admin-tabs">
          {TABS.map((tab) => (
            <button
              key={tab}
              className={
                'admin-tab-item' + (currentTab === tab ? ' admin-tab-item--active' : '')
              }
              onClick={() => onChangeTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="admin-content">{children}</div>
      </main>
    </div>
  );
}
