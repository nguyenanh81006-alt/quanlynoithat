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
  const [phuongThuc, setPhuongThuc] = useState('');
  const [trangThaiThanhToan, setTrangThaiThanhToan] = useState('');
  const [danhMucId, setDanhMucId] = useState('');
  const [danhMucs, setDanhMucs] = useState([]);
  const [viewingOrder, setViewingOrder] = useState(null); // chi tiet don hang dang xem
  const [viewingLoading, setViewingLoading] = useState(false);
  const [viewingError, setViewingError] = useState('');

  async function fetchOrders() {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('adminToken');
      const params = new URLSearchParams();
      // Backend danhSachDonHang ho tro query tuKhoa de tim theo ma don + thong tin khach
      if (soHoaDon.trim()) params.set('tuKhoa', soHoaDon.trim());
      if (kieuThoiGian) params.set('kieuThoiGian', kieuThoiGian);
      if (tuNgay) params.set('tuNgay', tuNgay);
      if (denNgay) params.set('denNgay', denNgay);
      if (phuongThuc) params.set('phuongThuc', phuongThuc);
      if (trangThaiThanhToan) params.set('trangThaiThanhToan', trangThaiThanhToan);
      if (danhMucId) params.set('danhMucId', danhMucId);

      const res = await fetch(
        `${API_BASE_URL}/admin/don-hang${params.toString() ? `?${params.toString()}` : ''}`,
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

  async function openViewOrder(orderId) {
    if (!orderId) return;
    setViewingOrder(null);
    setViewingError('');
    setViewingLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_BASE_URL}/admin/don-hang/${orderId}`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || `Khong lay duoc chi tiet don hang (${res.status})`);
      }
      setViewingOrder(data);
    } catch (err) {
      setViewingError(err.message || 'Khong the tai chi tiet don hang');
    } finally {
      setViewingLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tai danh sach danh muc de loc
  useEffect(() => {
    async function fetchDanhMucs() {
      try {
        const token = localStorage.getItem('adminToken');
        const res = await fetch(`${API_BASE_URL}/admin/danh-muc`, {
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });
        const data = await res.json().catch(() => []);
        if (Array.isArray(data)) setDanhMucs(data);
      } catch (e) {
        // bo qua loi, khong can hien thong bao
      }
    }
    fetchDanhMucs();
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

  function labelTrangThaiDonHang(v) {
    switch (v) {
      case 'CHO_XAC_NHAN':
        return 'Cho xu ly';
      case 'DA_XAC_NHAN':
        return 'Dang xu ly';
      case 'DANG_GIAO':
        return 'Dang giao';
      case 'DA_GIAO_CHO_XAC_NHAN':
        return 'Cho xac nhan';
      case 'THANH_CONG':
        return 'Thanh cong';
      case 'HUY':
        return 'Da huy';
      case 'HOAN_DON':
        return 'Hoan don';
      default:
        return v || '-';
    }
  }

  async function handleUpdateTrangThai(order, nextStatus) {
    if (!order || !nextStatus) return;

    let confirmText = '';
    if (order.trangThaiDonHang === 'CHO_XAC_NHAN' && nextStatus === 'DA_XAC_NHAN') {
      confirmText = 'Chuyen don sang trang thai DANG XU LY?';
    } else if (order.trangThaiDonHang === 'DA_XAC_NHAN' && nextStatus === 'DANG_GIAO') {
      confirmText = 'Chuyen don sang trang thai DANG GIAO?';
    } else if (
      order.trangThaiDonHang === 'DANG_GIAO' &&
      nextStatus === 'DA_GIAO_CHO_XAC_NHAN'
    ) {
      confirmText = 'Xac nhan da giao hang cho don nay (cho khach xac nhan)?';
    }

    if (confirmText && !window.confirm(confirmText)) return;

    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_BASE_URL}/admin/don-hang/${order.id}/trang-thai`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ trangThai: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || `Cap nhat trang thai that bai (${res.status})`);
      }
      // reload danh sach don hang
      await fetchOrders();
    } catch (err) {
      alert(err.message || 'Khong the cap nhat trang thai don hang');
    }
  }

  return (
    <div className="admin-panel">
      <div className="admin-panel-title" style={{ marginBottom: 8 }}>
        Quan ly don hang / hoa don
      </div>

      {/* Bộ lọc */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 8 }}>
        <input
          placeholder="Tim theo email / so dien thoai / ho ten khach hang"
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

        {/* Loc theo danh muc / phuong thuc thanh toan / trang thai thanh toan */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <select
            value={danhMucId}
            onChange={(e) => setDanhMucId(e.target.value)}
            style={{
              padding: '4px 8px',
              borderRadius: 6,
              border: '1px solid #e5e7eb',
              fontSize: 12,
              minWidth: 160,
            }}
          >
            <option value="">Tat ca danh muc</option>
            {danhMucs.map((dm) => (
              <option key={dm.id} value={dm.id}>
                {dm.ten}
              </option>
            ))}
          </select>

          <select
            value={phuongThuc}
            onChange={(e) => setPhuongThuc(e.target.value)}
            style={{
              padding: '4px 8px',
              borderRadius: 6,
              border: '1px solid #e5e7eb',
              fontSize: 12,
              minWidth: 130,
            }}
          >
            <option value="">PT thanh toan (tat ca)</option>
            <option value="COD">COD</option>
            <option value="VISA">VISA</option>
          </select>

          <select
            value={trangThaiThanhToan}
            onChange={(e) => setTrangThaiThanhToan(e.target.value)}
            style={{
              padding: '4px 8px',
              borderRadius: 6,
              border: '1px solid #e5e7eb',
              fontSize: 12,
              minWidth: 150,
            }}
          >
            <option value="">TT thanh toan (tat ca)</option>
            <option value="CHUA_THANH_TOAN">Chua thanh toan</option>
            <option value="DA_THANH_TOAN">Da thanh toan</option>
            <option value="DA_HOAN_TIEN">Da hoan tien</option>
          </select>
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
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>So dien thoai</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>Mua hang</th>
                <th style={{ textAlign: 'right', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>Tong tien</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>PT thanh toan</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>TT thanh toan</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>TT don hang</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>Ngay dat</th>
                <th style={{ textAlign: 'center', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>Thao tac</th>
              </tr>
            </thead>
            <tbody>
              {orders
                .filter((o) => !['CHO_XU_LY_HOAN', 'HOAN_DON'].includes(o.trangThaiDonHang))
                .map((o) => (
                <tr key={o.id}>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6' }}>
                    {o.id ? `...${String(o.id).slice(-4)}` : '-'}
                  </td>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid ' + '#f3f4f6' }}>
                    {o.khachHang
                      ? `${o.khachHang.hoTen || ''} (${o.khachHang.email || ''})`
                      : '-'}
                  </td>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6' }}>
                    {o.khachHang?.soDienThoai || '-'}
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
                    {o.phuongThucThanhToan || '-'}
                  </td>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6' }}>
                    {o.trangThaiThanhToan || '-'}
                  </td>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '2px 8px',
                        borderRadius: 999,
                        fontSize: 11,
                        backgroundColor:
                          o.trangThaiDonHang === 'THANH_CONG'
                            ? '#dcfce7'
                            : o.trangThaiDonHang === 'DANG_GIAO'
                            ? '#dbeafe'
                            : o.trangThaiDonHang === 'DA_GIAO_CHO_XAC_NHAN'
                            ? '#fef3c7'
                            : o.trangThaiDonHang === 'CHO_XAC_NHAN'
                            ? '#f3f4f6'
                            : o.trangThaiDonHang === 'DA_XAC_NHAN'
                            ? '#e0f2fe'
                            : ['HUY', 'HOAN_DON'].includes(o.trangThaiDonHang)
                            ? '#fee2e2'
                            : '#f3f4f6',
                        color:
                          o.trangThaiDonHang === 'THANH_CONG'
                            ? '#166534'
                            : o.trangThaiDonHang === 'DANG_GIAO'
                            ? '#1d4ed8'
                            : o.trangThaiDonHang === 'DA_GIAO_CHO_XAC_NHAN'
                            ? '#92400e'
                            : o.trangThaiDonHang === 'DA_XAC_NHAN'
                            ? '#075985'
                            : ['HUY', 'HOAN_DON'].includes(o.trangThaiDonHang)
                            ? '#b91c1c'
                            : '#374151',
                      }}
                    >
                      {labelTrangThaiDonHang(o.trangThaiDonHang)}
                    </span>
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
                      style={{ marginRight: 4 }}
                      onClick={() => openViewOrder(o.id)}
                    >
                      Xem
                    </button>

                    {o.trangThaiDonHang === 'CHO_XAC_NHAN' && (
                      <button
                        className="admin-header-btn"
                        style={{ marginRight: 4, backgroundColor: '#111827', color: '#ffffff' }}
                        onClick={() => handleUpdateTrangThai(o, 'DA_XAC_NHAN')}
                      >
                        Xu ly
                      </button>
                    )}
                    {o.trangThaiDonHang === 'DA_XAC_NHAN' && (
                      <button
                        className="admin-header-btn"
                        style={{ marginRight: 4, backgroundColor: '#1d4ed8', color: '#ffffff' }}
                        onClick={() => handleUpdateTrangThai(o, 'DANG_GIAO')}
                      >
                        Giao hang
                      </button>
                    )}
                    {o.trangThaiDonHang === 'DANG_GIAO' && (
                      <button
                        className="admin-header-btn"
                        style={{ marginRight: 4, backgroundColor: '#92400e', color: '#ffffff' }}
                        onClick={() => handleUpdateTrangThai(o, 'DA_GIAO_CHO_XAC_NHAN')}
                      >
                        Da giao
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {orders.filter((o) => !['CHO_XU_LY_HOAN', 'HOAN_DON'].includes(o.trangThaiDonHang)).length ===
                0 && (
                <tr>
                  <td
                    colSpan={10}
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

      {/* Modal xem chi tiet don hang */}
      {viewingOrder && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 50,
          }}
        >
          <div
            style={{
              width: 'min(800px, 96vw)',
              maxHeight: '90vh',
              backgroundColor: '#ffffff',
              borderRadius: 12,
              padding: 20,
              boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontWeight: 600, fontSize: 16 }}>Chi tiet don hang</div>
              <button
                type="button"
                className="admin-header-btn"
                onClick={() => setViewingOrder(null)}
              >
                Dong
              </button>
            </div>

            {viewingLoading && (
              <div style={{ fontSize: 13, color: '#6b7280' }}>Dang tai chi tiet don hang...</div>
            )}
            {viewingError && !viewingLoading && (
              <div style={{ fontSize: 13, color: '#b91c1c' }}>{viewingError}</div>
            )}

            {!viewingLoading && !viewingError && viewingOrder && (
              <>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 12,
                    fontSize: 13,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 11, color: '#6b7280' }}>Ma don</div>
                    <div style={{ fontWeight: 500 }}>{viewingOrder.id}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: '#6b7280' }}>Khach hang</div>
                    <div>
                      {viewingOrder.khachHang
                        ? `${viewingOrder.khachHang.hoTen || ''} (${viewingOrder.khachHang.email || ''} - ${
                            viewingOrder.khachHang.soDienThoai || ''
                          })`
                        : '-'}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: '#6b7280' }}>Dia chi giao hang</div>
                    <div>{viewingOrder.diaChiGiaoHang || '-'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: '#6b7280' }}>Ngay dat</div>
                    <div>{formatDate(viewingOrder.ngayTao)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: '#6b7280' }}>PT thanh toan</div>
                    <div>{viewingOrder.phuongThucThanhToan || '-'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: '#6b7280' }}>Tong tien</div>
                    <div>{formatCurrency(viewingOrder.tongTien)}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: '#6b7280' }}>TT don hang</div>
                    <div>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '2px 8px',
                          borderRadius: 999,
                          fontSize: 11,
                          backgroundColor:
                            viewingOrder.trangThaiDonHang === 'THANH_CONG'
                              ? '#dcfce7'
                              : viewingOrder.trangThaiDonHang === 'DANG_GIAO'
                              ? '#dbeafe'
                              : viewingOrder.trangThaiDonHang === 'DA_GIAO_CHO_XAC_NHAN'
                              ? '#fef3c7'
                              : viewingOrder.trangThaiDonHang === 'CHO_XAC_NHAN'
                              ? '#f3f4f6'
                              : viewingOrder.trangThaiDonHang === 'DA_XAC_NHAN'
                              ? '#e0f2fe'
                              : ['HUY', 'HOAN_DON'].includes(viewingOrder.trangThaiDonHang)
                              ? '#fee2e2'
                              : '#f3f4f6',
                          color:
                            viewingOrder.trangThaiDonHang === 'THANH_CONG'
                              ? '#166534'
                              : viewingOrder.trangThaiDonHang === 'DANG_GIAO'
                              ? '#1d4ed8'
                              : viewingOrder.trangThaiDonHang === 'DA_GIAO_CHO_XAC_NHAN'
                              ? '#92400e'
                              : viewingOrder.trangThaiDonHang === 'DA_XAC_NHAN'
                              ? '#075985'
                              : ['HUY', 'HOAN_DON'].includes(viewingOrder.trangThaiDonHang)
                              ? '#b91c1c'
                              : '#374151',
                        }}
                      >
                        {labelTrangThaiDonHang(viewingOrder.trangThaiDonHang)}
                      </span>
                    </div>
                  </div>
                </div>

                {viewingOrder.ghiChu && (
                  <div style={{ fontSize: 13 }}>
                    <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 2 }}>Ghi chu</div>
                    <div
                      style={{
                        padding: 8,
                        backgroundColor: '#f9fafb',
                        borderRadius: 6,
                        whiteSpace: 'pre-wrap',
                      }}
                    >
                      {viewingOrder.ghiChu}
                    </div>
                  </div>
                )}

                {(viewingOrder.lyDoHuy || viewingOrder.lyDoHoan) && (
                  <div style={{ fontSize: 13 }}>
                    <div
                      style={{
                        fontSize: 11,
                        color: ['HUY', 'HOAN_DON'].includes(viewingOrder.trangThaiDonHang)
                          ? '#b91c1c'
                          : '#6b7280',
                        marginBottom: 2,
                      }}
                    >
                      {viewingOrder.trangThaiDonHang === 'HUY' ? 'Ly do huy' : 'Ly do hoan don'}
                    </div>
                    <div
                      style={{
                        padding: 8,
                        backgroundColor: '#fef2f2',
                        borderRadius: 6,
                        whiteSpace: 'pre-wrap',
                        color: '#b91c1c',
                      }}
                    >
                      {viewingOrder.trangThaiDonHang === 'HUY'
                        ? viewingOrder.lyDoHuy || viewingOrder.lyDoHoan
                        : viewingOrder.lyDoHoan || viewingOrder.lyDoHuy}
                    </div>
                  </div>
                )}

                <div style={{ marginTop: 8 }}>
                  <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 6 }}>San pham</div>
                  <div style={{ maxHeight: '260px', overflowY: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f9fafb' }}>
                          <th
                            style={{
                              textAlign: 'left',
                              padding: '6px 8px',
                              borderBottom: '1px solid #e5e7eb',
                            }}
                          >
                            San pham
                          </th>
                          <th
                            style={{
                              textAlign: 'center',
                              padding: '6px 8px',
                              borderBottom: '1px solid #e5e7eb',
                              width: 70,
                            }}
                          >
                            So luong
                          </th>
                          <th
                            style={{
                              textAlign: 'right',
                              padding: '6px 8px',
                              borderBottom: '1px solid #e5e7eb',
                              width: 110,
                            }}
                          >
                            Don gia
                          </th>
                          <th
                            style={{
                              textAlign: 'right',
                              padding: '6px 8px',
                              borderBottom: '1px solid #e5e7eb',
                              width: 120,
                            }}
                          >
                            Thanh tien
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {(viewingOrder.items || []).map((it) => (
                          <tr key={it.sanPhamId}>
                            <td style={{ padding: '6px 8px', borderBottom: '1px solid #f3f4f6' }}>
                              {it.tenSanPham || it.sanPhamId}
                            </td>
                            <td
                              style={{
                                padding: '6px 8px',
                                borderBottom: '1px solid #f3f4f6',
                                textAlign: 'center',
                              }}
                            >
                              {it.soLuong}
                            </td>
                            <td
                              style={{
                                padding: '6px 8px',
                                borderBottom: '1px solid #f3f4f6',
                                textAlign: 'right',
                              }}
                            >
                              {formatCurrency(it.donGia)}
                            </td>
                            <td
                              style={{
                                padding: '6px 8px',
                                borderBottom: '1px solid #f3f4f6',
                                textAlign: 'right',
                              }}
                            >
                              {formatCurrency(it.donGia * it.soLuong)}
                            </td>
                          </tr>
                        ))}
                        {(!viewingOrder.items || viewingOrder.items.length === 0) && (
                          <tr>
                            <td
                              colSpan={4}
                              style={{
                                padding: '8px',
                                textAlign: 'center',
                                fontSize: 12,
                                color: '#9ca3af',
                              }}
                            >
                              Khong co san pham nao trong don hang.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
