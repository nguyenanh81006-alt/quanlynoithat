import { useEffect, useRef, useState } from 'react';
import { API_BASE_URL } from '../config';

export function MessageTab() {
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState('');
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);

  const [loadingMessages, setLoadingMessages] = useState(false);
  const [messagesError, setMessagesError] = useState('');
  const [messages, setMessages] = useState([]);

  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);

  const messagesBoxRef = useRef(null);

  // loc: all | starred | unread
  const [filterType, setFilterType] = useState('all');
  // danh sach id cuoc chat da danh dau (star)
  const [starredIds, setStarredIds] = useState([]);
  // so tin nhan ma admin da xem toi da cho tung chat (de tinh so tin chua doc)
  const [lastSeenCounts, setLastSeenCounts] = useState({}); // { [chatId]: count }

  // tu khoa tim kiem ho ten / email
  const [searchTerm, setSearchTerm] = useState('');

  function formatDate(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '-';
    return d.toLocaleString('vi-VN');
  }

  async function fetchChats() {
    try {
      setLoadingList(true);
      setListError('');
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_BASE_URL}/admin/chat`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (!res.ok) {
        throw new Error(`Loi tai danh sach chat: ${res.status}`);
      }
      const data = await res.json();
      const list = Array.isArray(data) ? data : [];
      setChats(list);

      // khoi tao so tin nhan da xem tu backend (neu co)
      setLastSeenCounts((prev) => {
        const next = { ...prev };
        for (const c of list) {
          if (c.id) {
            const seen = typeof c.soTinNhanAdminDaXem === 'number'
              ? c.soTinNhanAdminDaXem
              : 0;
            // chi cap nhat neu chua co gia tri local, tranh mat thong tin sau khi admin vua mo chat
            if (next[c.id] == null) {
              next[c.id] = seen;
            }
          }
        }
        return next;
      });
    } catch (err) {
      setListError(err.message || 'Khong the tai danh sach chat');
    } finally {
      setLoadingList(false);
    }
  }

  async function fetchMessages(chat) {
    if (!chat) return;
    try {
      setSelectedChat(chat);
      setMessages([]);
      setMessagesError('');
      setLoadingMessages(true);
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_BASE_URL}/admin/chat/${chat.id}/tin-nhan`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || `Khong tai duoc tin nhan (${res.status})`);
      }
      const data = await res.json();
      setSelectedChat({
        id: data.id,
        trangThai: data.trangThai,
        khach: data.khach,
        nhanVien: data.nhanVien,
      });
      const tinNhanArr = Array.isArray(data.tinNhan) ? data.tinNhan : [];
      setMessages(tinNhanArr);

      // cap nhat so luong tin nhan da xem toi da cho chat nay
      setLastSeenCounts((prev) => ({
        ...prev,
        [data.id]: tinNhanArr.length,
      }));
    } catch (err) {
      setMessagesError(err.message || 'Khong the tai tin nhan');
    } finally {
      setLoadingMessages(false);
    }
  }

  async function handleSend() {
    if (!selectedChat || !replyText.trim()) return;
    try {
      setSending(true);
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_BASE_URL}/admin/chat/${selectedChat.id}/tin-nhan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ noiDung: replyText.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || `Gui tin nhan that bai (${res.status})`);
      }
      setReplyText('');

      // reload messages & list (soTinNhan, ngayCapNhat). fetchMessages se tu cap nhat lastSeenCounts
      await fetchMessages(selectedChat);
      await fetchChats();
    } catch (err) {
      alert(err.message || 'Khong the gui tin nhan');
    } finally {
      setSending(false);
    }
  }

  function toggleStar(chatId) {
    setStarredIds((prev) => {
      if (prev.includes(chatId)) {
        return prev.filter((id) => id !== chatId);
      }
      return [...prev, chatId];
    });
  }

  // helper: so tin nhan chua doc cho 1 chat
  function getUnreadCount(chat) {
    const total = chat.soTinNhan || 0;
    const seen = lastSeenCounts[chat.id] || 0;
    const diff = total - seen;
    return diff > 0 ? diff : 0;
  }

  // ap dung loc cho danh sach chat
  let visibleChats = chats;
  if (filterType === 'starred') {
    visibleChats = chats.filter((c) => starredIds.includes(c.id));
  } else if (filterType === 'unread') {
    visibleChats = chats.filter((c) => getUnreadCount(c) > 0);
  }

  // ap dung tim kiem ho ten / email
  if (searchTerm.trim()) {
    const kw = searchTerm.trim().toLowerCase();
    visibleChats = visibleChats.filter((c) => {
      const name = (c.khach?.hoTen || '').toLowerCase();
      const email = (c.khach?.email || '').toLowerCase();
      return name.includes(kw) || email.includes(kw);
    });
  }

  useEffect(() => {
    fetchChats();
  }, []);

  useEffect(() => {
    // Always show newest message (scroll to bottom)
    if (loadingMessages) return;
    const el = messagesBoxRef.current;
    if (!el) return;
    requestAnimationFrame(() => {
      el.scrollTop = el.scrollHeight;
    });
  }, [selectedChat?.id, loadingMessages, messages.length]);

  return (
    <div className="admin-grid-2" style={{ gap: 12 }}>
      {/* Danh sach chat */}
      <div className="admin-panel" style={{ maxHeight: 'calc(100vh - 140px)', display: 'flex', flexDirection: 'column' }}>
        <div className="admin-panel-title" style={{ marginBottom: 4 }}>
          Cuoc tro chuyen
        </div>
        {/* Tim kiem ho ten / email */}
        <input
          placeholder="Tim theo ho ten / email"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            width: '100%',
            marginBottom: 6,
            padding: '6px 8px',
            borderRadius: 6,
            border: '1px solid #e5e7eb',
            fontSize: 13,
          }}
        />
        {/* Loc: moi nhat (mac dinh), da danh dau, chua doc */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
          <button
            type="button"
            className="admin-header-btn"
            onClick={() => setFilterType('all')}
            style={{
              padding: '3px 10px',
              borderRadius: 999,
              fontSize: 12,
              backgroundColor: filterType === 'all' ? '#111827' : '#f3f4f6',
              color: filterType === 'all' ? '#ffffff' : '#111827',
            }}
          >
            Moi nhat
          </button>
          <button
            type="button"
            className="admin-header-btn"
            onClick={() => setFilterType('starred')}
            style={{
              padding: '3px 10px',
              borderRadius: 999,
              fontSize: 12,
              backgroundColor: filterType === 'starred' ? '#111827' : '#f3f4f6',
              color: filterType === 'starred' ? '#ffffff' : '#111827',
            }}
          >
            Da danh dau
          </button>
          <button
            type="button"
            className="admin-header-btn"
            onClick={() => setFilterType('unread')}
            style={{
              padding: '3px 10px',
              borderRadius: 999,
              fontSize: 12,
              backgroundColor: filterType === 'unread' ? '#111827' : '#f3f4f6',
              color: filterType === 'unread' ? '#ffffff' : '#111827',
            }}
          >
            Chua doc
          </button>
        </div>
        {loadingList && (
          <div className="admin-panel-placeholder">Dang tai danh sach chat...</div>
        )}
        {listError && !loadingList && (
          <div className="admin-panel-placeholder" style={{ color: '#b91c1c' }}>
            {listError}
          </div>
        )}
        {!loadingList && !listError && (
          <div style={{ overflowY: 'auto', flex: 1 }}>
            {visibleChats.length === 0 && (
              <div className="admin-panel-placeholder">Chua co cuoc tro chuyen nao.</div>
            )}
            {visibleChats.map((c) => {
              const unreadCount = getUnreadCount(c);
              const isUnread = unreadCount > 0;
              return (
              <button
                key={c.id}
                type="button"
                onClick={() => fetchMessages(c)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  border: 'none',
                  position: 'relative',
                  backgroundColor:
                    selectedChat?.id === c.id
                      ? '#e5f0ff'
                      : isUnread
                      ? '#fef2f2'
                      : 'transparent',
                  padding: '8px 10px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  marginBottom: 4,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>
                    {c.khach?.hoTen || 'Khach vo danh'}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStar(c.id);
                    }}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      cursor: 'pointer',
                      fontSize: 14,
                      color: starredIds.includes(c.id) ? '#eab308' : '#d1d5db',
                    }}
                    title={starredIds.includes(c.id) ? 'Bo danh dau' : 'Danh dau'}
                  >
                    ★
                  </button>
                </div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>
                  {c.khach?.email || '-'}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 2 }}>
                  <span style={{ fontSize: 11, color: '#6b7280' }}>
                    {c.trangThai === 'DANG_MO' ? 'Dang mo' : 'Da dong'}
                    {isUnread && ' • Chua doc'}
                    {!isUnread && c.soTinNhan > 0 && ' • Da nhan'}
                  </span>
                  <span style={{ fontSize: 11, color: '#9ca3af' }}>{formatDate(c.ngayCapNhat)}</span>
                </div>

                {/* Badge so tin nhan moi (chua xem), giong thong bao fb */}
                {isUnread && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 6,
                      right: 6,
                      minWidth: 20,
                      padding: '2px 6px',
                      borderRadius: 999,
                      border: '1px solid #f97316',
                      background:
                        'linear-gradient(135deg, rgba(248,113,113,0.95), rgba(234,179,8,0.95))',
                      color: '#ffffff',
                      fontSize: 11,
                      fontWeight: 700,
                      textAlign: 'center',
                      boxShadow: '0 2px 6px rgba(248,113,113,0.5)',
                    }}
                  >
                    {unreadCount}
                  </div>
                )}
              </button>
            );
            })}
          </div>
        )}
      </div>

      {/* Noi dung tin nhan */}
      <div className="admin-panel" style={{ maxHeight: 'calc(100vh - 140px)', display: 'flex', flexDirection: 'column' }}>
        <div className="admin-panel-title" style={{ marginBottom: 8 }}>
          Noi dung tin nhan
        </div>
        {!selectedChat && (
          <div className="admin-panel-placeholder">Chon 1 cuoc tro chuyen de xem chi tiet.</div>
        )}
        {selectedChat && (
          <>
            <div style={{ marginBottom: 8, fontSize: 13 }}>
              <div>
                <span style={{ fontWeight: 600 }}>Khach: </span>
                <span>{selectedChat.khach?.hoTen || 'Khach vo danh'}</span>
              </div>
              <div>
                <span style={{ fontWeight: 600 }}>Email: </span>
                <span>{selectedChat.khach?.email || '-'}</span>
              </div>
              <div>
                <span style={{ fontWeight: 600 }}>So dien thoai: </span>
                <span>{selectedChat.khach?.soDienThoai || '-'}</span>
              </div>
            </div>

            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '8px 4px',
                border: '1px solid #e5e7eb',
                borderRadius: 8,
                marginBottom: 8,
                backgroundColor: '#f9fafb',
              }}
              ref={messagesBoxRef}
            >
              {loadingMessages && (
                <div className="admin-panel-placeholder">Dang tai tin nhan...</div>
              )}
              {messagesError && !loadingMessages && (
                <div className="admin-panel-placeholder" style={{ color: '#b91c1c' }}>
                  {messagesError}
                </div>
              )}
              {!loadingMessages && !messagesError && messages.length === 0 && (
                <div className="admin-panel-placeholder">Chua co tin nhan nao.</div>
              )}
              {!loadingMessages && !messagesError &&
                messages.map((m, idx) => (
                  <div
                    key={idx}
                    style={{
                      marginBottom: 6,
                      display: 'flex',
                      justifyContent: m.vaiTro === 'ADMIN' ? 'flex-end' : 'flex-start',
                    }}
                  >
                    <div
                      style={{
                        maxWidth: '75%',
                        backgroundColor: m.vaiTro === 'ADMIN' ? '#1e40af' : '#ffffff',
                        color: m.vaiTro === 'ADMIN' ? '#ffffff' : '#111827',
                        padding: '6px 10px',
                        borderRadius: 12,
                        fontSize: 13,
                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                      }}
                    >
                      <div>{m.noiDung}</div>
                      <div style={{ fontSize: 10, marginTop: 2, opacity: 0.8 }}>
                        {formatDate(m.thoiGian)}
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            <div style={{ display: 'flex', gap: 6 }}>
              <textarea
                rows={2}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Nhap noi dung tra loi..."
                style={{
                  flex: 1,
                  resize: 'none',
                  padding: '6px 8px',
                  borderRadius: 8,
                  border: '1px solid #e5e7eb',
                  fontSize: 13,
                }}
              />
              <button
                type="button"
                className="admin-header-btn"
                disabled={sending || !replyText.trim()}
                onClick={handleSend}
                style={{
                  alignSelf: 'flex-end',
                  backgroundColor: '#111827',
                  color: '#ffffff',
                  opacity: sending || !replyText.trim() ? 0.7 : 1,
                }}
              >
                {sending ? 'Dang gui...' : 'Gui'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
