import React, { useEffect, useState } from 'react';
import { API_BASE_URL } from '../config.js';

export function ProductTab() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [products, setProducts] = useState([]);

  useEffect(() => {
    let active = true;
    async function fetchProducts() {
      try {
        setLoading(true);
        setError('');
        const res = await fetch(`${API_BASE_URL}/san-pham?trang=1&gioiHan=100`);
        if (!res.ok) {
          throw new Error(`Loi tai san pham: ${res.status}`);
        }
        const data = await res.json();
        if (!active) return;
        setProducts(data.danhSach || []);
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Khong the tai du lieu san pham');
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchProducts();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="admin-panel">
      <div className="admin-panel-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>Quan ly san pham</span>
        <button className="admin-header-btn" style={{ backgroundColor: '#111827', color: 'white' }}>
          + Them san pham
        </button>
      </div>
      {loading && <div className="admin-panel-placeholder">Dang tai danh sach san pham...</div>}
      {error && !loading && (
        <div className="admin-panel-placeholder" style={{ color: '#b91c1c' }}>
          {error}
        </div>
      )}
      {!loading && !error && (
        <div style={{ overflowX: 'auto', marginTop: 8 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ backgroundColor: '#f9fafb' }}>
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>Ten</th>
                <th style={{ textAlign: 'right', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>Gia</th>
                <th style={{ textAlign: 'left', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>Danh muc</th>
                <th style={{ textAlign: 'right', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>Ton kho</th>
                <th style={{ textAlign: 'center', padding: '8px 10px', borderBottom: '1px solid #e5e5e5' }}>Thao tac</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6' }}>{p.ten}</td>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6', textAlign: 'right' }}>
                    {p.gia?.toLocaleString('vi-VN')} đ
                  </td>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6' }}>
                    {p.danhMucTen || '-'}
                  </td>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6', textAlign: 'right' }}>
                    {p.tonKho ?? '-'}
                  </td>
                  <td style={{ padding: '8px 10px', borderBottom: '1px solid #f3f4f6', textAlign: 'center' }}>
                    <button className="admin-header-btn" style={{ marginRight: 4 }}>
                      Sua
                    </button>
                    <button className="admin-header-btn" style={{ backgroundColor: '#fee2e2', color: '#b91c1c' }}>
                      Xoa
                    </button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ padding: '10px', textAlign: 'center', fontSize: 12, color: '#9ca3af' }}>
                    Chua co san pham nao.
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
