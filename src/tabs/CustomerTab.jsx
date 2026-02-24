import { useEffect, useState } from 'react';
import { API_BASE_URL } from '../config';

export function CustomerTab() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [customers, setCustomers] = useState([]);
  const [hoTen, setHoTen] = useState('');
  const [email, setEmail] = useState('');
  const [soDienThoai, setSoDienThoai] = useState('');
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [editableCustomer, setEditableCustomer] = useState(null);
  const [saving, setSaving] = useState(false);

  async function fetchCustomers() {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams();
      if (hoTen.trim()) params.set('hoTen', hoTen.trim());
      if (email.trim()) params.set('email', email.trim());
      if (soDienThoai.trim()) params.set('soDienThoai', soDienThoai.trim());

      const res = await fetch(
        `${API_BASE_URL}/admin/khach-hang${params.toString() ? `?${params.toString()}` : ''}`,
        {
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          cache: 'no-store',
        }
      );

      if (!res.ok) {
        throw new Error(`Loi tai danh sach khach hang: ${res.status}`);
      }

      const data = await res.json();
      setCustomers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Khong the tai danh sach khach hang');
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteCustomer(c) {
    if (!window.confirm('Ban chac chan muon xoa tai khoan khach hang nay?')) return;
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_BASE_URL}/admin/khach-hang/${c.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || `Xoa tai khoan that bai (${res.status})`);
      }
      await fetchCustomers();
    } catch (err) {
      alert(err.message || 'Khong the xoa tai khoan khach hang');
    }
  }

  function formatCurrency(v) {
    if (typeof v !== 'number') return '0đ';
    return `${v.toLocaleString('vi-VN')} đ`;
  }


  useEffect(() => {
    fetchCustomers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleViewDetail(c) {
    try {
      setSelectedCustomer(null);
      setDetailError('');
      setDetailLoading(true);
      setDetailOpen(true);

      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_BASE_URL}/admin/khach-hang/${c.id}`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        cache: 'no-store',
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || `Khong lay duoc chi tiet khach hang (${res.status})`);
      }
      const data = await res.json();
      setSelectedCustomer(data);
      setEditableCustomer({
        hoTen: data.hoTen || '',
        email: data.email || '',
        soDienThoai: data.soDienThoai || '',
        diaChi: data.diaChi || '',
        vaiTro: data.vaiTro || 'KHACH_HANG',
        id: data.id,
      });
    } catch (err) {
      setDetailError(err.message || 'Khong the tai chi tiet khach hang');
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleSaveCustomer() {
    if (!editableCustomer || !editableCustomer.id) return;
    try {
      setSaving(true);
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_BASE_URL}/admin/khach-hang/${editableCustomer.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          hoTen: editableCustomer.hoTen,
          soDienThoai: editableCustomer.soDienThoai,
          diaChi: editableCustomer.diaChi,
          vaiTro: editableCustomer.vaiTro,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || `Cap nhat thong tin that bai (${res.status})`);
      }
      await fetchCustomers();
      setDetailOpen(false);
      setSelectedCustomer(null);
      setEditableCustomer(null);
      setDetailError('');
    } catch (err) {
      alert(err.message || 'Khong the cap nhat thong tin khach hang');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleTrangThai(c) {
    const nextStatus = c.trangThai === 1 ? 0 : 1;
    if (
      !window.confirm(
        `Ban co chac muon ${nextStatus === 1 ? 'mo khoa' : 'khoa'} tai khoan khach hang nay?`
      )
    ) {
      return;
    }
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_BASE_URL}/admin/khach-hang/${c.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ trangThai: nextStatus }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || `Cap nhat trang thai that bai (${res.status})`);
      }
      await fetchCustomers();
    } catch (err) {
      alert(err.message || 'Khong the cap nhat trang thai khach hang');
    }
  }

  return (
    <div className="admin-panel">
      <div className="admin-panel-title" style={{ marginBottom: 8 }}>
        Quan ly khach hang
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
        <input
          placeholder="Tim theo ho ten"
          value={hoTen}
          onChange={(e) => setHoTen(e.target.value)}
          style={{ flex: 1, minWidth: 160, padding: '6px 8px', borderRadius: 6, border: '1px solid #e5e7eb', fontSize: 13 }}
        />
        <input
          placeholder="Tim theo email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ flex: 1, minWidth: 160, padding: '6px 8px', borderRadius: 6, border: '1px solid #e5e7eb', fontSize: 13 }}
        />
        <input
          placeholder="Tim theo so dien thoai"
          value={soDienThoai}
          onChange={(e) => setSoDienThoai(e.target.value)}
          style={{ flex: 1, minWidth: 160, padding: '6px 8px', borderRadius: 6, border: '1px solid #e5e7eb', fontSize: 13 }}
        />
        <button
          className="admin-header-btn"
          style={{ backgroundColor: '#111827', color: '#ffffff', whiteSpace: 'nowrap' }}
          onClick={fetchCustomers}
        >
          Tim kiem
        </button>
      </div>

      {loading && <div className="admin-panel-placeholder">Dang tai danh sach khach hang...</div>}
      {error && !loading && (
        <div className="admin-panel-placeholder" style={{ color: '#b91c1c' }}>
          {error}
        </div>
      )}

      {!loading && !error && (
        <div style={{ overflowX: 'auto', marginTop: 4 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ backgroundColor: '#f9fafb' }}>
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>Ho ten</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>Email</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>So dien thoai</th>
                <th style={{ textAlign: 'right', padding: '8px 10px', borderBottom: '1px solid #e5e5e5', width: 90 }}>
                  So don hang
                </th>
                <th style={{ textAlign: 'right', padding: '8px 10px', borderBottom: '1px solid #e5e5e5', width: 120 }}>
                  Tong chi tieu
                </th>
                <th style={{ textAlign: 'center', padding: '8px 10px', borderBottom: '1px solid #e5e5e5', width: 120 }}>
                  Trang thai
                </th>
                <th style={{ textAlign: 'center', padding: '8px 10px', borderBottom: '1px solid #e5e5e5', width: 160 }}>
                  Thao tac
                </th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6' }}>{c.hoTen}</td>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6' }}>{c.email}</td>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6' }}>{c.soDienThoai || '-'}</td>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6', textAlign: 'right' }}>
                    {c.soDonHang ?? 0}
                  </td>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6', textAlign: 'right' }}>
                    {formatCurrency(c.tongChiTieu || 0)}
                  </td>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6', textAlign: 'center' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '2px 10px',
                        borderRadius: 999,
                        fontSize: 12,
                        backgroundColor: c.trangThai === 1 ? '#dcfce7' : '#fee2e2',
                        color: c.trangThai === 1 ? '#166534' : '#b91c1c',
                      }}
                    >
                      {c.trangThai === 1 ? 'Hoat dong' : 'Bi khoa'}
                    </span>
                  </td>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6', textAlign: 'center' }}>
                    <button
                      className="admin-header-btn"
                      style={{ marginRight: 4, paddingInline: 8 }}
                      onClick={() => handleViewDetail(c)}
                    >
                      {/* icon mat */}
                      👁️
                    </button>
                    <button
                      className="admin-header-btn"
                      style={{ backgroundColor: '#fee2e2', color: '#b91c1c', paddingInline: 8 }}
                      onClick={() => handleToggleTrangThai(c)}
                    >
                      {/* icon khoa */}
                      🔒
                    </button>
                    <button
                      className="admin-header-btn"
                      style={{ marginLeft: 4, backgroundColor: '#b91c1c', color: '#ffffff', paddingInline: 8 }}
                      onClick={() => handleDeleteCustomer(c)}
                    >
                      {/* icon thung rac */}
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    style={{ padding: '10px', textAlign: 'center', fontSize: 12, color: '#9ca3af' }}
                  >
                    Chua co khach hang nao.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      {detailOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 60,
          }}
        >
          <div
            style={{
              backgroundColor: 'white',
              borderRadius: 12,
              padding: 20,
              width: '100%',
              maxWidth: 480,
              boxShadow: '0 20px 40px rgba(15,23,42,0.35)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <div style={{ fontWeight: 600, fontSize: 16 }}>Thong tin khach hang</div>
              <button
                type="button"
                onClick={() => {
                  setDetailOpen(false);
                  setSelectedCustomer(null);
                  setDetailError('');
                }}
                style={{ border: 'none', background: 'transparent', fontSize: 18, cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            {detailLoading && (
              <div className="admin-panel-placeholder">Dang tai thong tin khach hang...</div>
            )}
            {detailError && !detailLoading && (
              <div className="admin-panel-placeholder" style={{ color: '#b91c1c' }}>
                {detailError}
              </div>
            )}
            {selectedCustomer && !detailLoading && !detailError && editableCustomer && (
              <div style={{ fontSize: 13, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontWeight: 600 }}>Ho ten</span>
                  <input
                    value={editableCustomer.hoTen}
                    onChange={(e) =>
                      setEditableCustomer((prev) => ({ ...prev, hoTen: e.target.value }))
                    }
                    style={{
                      padding: '6px 8px',
                      borderRadius: 6,
                      border: '1px solid #e5e7eb',
                      fontSize: 13,
                    }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontWeight: 600 }}>Email</span>
                  <input
                    value={editableCustomer.email}
                    disabled
                    style={{
                      padding: '6px 8px',
                      borderRadius: 6,
                      border: '1px solid #e5e7eb',
                      fontSize: 13,
                      backgroundColor: '#f9fafb',
                    }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontWeight: 600 }}>So dien thoai</span>
                  <input
                    value={editableCustomer.soDienThoai}
                    onChange={(e) =>
                      setEditableCustomer((prev) => ({ ...prev, soDienThoai: e.target.value }))
                    }
                    style={{
                      padding: '6px 8px',
                      borderRadius: 6,
                      border: '1px solid #e5e7eb',
                      fontSize: 13,
                    }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontWeight: 600 }}>Dia chi</span>
                  <textarea
                    value={editableCustomer.diaChi}
                    onChange={(e) =>
                      setEditableCustomer((prev) => ({ ...prev, diaChi: e.target.value }))
                    }
                    rows={2}
                    style={{
                      padding: '6px 8px',
                      borderRadius: 6,
                      border: '1px solid #e5e7eb',
                      fontSize: 13,
                      resize: 'vertical',
                    }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontWeight: 600 }}>Vai tro</span>
                  <select
                    value={editableCustomer.vaiTro}
                    onChange={(e) =>
                      setEditableCustomer((prev) => ({ ...prev, vaiTro: e.target.value }))
                    }
                    style={{
                      padding: '6px 8px',
                      borderRadius: 6,
                      border: '1px solid #e5e7eb',
                      fontSize: 13,
                      maxWidth: 200,
                    }}
                  >
                    <option value="KHACH_HANG">KHACH_HANG</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
                <div>
                  <span style={{ fontWeight: 600 }}>Trang thai: </span>
                  <span
                    style={{
                      display: 'inline-block',
                      marginLeft: 4,
                      padding: '2px 8px',
                      borderRadius: 999,
                      fontSize: 12,
                      backgroundColor:
                        selectedCustomer.trangThai === 1 ? '#dcfce7' : '#fee2e2',
                      color: selectedCustomer.trangThai === 1 ? '#166534' : '#b91c1c',
                    }}
                  >
                    {selectedCustomer.trangThai === 1 ? 'Hoat dong' : 'Bi khoa'}
                  </span>
                </div>
                {selectedCustomer.ngayTao && (
                  <div>
                    <span style={{ fontWeight: 600 }}>Ngay tao: </span>
                    <span>
                      {new Date(selectedCustomer.ngayTao).toLocaleString('vi-VN')}
                    </span>
                  </div>
                )}
                {selectedCustomer.ngayCapNhat && (
                  <div>
                    <span style={{ fontWeight: 600 }}>Ngay cap nhat: </span>
                    <span>
                      {new Date(selectedCustomer.ngayCapNhat).toLocaleString('vi-VN')}
                    </span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10, gap: 8 }}>
                  <button
                    type="button"
                    className="admin-header-btn"
                    style={{ backgroundColor: '#111827', color: '#ffffff' }}
                    disabled={saving}
                    onClick={handleSaveCustomer}
                  >
                    {saving ? 'Dang luu...' : 'Luu thay doi'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
