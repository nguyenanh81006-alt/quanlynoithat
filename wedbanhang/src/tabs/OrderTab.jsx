import { useEffect, useState } from 'react';
import { API_BASE_URL } from '../config';

export function OrderTab() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orders, setOrders] = useState([]);
  const [soHoaDon, setSoHoaDon] = useState('');
  const [kieuThoiGian, setKieuThoiGian] = useState(''); // homNay | tuanNay | thangNay
  const [tuNgay, setTuNgay] = useState('');
  const [denNgay, setDenNgay] = useState('');

  async function fetchOrders() {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams();
      if (soHoaDon.trim()) params.set('soHoaDon', soHoaDon.trim());
      if (kieuThoiGian) params.set('kieuThoiGian', kieuThoiGian);
      if (tuNgay) params.set('tuNgay', tuNgay);
      if (denNgay) params.set('denNgay', denNgay);

      const res = await fetch(
        `${API_BASE_URL}/admin/hoa-don${params.toString() ? `?${params.toString()}` : ''}`,
        {
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );

      if (!res.ok) {
        throw new Error(`Loi tai danh sach don hang: ${res.status}`);
      }

      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Khong the tai danh sach don hang');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleQuickRange(type) {
    setKieuThoiGian(type);
    setTuNgay('');
    setDenNgay('');
  }

  function formatCurrency(v) {
    if (typeof v !== 'number') return '-';
    return v.toLocaleString('vi-VN') + ' đ';
  }

  function formatDate(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '-';
    return d.toLocaleString('vi-VN');
  }

  return (
    <div className="admin-panel">
      <div className="admin-panel-title" style={{ marginBottom: 8 }}>
        Quan ly don hang / hoa don
      </div>

      {/* Bộ lọc */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 8 }}>
        <input
          placeholder="Tim theo ma don / so hoa don"
          value={soHoaDon}
          onChange={(e) => setSoHoaDon(e.target.value)}
          style={{ padding: '6px 8px', borderRadius: 6, border: '1px solid #e5e7eb', fontSize: 13 }}
        />

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: '#6b7280' }}>Loc nhanh:</span>
          <button
            type="button"
            className="admin-header-btn"
            onClick={() => handleQuickRange('homNay')}
            style={{
              padding: '4px 10px',
              backgroundColor: kieuThoiGian === 'homNay' ? '#111827' : '#f3f4f6',
              color: kieuThoiGian === 'homNay' ? '#ffffff' : '#111827',
              borderRadius: 999,
              fontSize: 12,
            }}
          >
            Hom nay
          </button>
          <button
            type="button"
            className="admin-header-btn"
            onClick={() => handleQuickRange('tuanNay')}
            style={{
              padding: '4px 10px',
              backgroundColor: kieuThoiGian === 'tuanNay' ? '#111827' : '#f3f4f6',
              color: kieuThoiGian === 'tuanNay' ? '#ffffff' : '#111827',
              borderRadius: 999,
              fontSize: 12,
            }}
          >
            Tuan nay
          </button>
          <button
            type="button"
            className="admin-header-btn"
            onClick={() => handleQuickRange('thangNay')}
            style={{
              padding: '4px 10px',
              backgroundColor: kieuThoiGian === 'thangNay' ? '#111827' : '#f3f4f6',
              color: kieuThoiGian === 'thangNay' ? '#ffffff' : '#111827',
              borderRadius: 999,
              fontSize: 12,
            }}
          >
            Thang nay
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: '#6b7280' }}>Khoang ngay:</span>
          <input
            type="date"
            value={tuNgay}
            onChange={(e) => {
              setTuNgay(e.target.value);
              setKieuThoiGian('');
            }}
            style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid #e5e7eb', fontSize: 12 }}
          />
          <span style={{ fontSize: 12 }}>den</span>
          <input
            type="date"
            value={denNgay}
            onChange={(e) => {
              setDenNgay(e.target.value);
              setKieuThoiGian('');
            }}
            style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid #e5e7eb', fontSize: 12 }}
          />
          <button
            type="button"
            className="admin-header-btn"
            style={{ backgroundColor: '#111827', color: '#ffffff', marginLeft: 'auto' }}
            onClick={fetchOrders}
          >
            Ap dung
          </button>
        </div>
      </div>

      {loading && <div className="admin-panel-placeholder">Dang tai danh sach don hang...</div>}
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
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>Ma don</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>Khach hang</th>
                <th style={{ textAlign: 'right', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>Tong tien</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>PT thanh toan</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>TT thanh toan</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>TT don hang</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>Ngay dat</th>
                <th style={{ textAlign: 'center', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>Thao tac</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6' }}>{o.soHoaDon}</td>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6' }}>
                    {o.khachHang
                      ? `${o.khachHang.hoTen || ''} (${o.khachHang.email || ''})`
                      : '-'}
                  </td>
                  <td
                    style={{
                      padding: '8px 10px',
                      borderBottom: '1px solid #f3f4f6',
                      textAlign: 'right',
                    }}
                  >
                    {formatCurrency(o.tongTien)}
                  </td>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6' }}>
                    {o.phuongThucThanhToan || o.donHang?.phuongThucThanhToan || '-'}
                  </td>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6' }}>
                    {o.trangThaiThanhToan || o.donHang?.trangThaiThanhToan || '-'}
                  </td>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6' }}>
                    {o.donHang?.trangThaiDonHang || '-'}
                  </td>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6' }}>
                    {formatDate(o.ngayXuat)}
                  </td>
                  <td
                    style={{
                      padding: '8px 10px',
                      borderBottom: '1px solid #f3f4f6',
                      textAlign: 'center',
                    }}
                  >
                    <button
                      className="admin-header-btn"
                      style={{ marginRight: 4 }}
                      onClick={() => {
                        alert(`Chuc nang xem chi tiet don hang se duoc bo sung sau.`);
                      }}
                    >
                      Xem
                    </button>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    style={{ padding: '10px', textAlign: 'center', fontSize: 12, color: '#9ca3af' }}
                  >
                    Chua co don hang nao.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
