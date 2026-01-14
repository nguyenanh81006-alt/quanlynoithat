import { useEffect, useState } from 'react';
import { AdminLayout } from './components/AdminLayout.jsx';
import './components/AdminLayout.css';
import { ProductTab } from './tabs/ProductTab.jsx';
import { CategoryTab } from './tabs/CategoryTab.jsx';
import { CustomerTab } from './tabs/CustomerTab.jsx';
import { OrderTab } from './tabs/OrderTab.jsx';
import { RefundTab } from './tabs/RefundTab.jsx';
import { MessageTab } from './tabs/MessageTab.jsx';
import { LoginPage } from './LoginPage.jsx';
import { API_BASE_URL } from './config.js';

function formatCurrency(v) {
  if (typeof v !== 'number') return '0 đ';
  return v.toLocaleString('vi-VN') + ' đ';
}

function OverviewTab() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function fetchStats() {
      try {
        setLoading(true);
        setError('');
        const token = localStorage.getItem('adminToken');
        const res = await fetch(`${API_BASE_URL}/admin/thong-ke/tong-quan`, {
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.message || `Khong lay duoc thong ke (${res.status})`);
        }
        if (!cancelled) setStats(data);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Khong the tai thong ke tong quan');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchStats();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <div className="admin-cards-grid">
        <div className="admin-card">
          <div className="admin-card-title">Tong doanh thu</div>
          <div className="admin-card-value">
            {stats ? formatCurrency(stats.tongDoanhThu) : '...'}
          </div>
          <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>
            {stats ? `Tu ${stats.soDonThanhCong || 0} don hang` : '\u00a0'}
          </div>
        </div>
        <div className="admin-card">
          <div className="admin-card-title">Don hang</div>
          <div className="admin-card-value">{stats ? stats.tongDonHang : '...'}</div>
          <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>
            {stats ? `${stats.donDangXuLy || 0} don cho xu ly` : '\u00a0'}
          </div>
        </div>
        <div className="admin-card">
          <div className="admin-card-title">San pham</div>
          <div className="admin-card-value">{stats ? stats.tongSanPham : '...'}</div>
          <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>
            Trong kho
          </div>
        </div>
        <div className="admin-card">
          <div className="admin-card-title">Khach hang</div>
          <div className="admin-card-value">{stats ? stats.tongKhachHang : '...'}</div>
          <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>
            Tai khoan dang hoat dong
          </div>
        </div>
      </div>

      {loading && (
        <div className="admin-panel" style={{ marginTop: 12 }}>
          <div className="admin-panel-placeholder">Dang tai thong ke tong quan...</div>
        </div>
      )}
      {error && !loading && (
        <div className="admin-panel" style={{ marginTop: 12 }}>
          <div className="admin-panel-placeholder" style={{ color: '#b91c1c' }}>
            {error}
          </div>
        </div>
      )}

      <div className="admin-grid-2">
        <div className="admin-panel">
          <div className="admin-panel-title">Doanh thu 6 thang gan nhat</div>
          <div style={{ minHeight: 180 }}>
            {!stats || !Array.isArray(stats.doanhThu6ThangGanNhat) ||
            stats.doanhThu6ThangGanNhat.length === 0 ? (
              <div className="admin-panel-placeholder">Chua co du lieu de ve bieu do.</div>
            ) : (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: 8,
                  height: 160,
                  padding: '8px 4px 0',
                }}
              >
                {(() => {
                  const items = stats.doanhThu6ThangGanNhat;
                  const max = Math.max(...items.map((x) => x.tong || 0));
                  return items.map((m) => {
                    const h = max > 0 ? Math.max(8, (m.tong / max) * 120) : 8;
                    const label = `T${m.month}`;
                    return (
                      <div
                        key={`${m.year}-${m.month}`}
                        style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                      >
                        <div
                          style={{
                            width: '100%',
                            background: 'linear-gradient(to top, #4f46e5, #a5b4fc)',
                            borderRadius: 6,
                            height: h,
                          }}
                          title={`${label}: ${formatCurrency(m.tong)}`}
                        />
                        <div style={{ fontSize: 11, marginTop: 4 }}>{label}</div>
                      </div>
                    );
                  });
                })()}
              </div>
            )}
          </div>
        </div>
        <div className="admin-panel">
          <div className="admin-panel-title">Doanh thu theo danh muc</div>
          <div style={{ minHeight: 180 }}>
            {!stats || !Array.isArray(stats.doanhThuTheoDanhMuc) ||
            stats.doanhThuTheoDanhMuc.length === 0 ? (
              <div className="admin-panel-placeholder">Chua co du lieu de ve bieu do.</div>
            ) : (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: 12,
                  height: 160,
                  padding: '8px 4px 0',
                }}
              >
                {(() => {
                  const items = stats.doanhThuTheoDanhMuc;
                  const max = Math.max(...items.map((x) => x.tong || 0));
                  return items.map((m) => {
                    const h = max > 0 ? Math.max(8, (m.tong / max) * 130) : 8;
                    return (
                      <div
                        key={m.ten}
                        style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                      >
                        <div
                          style={{
                            width: '100%',
                            backgroundColor: '#86efac',
                            borderRadius: 6,
                            height: h,
                          }}
                          title={`${m.ten}: ${formatCurrency(m.tong)}`}
                        />
                        <div style={{ fontSize: 11, marginTop: 4, textAlign: 'center', maxWidth: 80 }}>
                          {m.ten}
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="admin-grid-2" style={{ marginTop: 12 }}>
        <div className="admin-panel">
          <div className="admin-panel-title">Phan bo trang thai don hang</div>
          <div style={{ minHeight: 180 }}>
            {!stats ||
            !Array.isArray(stats.phanBoTrangThaiDonHang) ||
            stats.phanBoTrangThaiDonHang.length === 0 ? (
              <div className="admin-panel-placeholder">Chua co du lieu de ve bieu do.</div>
            ) : (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: 8,
                  gap: 16,
                }}
              >
                {(() => {
                  const items = stats.phanBoTrangThaiDonHang;
                  const total = items.reduce((sum, it) => sum + (it.soLuong || 0), 0) || 1;
                  const labelMap = {
                    CHO_XAC_NHAN: 'Cho xac nhan',
                    DA_XAC_NHAN: 'Dang xu ly',
                    DANG_GIAO: 'Dang giao',
                    DA_GIAO_CHO_XAC_NHAN: 'Cho xac nhan KH',
                    THANH_CONG: 'Thanh cong',
                    HUY: 'Da huy',
                    HOAN_DON: 'Hoan don',
                  };
                  const colors = {
                    THANH_CONG: '#22c55e',
                    HOAN_DON: '#3b82f6',
                    HUY: '#ef4444',
                    CHO_XAC_NHAN: '#e5e7eb',
                    DA_XAC_NHAN: '#facc15',
                    DANG_GIAO: '#a855f7',
                    DA_GIAO_CHO_XAC_NHAN: '#f97316',
                  };

                  let current = 0;
                  const segments = items.map((it) => {
                    const value = it.soLuong || 0;
                    const start = (current / total) * 100;
                    const end = ((current + value) / total) * 100;
                    current += value;
                    return {
                      trangThai: it.trangThai,
                      start,
                      end,
                    };
                  });

                  const gradientStops = segments
                    .map((s) => {
                      const c = colors[s.trangThai] || '#e5e7eb';
                      return `${c} ${s.start}%, ${c} ${s.end}%`;
                    })
                    .join(', ');

                  return (
                    <>
                      <div
                        style={{
                          width: 130,
                          height: 130,
                          borderRadius: '50%',
                          backgroundImage: `conic-gradient(${gradientStops})`,
                          border: '6px solid #f9fafb',
                        }}
                      />
                      <div style={{ fontSize: 12, color: '#374151', flex: 1 }}>
                        {items.map((it) => {
                          const color = colors[it.trangThai] || '#9ca3af';
                          const label = labelMap[it.trangThai] || it.trangThai;
                          const pct = ((it.soLuong || 0) / total) * 100;
                          return (
                            <div
                              key={it.trangThai}
                              style={{ display: 'flex', alignItems: 'center', marginBottom: 4, gap: 6 }}
                            >
                              <span
                                style={{
                                  width: 10,
                                  height: 10,
                                  borderRadius: 999,
                                  backgroundColor: color,
                                }}
                              />
                              <span>
                                {label}: {it.soLuong} ({pct.toFixed(0)}%)
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        </div>
        <div className="admin-panel">
          <div className="admin-panel-title">Thong ke nhanh</div>
          <div className="admin-panel-placeholder">
            Don hang trung binh: {stats ? formatCurrency(stats.donTrungBinh) : '...'}
            <br />Ti le hoan thanh: {stats ? stats.tiLeHoanThanh.toFixed(1) : '...'}%
            <br />Don dang xu ly: {stats ? stats.donDangXuLy : '...'} don
            <br />Dang giao hang: {stats ? stats.donDangGiao : '...'} don
            <br />Don hoan: {stats ? stats.donHoan : '...'} don
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [currentTab, setCurrentTab] = useState('Tong quan');
  const [auth, setAuth] = useState(() => {
    const token = localStorage.getItem('adminToken');
    const userStr = localStorage.getItem('adminUser');
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        return { token, user };
      } catch {
        return null;
      }
    }
    return null;
  });

  useEffect(() => {
    // simple sync if needed in future
  }, []);

  function handleLoginSuccess(token, user) {
    localStorage.setItem('adminToken', token);
    localStorage.setItem('adminUser', JSON.stringify(user));
    setAuth({ token, user });
  }

  function handleLogout() {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    setAuth(null);
  }

  if (!auth) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  let content = null;
  if (currentTab === 'Tong quan') {
    content = <OverviewTab />;
  } else if (currentTab === 'San pham') {
    content = <ProductTab />;
  } else if (currentTab === 'Danh muc') {
    content = <CategoryTab />;
  } else if (currentTab === 'Don hang') {
    content = <OrderTab />;
  } else if (currentTab === 'Hoan tra') {
    content = <RefundTab />;
  } else if (currentTab === 'Khach hang') {
    content = <CustomerTab />;
  } else if (currentTab === 'Tin nhan') {
    content = <MessageTab />;
  } else {
    content = (
      <div className="admin-panel">
        <div className="admin-panel-title">{currentTab}</div>
        <div className="admin-panel-placeholder">
          Man hinh nay se duoc hoan thien o buoc tiep theo.
        </div>
      </div>
    );
  }

  return (
    <AdminLayout
      currentTab={currentTab}
      onChangeTab={setCurrentTab}
      user={auth.user}
      onLogout={handleLogout}
    >
      {content}
    </AdminLayout>
  );
}

export default App;
