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

function OverviewTab() {
  return (
    <div>
      <div className="admin-cards-grid">
        <div className="admin-card">
          <div className="admin-card-title">Tong doanh thu</div>
          <div className="admin-card-value">0 đ</div>
        </div>
        <div className="admin-card">
          <div className="admin-card-title">Don hang</div>
          <div className="admin-card-value">0</div>
        </div>
        <div className="admin-card">
          <div className="admin-card-title">San pham</div>
          <div className="admin-card-value">0</div>
        </div>
        <div className="admin-card">
          <div className="admin-card-title">Khach hang</div>
          <div className="admin-card-value">0</div>
        </div>
      </div>

      <div className="admin-grid-2">
        <div className="admin-panel">
          <div className="admin-panel-title">Doanh thu 6 thang gan nhat</div>
          <div className="admin-panel-placeholder">Bieu do se hien thi o day</div>
        </div>
        <div className="admin-panel">
          <div className="admin-panel-title">Doanh thu theo danh muc</div>
          <div className="admin-panel-placeholder">Bieu do se hien thi o day</div>
        </div>
      </div>

      <div className="admin-grid-2" style={{ marginTop: 12 }}>
        <div className="admin-panel">
          <div className="admin-panel-title">Phan bo trang thai don hang</div>
          <div className="admin-panel-placeholder">Bieu do se hien thi o day</div>
        </div>
        <div className="admin-panel">
          <div className="admin-panel-title">Thong ke nhanh</div>
          <div className="admin-panel-placeholder">
            Don hang trung binh: 0 đ
            <br />Ti le hoan thanh: 0%
            <br />Don dang xu ly: 0 don
            <br />Dang giao hang: 0 don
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
