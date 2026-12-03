import { useState, useEffect, useCallback } from 'react';
import { Bell, Menu } from 'lucide-react';

export default function Header({ isOpen, setIsOpen }) {
  const [adminName, setAdminName] = useState(
    () => localStorage.getItem('name') || 'Admin',
  );
  const [adminUsername, setAdminUsername] = useState(
    () => localStorage.getItem('usernameAdmin') || '',
  );

  const syncProfileFromServer = useCallback(async () => {
    const token = localStorage.getItem('tokenAdmin');
    if (!token) return;

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/users/admin/profile`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true',
            'Content-Type': 'application/json',
          },
        },
      );

      if (response.ok) {
        const resData = await response.json();
        const profile = resData?.data;
        if (profile) {
          const displayName = profile.name || profile.username || 'Admin';
          setAdminName(displayName);
          setAdminUsername(profile.username || '');
          localStorage.setItem('name', displayName);
          if (profile.username) {
            localStorage.setItem('usernameAdmin', profile.username);
          }
        }
      }
    } catch {
      // Gunakan fallback localStorage jika gagal
    }
  }, []);

  useEffect(() => {
    syncProfileFromServer();

    const handleProfileUpdated = (event) => {
      const detail = event?.detail;
      if (detail?.name || detail?.username) {
        const displayName = detail.name || detail.username || 'Admin';
        setAdminName(displayName);
        if (detail.username !== undefined) {
          setAdminUsername(detail.username || '');
        }
      } else {
        setAdminName(localStorage.getItem('name') || 'Admin');
        setAdminUsername(localStorage.getItem('usernameAdmin') || '');
      }
    };

    window.addEventListener('adminProfileUpdated', handleProfileUpdated);
    return () => {
      window.removeEventListener('adminProfileUpdated', handleProfileUpdated);
    };
  }, [syncProfileFromServer]);

  const initial = (adminName || 'A').charAt(0).toUpperCase();

  return (
    <header className="h-[70px] flex bg-white shadow-md items-center justify-between px-8 sticky top-0 z-10 glass">
      <div className="flex items-center gap-4">
        <button
          className="p-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors flex items-center justify-center"
          onClick={() => setIsOpen(!isOpen)}
        >
          <Menu size={24} />
        </button>
      </div>

      <div className="flex items-center gap-4">
        <button className="p-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors">
          <Bell size={20} />
        </button>

        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
          <div className="hidden sm:block text-right">
            <p className="text-xs font-extrabold text-slate-800 leading-tight">
              {adminName}
            </p>
            {adminUsername && (
              <p className="text-[11px] font-medium text-slate-500 leading-tight">
                @{adminUsername}
              </p>
            )}
          </div>
          <div className="w-9 h-9 rounded-full bg-brand text-white flex items-center justify-center font-semibold text-sm">
            {initial}
          </div>
        </div>
      </div>
    </header>
  );
}
