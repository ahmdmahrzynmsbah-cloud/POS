import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, FileText, Users, Package, Settings, LogOut, Bell, CheckCircle2, AlertTriangle, Info, X } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { useAppStore } from "@/src/store";

export default function TenantLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const tenant = useAppStore(state => state.tenant);
  const { notifications, markAsRead, markAllAsRead, removeNotification } = useAppStore();
  const companyName = tenant?.name || "الشركة";
  
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationsRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navItems = [
    { name: "الرئيسية", path: "/dashboard", icon: LayoutDashboard },
    { name: "الفواتير", path: "/invoices", icon: FileText },
    { name: "إدارة المخزون", path: "/inventory", icon: Package },
    { name: "العملاء", path: "/customers", icon: Users },
    { name: "الإعدادات", path: "/settings", icon: Settings },
  ];

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case 'error': return <X className="w-5 h-5 text-rose-500" />;
      default: return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 overflow-hidden" dir="rtl">
      {/* Sidebar */}
      <aside className="w-[260px] bg-slate-900 text-slate-300 flex flex-col shrink-0 border-l border-slate-800">
        <div className="p-6 mb-4">
          <div className="flex items-center gap-3">
            {tenant?.logo ? (
              <img src={tenant.logo} alt="Logo" className="w-10 h-10 rounded-lg object-cover bg-white" />
            ) : (
              <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-xl text-white shadow-lg">
                {companyName.charAt(0)}
              </div>
            )}
            <div className="font-bold text-xl text-white truncate" title={companyName}>{companyName}</div>
          </div>
          <div className="text-slate-400 text-xs mt-2 font-medium tracking-wide">نظام المحاسبة المتكامل</div>
        </div>
        <nav className="flex-1 px-4 py-4 flex flex-col gap-2 overflow-y-auto scrollbar-hide">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-4 px-4 py-3 rounded-xl transition-all font-medium",
                  isActive 
                    ? "bg-blue-600 text-white shadow-md shadow-blue-900/20" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "text-white" : "text-slate-400")} />
                {item.name}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto border-t border-slate-800 p-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center">
              <Users className="w-4 h-4 text-slate-300" />
            </div>
            <div className="text-sm font-medium text-white truncate" title={companyName}>{companyName}</div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-50 h-full overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shadow-sm shrink-0">
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-bold text-slate-800">
              {navItems.find((i) => location.pathname.startsWith(i.path))?.name || "الرئيسية"}
            </h1>
            <div className="bg-slate-100 rounded-lg p-1 gap-1 hidden md:flex">
              <Link 
                to="/invoices/new" 
                className={cn(
                  "px-4 py-1.5 rounded-md text-sm font-semibold transition-colors",
                  location.pathname.includes('/invoices') ? "bg-white shadow-sm text-slate-900" : "text-slate-500 hover:text-slate-700"
                )}
              >
                مبيعات
              </Link>
              <Link 
                to="/dashboard" 
                className={cn(
                  "px-4 py-1.5 rounded-md text-sm font-semibold transition-colors",
                  location.pathname === '/dashboard' ? "bg-white shadow-sm text-slate-900" : "text-slate-500 hover:text-slate-700"
                )}
              >
                إحصائيات
              </Link>
            </div>
          </div>
          <div className="flex items-center gap-4 text-slate-500">
            <div className="font-mono text-sm font-bold bg-slate-100 px-3 py-1.5 rounded hidden sm:block">
              {tenant?.currency || "SAR"}
            </div>
            
            {/* Notifications */}
            <div className="relative" ref={notificationsRef}>
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center hover:bg-slate-200 transition-colors relative"
              >
                <Bell className="w-5 h-5 text-slate-600" />
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 border-2 border-white rounded-full flex items-center justify-center text-[10px] font-bold text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute left-0 mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden flex flex-col max-h-[400px]">
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 shrink-0">
                    <h3 className="font-bold text-slate-800">الإشعارات</h3>
                    {unreadCount > 0 && (
                      <button 
                        onClick={markAllAsRead}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors"
                      >
                        تحديد الكل كمقروء
                      </button>
                    )}
                  </div>
                  <div className="flex-1 overflow-y-auto scrollbar-minimal">
                    {notifications.length > 0 ? (
                      <div className="divide-y divide-slate-50">
                        {notifications.map((notification) => (
                          <div 
                            key={notification.id} 
                            className={cn(
                              "p-4 transition-colors hover:bg-slate-50 relative group",
                              !notification.read ? "bg-blue-50/30" : "bg-white"
                            )}
                            onClick={() => !notification.read && markAsRead(notification.id)}
                          >
                            {!notification.read && (
                              <div className="absolute right-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                            )}
                            <div className="flex gap-3 items-start mr-3">
                              <div className="shrink-0 mt-0.5">
                                {getNotificationIcon(notification.type)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className={cn("text-sm font-bold text-slate-800 mb-1", !notification.read && "text-slate-900")}>
                                  {notification.title}
                                </p>
                                <p className="text-xs text-slate-500 leading-relaxed">
                                  {notification.message}
                                </p>
                                <p className="text-[10px] text-slate-400 mt-2 font-medium">
                                  {new Intl.DateTimeFormat('ar-SA', { 
                                    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                                  }).format(new Date(notification.date))}
                                </p>
                              </div>
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeNotification(notification.id);
                                }}
                                className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg shrink-0"
                                title="حذف"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-8 text-center flex flex-col items-center justify-center h-full">
                        <Bell className="w-8 h-8 text-slate-300 mb-3" />
                        <p className="text-sm font-medium text-slate-500">لا توجد إشعارات حالياً</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center hover:bg-slate-200 cursor-pointer transition-colors">
              <LogOut className="w-5 h-5" />
            </div>
          </div>
        </header>
        <div className="flex-1 p-6 overflow-auto scrollbar-minimal">
          {children}
        </div>
      </main>
    </div>
  );
}
