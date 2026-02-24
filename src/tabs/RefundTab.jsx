import { useEffect, useState } from 'react';
import { API_BASE_URL } from '../config';

export function RefundTab() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orders, setOrders] = useState([]);
  // Trang thai filter trong tab Hoan tra: '' (tat ca don hoan), 'CHO_XU_LY_HOAN', 'HOAN_DON'
  const [trangThai, setTrangThai] = useState('');
  const [tuKhoa, setTuKhoa] = useState('');
  const [tuNgay, setTuNgay] = useState('');
  const [denNgay, setDenNgay] = useState('');
  const [refundOpen, setRefundOpen] = useState(false);
  const [refundOrder, setRefundOrder] = useState(null);
  const [refundReason, setRefundReason] = useState('');
  const [adminMessage, setAdminMessage] = useState('');
  const [refundLoading, setRefundLoading] = useState(false);
  const [refundError, setRefundError] = useState('');

  async function fetchOrders() {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams();
      // Backend co the loc theo trangThai, nhung de don gian ta lay tat ca va loc o client
      if (tuKhoa.trim()) params.set('tuKhoa', tuKhoa.trim());
      if (tuNgay) params.set('tuNgay', tuNgay);
      if (denNgay) params.set('denNgay', denNgay);

      const res = await fetch(
        `${API_BASE_URL}/admin/don-hang${params.toString() ? `?${params.toString()}` : ''}`,
        {
          cache: 'no-store',
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache',
            Pragma: 'no-cache',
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

  function shortId(id) {
    if (!id) return '-';
    return String(id).slice(-6);
  }

  function labelTrangThaiDonHang(trangThaiDonHang, trangThaiThanhToan) {
    switch (trangThaiDonHang) {
      case 'CHO_XU_LY_HOAN':
        return 'Cho hoan don'; // cho admin xu ly hoan
      case 'HOAN_DON':
        if (trangThaiThanhToan === 'DA_HOAN_TIEN') {
          return 'Hoan don thanh cong';
        }
        return 'Da hoan don';
      case 'HUY':
        return 'Da huy';
      default:
        return trangThaiDonHang || '-';
    }
  }

  function openRefundModal(order) {
    setRefundOrder(order);
    setRefundReason('');
    setAdminMessage('');
    setRefundError('');
    setRefundOpen(true);
  }

  async function handleConfirmRefund(e) {
    e.preventDefault();
    if (!refundOrder) return;
    try {
      setRefundLoading(true);
      setRefundError('');
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_BASE_URL}/admin/don-hang/${refundOrder.id}/hoan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          loiNhanAdmin: adminMessage || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || `Hoan don that bai (${res.status})`);
      }
      // reload list
      await fetchOrders();
      setRefundOpen(false);
      setRefundOrder(null);
      setRefundReason('');
      alert(data.message || 'Da hoan don thanh cong');
    } catch (err) {
      setRefundError(err.message || 'Khong the hoan don');
    } finally {
      setRefundLoading(false);
    }
  }

  return (
    <div className="admin-panel">
      <div className="admin-panel-title" style={{ marginBottom: 8 }}>
        Quan ly hoan tra don hang
      </div>

      {/* Tìm kiếm & bộ lọc */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 8 }}>
        <input
          placeholder="Tim theo ma don, ten, email, so dien thoai"
          value={tuKhoa}
          onChange={(e) => setTuKhoa(e.target.value)}
          style={{
            padding: '6px 8px',
            borderRadius: 6,
            border: '1px solid #e5e7eb',
            fontSize: 13,
          }}
        />

        {/* Bộ lọc theo trạng thái */}
        <div
          style={{
            marginBottom: 0,
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: 12, color: '#6b7280' }}>Trang thai don:</span>
          <button
            type="button"
            className="admin-header-btn"
            onClick={() => setTrangThai('')}
            style={{
              padding: '4px 10px',
              backgroundColor: trangThai === '' ? '#111827' : '#f3f4f6',
              color: trangThai === '' ? '#ffffff' : '#111827',
              borderRadius: 999,
              fontSize: 12,
            }}
          >
            Tat ca
          </button>
          <button
            type="button"
            className="admin-header-btn"
            onClick={() => setTrangThai('CHO_XU_LY_HOAN')}
            style={{
              padding: '4px 10px',
              backgroundColor: trangThai === 'CHO_XU_LY_HOAN' ? '#111827' : '#f3f4f6',
              color: trangThai === 'CHO_XU_LY_HOAN' ? '#ffffff' : '#111827',
              borderRadius: 999,
              fontSize: 12,
            }}
          >
            Cho xu ly hoan
          </button>
          <button
            type="button"
            className="admin-header-btn"
            onClick={() => setTrangThai('HOAN_DON')}
            style={{
              padding: '4px 10px',
              backgroundColor: trangThai === 'HOAN_DON' ? '#111827' : '#f3f4f6',
              color: trangThai === 'HOAN_DON' ? '#ffffff' : '#111827',
              borderRadius: 999,
              fontSize: 12,
            }}
          >
            Da hoan don
          </button>
        </div>

        {/* Khoảng ngày */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: '#6b7280' }}>Khoang ngay:</span>
          <input
            type="date"
            value={tuNgay}
            onChange={(e) => setTuNgay(e.target.value)}
            style={{
              padding: '4px 8px',
              borderRadius: 6,
              border: '1px solid #e5e7eb',
              fontSize: 12,
            }}
          />
          <span style={{ fontSize: 12 }}>den</span>
          <input
            type="date"
            value={denNgay}
            onChange={(e) => setDenNgay(e.target.value)}
            style={{
              padding: '4px 8px',
              borderRadius: 6,
              border: '1px solid #e5e7eb',
              fontSize: 12,
            }}
          />
          <button
            type="button"
            className="admin-header-btn"
            style={{ marginLeft: 'auto', backgroundColor: '#111827', color: '#ffffff' }}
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
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>San pham</th>
                <th style={{ textAlign: 'right', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>Tong tien</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>PT thanh toan</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>TT thanh toan</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>TT don hang</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>Ly do</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>Loi nhan admin</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>Ngay dat</th>
                <th style={{ textAlign: 'center', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>Thao tac</th>
              </tr>
            </thead>
            <tbody>
              {orders
                .filter((o) => ['CHO_XU_LY_HOAN', 'HOAN_DON'].includes(o.trangThaiDonHang))
                .filter((o) => !trangThai || o.trangThaiDonHang === trangThai)
                .map((o) => {
                  const coTheHoan = o.trangThaiDonHang === 'CHO_XU_LY_HOAN';
                  return (
                  <tr key={o.id}>
                    <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6' }}>{shortId(o.id)}</td>
                    <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6' }}>
                      {o.khachHang
                        ? `${o.khachHang.hoTen || ''} (${o.khachHang.email || ''})`
                        : '-'}
                    </td>
                    <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6', fontSize: 12 }}>
                      {o.muaHang || '-'}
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
                      {o.phuongThucThanhToan}
                    </td>
                    <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6' }}>
                      {o.trangThaiThanhToan}
                    </td>
                    <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '2px 8px',
                          borderRadius: 999,
                          fontSize: 11,
                          backgroundColor:
                            o.trangThaiDonHang === 'CHO_XU_LY_HOAN'
                              ? '#fef3c7' // vang nhat
                              : o.trangThaiDonHang === 'HOAN_DON'
                              ? '#fee2e2' // do nhat
                              : '#f3f4f6',
                          color:
                            o.trangThaiDonHang === 'CHO_XU_LY_HOAN'
                              ? '#92400e'
                              : o.trangThaiDonHang === 'HOAN_DON'
                              ? '#b91c1c'
                              : '#374151',
                        }}
                      >
                        {labelTrangThaiDonHang(o.trangThaiDonHang, o.trangThaiThanhToan)}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: '8px 10px',
                        borderBottom: '1px solid #f3f4f6',
                        fontSize: 12,
                        maxWidth: 220,
                        whiteSpace: 'normal',
                        wordBreak: 'break-word',
                      }}
                      title={o.lyDoHoan || o.lyDoHuy || ''}
                    >
                      {o.lyDoHoan || o.lyDoHuy || '-'}
                    </td>
                    <td
                      style={{
                        padding: '8px 10px',
                        borderBottom: '1px solid #f3f4f6',
                        fontSize: 12,
                        maxWidth: 260,
                        whiteSpace: 'normal',
                        wordBreak: 'break-word',
                      }}
                      title={o.loiNhanAdminHoan || ''}
                    >
                      {o.loiNhanAdminHoan || '-'}
                    </td>
                    <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6' }}>
                      {formatDate(o.ngayTao)}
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
                        style={{
                          backgroundColor: coTheHoan ? '#fee2e2' : '#e5e7eb',
                          color: coTheHoan ? '#b91c1c' : '#6b7280',
                          cursor: coTheHoan ? 'pointer' : 'default',
                        }}
                        disabled={!coTheHoan}
                        onClick={() => coTheHoan && openRefundModal(o)}
                      >
                        Hoan don
                      </button>
                    </td>
                  </tr>
                );
              })}
              {orders.filter((o) => ['CHO_XU_LY_HOAN', 'HOAN_DON'].includes(o.trangThaiDonHang)).length ===
                0 && (
                <tr>
                  <td
                    colSpan={11}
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

      {refundOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 70,
          }}
        >
          <div
            style={{
              backgroundColor: 'white',
              borderRadius: 12,
              padding: 20,
              width: '100%',
              maxWidth: 420,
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
              <div style={{ fontWeight: 600, fontSize: 16 }}>Xac nhan hoan don</div>
              <button
                type="button"
                onClick={() => {
                  setRefundOpen(false);
                  setRefundOrder(null);
                  setRefundReason('');
                  setRefundError('');
                }}
                style={{ border: 'none', background: 'transparent', fontSize: 18, cursor: 'pointer' }}
              >
                ×
              </button>
            </div>

            {refundOrder && (
              <div style={{ fontSize: 13, marginBottom: 10 }}>
                <div>
                  <span style={{ fontWeight: 600 }}>Ma don: </span>
                  <span>{shortId(refundOrder.id)}</span>
                </div>
                {refundOrder.khachHang && (
                  <div>
                    <span style={{ fontWeight: 600 }}>Khach hang: </span>
                    <span>
                      {refundOrder.khachHang.hoTen} ({refundOrder.khachHang.email})
                    </span>
                  </div>
                )}
                <div>
                  <span style={{ fontWeight: 600 }}>Tong tien: </span>
                  <span>{formatCurrency(refundOrder.tongTien)}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleConfirmRefund} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ fontSize: 13 }}>
                Ly do hoan cua khach:
                <textarea
                  rows={3}
                  value={(refundOrder && (refundOrder.lyDoHoan || '')) || ''}
                  readOnly
                  style={{
                    width: '100%',
                    marginTop: 4,
                    padding: '6px 8px',
                    borderRadius: 6,
                    border: '1px solid #e5e7eb',
                    fontSize: 13,
                    resize: 'vertical',
                    backgroundColor: '#f9fafb',
                  }}
                />
              </label>

              <label style={{ fontSize: 13 }}>
                Loi nhan admin gui cho khach (tuy chon):
                <textarea
                  rows={3}
                  value={adminMessage}
                  onChange={(e) => setAdminMessage(e.target.value)}
                  style={{
                    width: '100%',
                    marginTop: 4,
                    padding: '6px 8px',
                    borderRadius: 6,
                    border: '1px solid #e5e7eb',
                    fontSize: 13,
                    resize: 'vertical',
                  }}
                />
              </label>

              {refundError && (
                <div style={{ fontSize: 12, color: '#b91c1c' }}>{refundError}</div>
              )}

              <button
                type="submit"
                className="admin-header-btn"
                disabled={refundLoading}
                style={{
                  marginTop: 4,
                  backgroundColor: '#b91c1c',
                  color: 'white',
                  opacity: refundLoading ? 0.7 : 1,
                }}
              >
                {refundLoading ? 'Dang xu ly...' : 'Xac nhan hoan don'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
