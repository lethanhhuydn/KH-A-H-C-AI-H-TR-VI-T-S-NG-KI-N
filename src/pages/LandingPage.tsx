import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, CheckCircle, Gift, User, Phone, ArrowRight, MessageCircle, Mail, Sparkles, Calendar, Clock, PlayCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const schedule = [
  {
    session: 1,
    title: 'Tổng quan chung về viết sáng kiến & Giới thiệu AI',
    details: [
      'Cung cấp kiến thức cơ bản và nâng cao về viết sáng kiến chuyên nghiệp.',
      'Giới thiệu bot hỗ trợ viết sáng kiến TỰ ĐỘNG.',
      'Hướng dẫn sử dụng bot để hỗ trợ viết SK.'
    ],
    gift: 'Tặng quà bot viết SKKN'
  },
  {
    session: 2,
    title: 'Sử dụng AI để đặt tên đề tài & lập kế hoạch',
    details: [
      'Hướng dẫn sử dụng AI để gợi ý tên đề tài SIÊU HAY, KHÔNG TRÙNG LẶP.',
      'Cách sử dụng AI tạo khung viết sáng kiến.',
      'Lập kế hoạch nghiên cứu, viết phần mở đầu.'
    ]
  },
  {
    session: 3,
    title: 'Sử dụng AI lập phiếu khảo sát và xử lý số liệu',
    details: [
      'Hướng dẫn sử dụng AI để tạo phiếu khảo sát ĐÚNG, KHOA HỌC.',
      'Cách xử lý số liệu từ phiếu khảo sát bằng công cụ AI.'
    ]
  },
  {
    session: 4,
    title: 'Sử dụng AI viết nội dung chính, giải pháp và kết luận',
    details: [
      'Sử dụng AI để vẽ quy trình và viết nội dung chính của sáng kiến CÓ TÍNH MỚI, SÁNG TẠO, THỜI SỰ, THỰC TIỄN.',
      'Tìm giải pháp và viết kết luận thông qua AI.'
    ],
    gift: 'Tặng AI Bot sáng tạo sơ đồ quy trình'
  },
  {
    session: 5,
    title: 'Báo cáo sản phẩm, kiểm tra đạo văn, góp ý',
    details: [
      'Làm báo cáo CHUYÊN NGHIỆP SK đã hoàn thành.',
      'Hướng dẫn sử dụng công cụ kiểm tra đạo văn.',
      'Nhận góp ý và hoàn thiện sản phẩm.'
    ]
  }
];

export default function LandingPage() {
  const [formData, setFormData] = useState({ fullName: '', zaloPhone: '', email: '' });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.zaloPhone) return;

    setStatus('submitting');
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        setStatus('success');
        setFormData({ fullName: '', zaloPhone: '', email: '' });
      } else {
        setStatus('error');
      }
    } catch (error) {
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-700 flex flex-col selection:bg-blue-200 selection:text-blue-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-blue-600 p-1.5 rounded-md text-white">
              <BookOpen size={18} strokeWidth={2} />
            </div>
            <span className="font-display font-bold text-lg text-slate-900 tracking-tight">
              AI Sáng Kiến
            </span>
          </div>
          <div className="flex items-center gap-4">
             <a href="tel:0983027581" className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">
              <Phone size={14} /> 0983 027 581
            </a>
            <a href="#register" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors text-sm flex items-center gap-1.5 shadow-sm">
              Đăng ký ngay
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-6 w-full flex flex-col lg:flex-row gap-6">
        
        {/* Left Column: Hero & Schedule */}
        <div className="flex-1 flex flex-col gap-6">
          
          {/* Hero Section */}
          <section className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 shadow-sm relative overflow-hidden">
             <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full blur-3xl -mr-20 -mt-20 opacity-70 pointer-events-none"></div>
             
             <div className="relative z-10">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 font-medium text-xs mb-4 border border-blue-100">
                  <Sparkles size={12} />
                  <span>Khóa học chuyên biệt dành cho Giáo viên</span>
                </div>
                
                <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-900 leading-tight mb-4 tracking-tight">
                  Ứng dụng AI để viết <br className="hidden md:block" />
                  <span className="text-blue-600">Sáng Kiến Kinh Nghiệm</span>
                </h1>
                
                <p className="text-base text-slate-600 mb-6 leading-relaxed max-w-xl">
                  Khóa học thực chiến giúp bạn ứng dụng Trí tuệ Nhân tạo vào việc lập dàn ý, khảo sát và hoàn thiện sáng kiến kinh nghiệm một cách chuyên nghiệp.
                </p>
                
                <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-slate-700">
                  <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-md border border-slate-200">
                    <CheckCircle className="text-blue-500" size={14} />
                    <span>5 Buổi thực chiến</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-md border border-slate-200">
                    <Calendar className="text-blue-500" size={14} />
                    <span>19h45 T5, CN</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-md border border-slate-200">
                    <User className="text-blue-500" size={14} />
                    <span>PGS.TS Lê Thanh Huy</span>
                  </div>
                </div>
             </div>
          </section>

          {/* Schedule Section */}
          <section className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 shadow-sm flex-1">
            <h2 className="font-display text-xl font-bold text-slate-900 mb-6 tracking-tight flex items-center gap-2">
              <Calendar size={20} className="text-blue-600" />
              Lộ Trình Đào Tạo
            </h2>
            
            <div className="grid gap-4 sm:grid-cols-2">
              {schedule.map((item, index) => (
                <div 
                  key={index}
                  className="bg-slate-50 rounded-xl p-4 border border-slate-200 flex flex-col"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-7 h-7 bg-blue-100 text-blue-700 rounded flex items-center justify-center font-bold text-sm">
                      {item.session}
                    </div>
                    <h3 className="font-bold text-sm text-slate-900 leading-tight line-clamp-2">
                      {item.title}
                    </h3>
                  </div>
                  
                  <ul className="space-y-2 mb-3 flex-grow">
                    {item.details.map((detail, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-slate-600">
                        <div className="mt-1 shrink-0">
                          <div className="w-1 h-1 rounded-full bg-blue-400 mt-1" />
                        </div>
                        <span className="text-xs leading-relaxed">{detail}</span>
                      </li>
                    ))}
                  </ul>
                  
                  {item.gift && (
                    <div className="mt-auto bg-blue-50/50 border border-blue-100 rounded-md p-2 flex items-start gap-1.5">
                      <Gift size={12} className="text-blue-600 shrink-0 mt-0.5" />
                      <div className="text-[11px] font-medium text-blue-800 leading-tight">
                        Quà tặng: {item.gift}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

        </div>

        {/* Right Column: Registration Form */}
        <div id="register" className="w-full lg:w-[400px] xl:w-[420px] flex-shrink-0">
           <div className="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden sticky top-24">
             {/* Form Header */}
             <div className="bg-blue-600 p-6 text-white text-center">
               <h2 className="font-display text-xl font-bold mb-1">Đăng Ký Khóa Học</h2>
               <p className="text-blue-100 text-xs">
                 Điền thông tin để giữ chỗ. Chúng tôi sẽ liên hệ hướng dẫn bạn.
               </p>
             </div>
             
             {/* Form Body */}
             <div className="p-6">
                {status === 'success' ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }} 
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center text-center py-6"
                  >
                    <div className="w-14 h-14 bg-green-50 text-green-600 rounded-full flex items-center justify-center mb-4 border border-green-200">
                      <CheckCircle size={28} strokeWidth={2} />
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 mb-2">Đăng ký thành công!</h3>
                    <p className="text-slate-500 text-sm mb-6">
                      Cảm ơn bạn. Ban tổ chức sẽ sớm liên hệ qua Zalo/Email.
                    </p>
                    <button 
                      onClick={() => setStatus('idle')}
                      className="text-blue-600 font-medium text-sm hover:text-blue-700 transition-colors"
                    >
                      Đăng ký thêm người khác
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label htmlFor="fullName" className="block text-[11px] font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">
                        Họ và Tên <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="fullName"
                        required
                        value={formData.fullName}
                        onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                        className="block w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
                        placeholder="Nhập họ và tên..."
                      />
                    </div>

                    <div>
                      <label htmlFor="zaloPhone" className="block text-[11px] font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">
                        Số Zalo <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        id="zaloPhone"
                        required
                        value={formData.zaloPhone}
                        onChange={(e) => setFormData({...formData, zaloPhone: e.target.value})}
                        className="block w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
                        placeholder="Nhập số Zalo..."
                      />
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-[11px] font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">
                        Email <span className="text-slate-400 font-normal normal-case">(Tùy chọn)</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="block w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
                        placeholder="Nhập email..."
                      />
                    </div>

                    {status === 'error' && (
                      <div className="p-2 bg-red-50 border border-red-100 rounded-md text-red-600 text-[11px] flex items-center gap-1.5">
                        <CheckCircle size={12} className="rotate-45" /> Có lỗi xảy ra, vui lòng thử lại sau.
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-md transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2 mt-2 shadow-sm text-sm"
                    >
                      {status === 'submitting' ? 'Đang xử lý...' : 'Xác nhận đăng ký'}
                    </button>
                  </form>
                )}

                <div className="mt-5 pt-4 border-t border-slate-100">
                  <a 
                    href="https://zalo.me/g/dhaowtgyflqbd3ad5cvm" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 font-medium py-2 px-4 rounded-md flex items-center justify-center gap-1.5 transition-colors w-full text-xs"
                  >
                    <MessageCircle size={14} /> 
                    Vào nhóm Zalo lớp học
                  </a>
                </div>
             </div>
           </div>
        </div>

      </main>
      
      {/* Footer */}
      <footer className="bg-white text-slate-500 py-6 text-[11px] border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="flex items-center gap-1.5">
            <BookOpen size={14} className="text-slate-400" />
            <span className="font-display font-bold text-slate-700 text-xs">AI Sáng Kiến</span>
          </div>
          
          <p>© 2026 Bản quyền thuộc về khóa học AI Sáng Kiến.</p>
          
          <div className="flex items-center gap-4">
            <Link to="/admin" className="hover:text-blue-600 transition-colors">Quản trị viên</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

