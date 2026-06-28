import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Users, Download, FileText, ArrowLeft, Cloud, LogIn, RefreshCw, CheckCircle, Database } from 'lucide-react';
import { Link } from 'react-router-dom';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User, signOut } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/drive');
provider.addScope('https://www.googleapis.com/auth/spreadsheets');

interface Registration {
  id: number;
  fullName: string;
  zaloPhone: string;
  email: string | null;
  synced: number;
  createdAt: string;
}

export default function AdminDashboard() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Auth & Sync State
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'success' | 'error'>('idle');
  const [settings, setSettings] = useState<{spreadsheetId?: string}>({});
  const [syncMessage, setSyncMessage] = useState('');

  useEffect(() => {
    fetchRegistrations();
    fetchSettings();
    
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      // Note: In a real app, getting the Google OAuth token on reload requires re-auth or server-side refresh tokens.
      // For this demo, we will require the user to click login again if they want to sync and token is lost from memory.
    });
    
    return () => unsubscribe();
  }, []);

  const fetchRegistrations = async () => {
    try {
      const res = await fetch('/api/registrations');
      if (res.ok) {
        const data = await res.json();
        setRegistrations(data);
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        setSettings(await res.json());
      }
    } catch (err) {
      console.error(err);
    }
  }

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setToken(credential.accessToken);
        // Send token to server
        await fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ accessToken: credential.accessToken })
        });
      }
    } catch (err) {
      console.error('Login failed:', err);
      alert('Đăng nhập thất bại.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleCreateAndSync = async () => {
    if (!token) return alert('Vui lòng đăng nhập Google trước.');
    
    setSyncStatus('syncing');
    try {
      // Setup Headers in Sheet if needed - optional, but let's just sync to the provided sheet
      // 1. Sync all unsynced records
      const syncRes = await fetch('/api/sync-all', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessToken: token })
      });
      if (!syncRes.ok) {
        const errorData = await syncRes.json().catch(() => ({}));
        throw new Error(errorData.error || 'Lỗi đồng bộ dữ liệu.');
      }
      
      const syncData = await syncRes.json();
      setSyncMessage(`Đã đồng bộ ${syncData.synced} bản ghi mới!`);
      setSyncStatus('success');
      fetchRegistrations(); // Refresh list
      
    } catch (err: any) {
      console.error(err);
      setSyncStatus('error');
      setSyncMessage(err.message || 'Có lỗi xảy ra.');
    }
  };

  const exportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      registrations.map(r => ({
        'Họ và Tên': r.fullName,
        'Số Zalo': r.zaloPhone,
        'Email': r.email || '',
        'Ngày Đăng Ký': new Date(r.createdAt).toLocaleString('vi-VN'),
        'Trạng thái đồng bộ': r.synced ? 'Đã lưu Google Sheet' : 'Chưa lưu'
      }))
    );
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Danh_Sach_Dang_Ky");
    XLSX.writeFile(workbook, "Danh_Sach_Hoc_Vien.xlsx");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Danh Sach Giao Vien Dang Ky", 14, 20);
    
    const tableColumn = ["STT", "Ho va Ten", "So Zalo", "Email", "Ngay Dang Ky"];
    const tableRows = registrations.map((r, i) => [
      i + 1,
      r.fullName,
      r.zaloPhone,
      r.email || '',
      new Date(r.createdAt).toLocaleString('vi-VN')
    ]);

    (doc as any).autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 30,
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235] }
    });

    doc.save("Danh_Sach_Hoc_Vien.pdf");
  };
  
  const unsyncedCount = registrations.filter(r => !r.synced).length;

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/" className="text-slate-500 hover:text-slate-900 bg-slate-100 p-2 rounded-lg transition-colors">
              <ArrowLeft size={20} />
            </Link>
            <h1 className="font-bold text-xl text-slate-800">Bảng Điều Khiển</h1>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={exportExcel}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <Download size={16} /> Excel
            </button>
            <button 
              onClick={exportPDF}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              <FileText size={16} /> PDF
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        
        {/* Google Sheets Sync Module */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="bg-emerald-100 p-3 rounded-xl text-emerald-600">
              <Cloud size={28} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-lg">Đồng bộ Google Sheets</h3>
              <p className="text-slate-500 text-sm">
                Tự động đẩy dữ liệu đăng ký mới lên Google Drive của bạn.
              </p>
              {settings.spreadsheetId && (
                <p className="text-xs text-emerald-600 mt-1 font-medium flex items-center gap-1">
                  <CheckCircle size={12} /> Đã liên kết Google Sheet
                </p>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {!user || !token ? (
              <button 
                onClick={handleLogin}
                disabled={isLoggingIn}
                className="flex items-center gap-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-5 py-2.5 rounded-lg text-sm font-bold shadow-sm transition-colors"
              >
                <LogIn size={18} /> {isLoggingIn ? 'Đang kết nối...' : 'Cấp quyền Google'}
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <div className="text-sm text-slate-600 hidden sm:block">
                  Xin chào, <strong>{user.displayName}</strong>
                </div>
                <button
                  onClick={handleCreateAndSync}
                  disabled={syncStatus === 'syncing' || unsyncedCount === 0}
                  className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white px-5 py-2.5 rounded-lg text-sm font-bold shadow-sm transition-colors"
                >
                  <RefreshCw size={18} className={syncStatus === 'syncing' ? 'animate-spin' : ''} />
                  {syncStatus === 'syncing' ? 'Đang đồng bộ...' : `Đồng bộ ${unsyncedCount} bản ghi mới`}
                </button>
              </div>
            )}
          </div>
        </div>
        
        {syncStatus === 'success' && (
           <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg flex items-center gap-2">
             <CheckCircle size={18} /> {syncMessage}
             {settings.spreadsheetId && (
                <a 
                  href={`https://docs.google.com/spreadsheets/d/${settings.spreadsheetId}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="ml-auto underline font-medium"
                >
                  Mở Google Sheet
                </a>
             )}
           </div>
        )}
        
        {syncStatus === 'error' && (
           <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
             Lỗi: {syncMessage}
           </div>
        )}

        {/* Registrations Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50">
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <Users size={18} className="text-blue-600" /> 
              Danh Sách Đăng Ký
            </h2>
            <div className="flex gap-2">
              <div className="text-sm text-slate-500 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-sm flex items-center gap-1">
                <Database size={14} /> Tổng: <strong className="text-slate-800">{registrations.length}</strong>
              </div>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-12 text-center text-slate-500">Đang tải dữ liệu...</div>
            ) : error ? (
              <div className="p-12 text-center text-red-500">{error}</div>
            ) : registrations.length === 0 ? (
              <div className="p-12 text-center text-slate-500">Chưa có lượt đăng ký nào.</div>
            ) : (
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 font-semibold">STT</th>
                    <th className="px-6 py-4 font-semibold">Họ và Tên</th>
                    <th className="px-6 py-4 font-semibold">Số Zalo</th>
                    <th className="px-6 py-4 font-semibold">Email</th>
                    <th className="px-6 py-4 font-semibold">Thời gian</th>
                    <th className="px-6 py-4 font-semibold text-center">Trạng thái Google Sheet</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {registrations.map((reg, idx) => (
                    <motion.tr 
                      key={reg.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: idx * 0.05 }}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4">{idx + 1}</td>
                      <td className="px-6 py-4 font-bold text-slate-800">{reg.fullName}</td>
                      <td className="px-6 py-4 font-mono">{reg.zaloPhone}</td>
                      <td className="px-6 py-4 text-slate-500">{reg.email || '-'}</td>
                      <td className="px-6 py-4 text-xs">{new Date(reg.createdAt).toLocaleString('vi-VN')}</td>
                      <td className="px-6 py-4 text-center">
                        {reg.synced ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                            <CheckCircle size={12} /> Đã lưu
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">
                            Chưa đồng bộ
                          </span>
                        )}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

