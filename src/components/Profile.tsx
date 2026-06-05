import { useState } from "react";
import { translations } from "../locales";
import { UserProfile, Review, Product } from "../types";
import { 
  Star, ShieldCheck, Mail, LogIn, LogOut, 
  Users, ShieldAlert, ArrowUpRight, CheckCircle, GraduationCap, Heart, ShoppingBag,
  Eye, ClipboardList, Package
} from "lucide-react";
import { mockReviews } from "../mockData";

interface ProfileProps {
  lang: 'zh' | 'en';
  user: UserProfile | null;
  onLogin: () => void;
  onSignOut: () => void;
  registeredUsers: UserProfile[];
  onUpdateUserRole: (userId: string, newRole: 'admin' | 'student' | 'pending') => Promise<void>;
  products: Product[];
  onSelectProduct: (product: Product, allowDelete?: boolean) => void;
}

export default function Profile({ 
  lang, 
  user,
  onLogin,
  onSignOut,
  registeredUsers,
  onUpdateUserRole,
  products = [],
  onSelectProduct
}: ProfileProps) {
  const t = translations[lang];
  const [selectedUserToEdit, setSelectedUserToEdit] = useState<string | null>(null);
  const [roleToAssign, setRoleToAssign] = useState<'admin' | 'student' | 'pending'>('student');
  const [isSavingRole, setIsSavingRole] = useState<string | null>(null);

  const [activeSubTab, setActiveSubTab] = useState<'favorites' | 'listings' | 'purchases'>('favorites');

  const selfReviews: Review[] = mockReviews["小宇同學"] || [];

  // Determine current active display role
  const displayRole = user ? user.role : 'pending';

  // Calculate filtered lists
  const myFavorites = products.filter(p => p.isFavorite);
  const myListings = products.filter(p => user && (p.sellerId === user.uid || (p.seller && p.seller.email === user.email)));
  const myPurchases = products.filter(p => user && p.buyerId === user.uid);

  // Helper render for role badges
  const renderRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return (
          <span className="bg-red-50 text-red-700 text-[10px] font-extrabold px-2.5 py-1 rounded-full border border-red-200 flex items-center gap-1 shrink-0">
            <ShieldAlert className="h-3 w-3 text-red-650" />
            <span>{lang === 'zh' ? '系統管理者' : 'Platform Administrator'}</span>
          </span>
        );
      case 'student':
        return (
          <span className="bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-100 flex items-center gap-1 shrink-0">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>{lang === 'zh' ? '認證學生' : 'Verified Student'}</span>
          </span>
        );
      default:
        return (
          <span className="bg-zinc-100 text-zinc-600 text-[10px] font-medium px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0">
            <span>{lang === 'zh' ? '權限審核中' : 'Pending Authorization'}</span>
          </span>
        );
    }
  };

  // 1. Guest Screen
  if (!user) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center space-y-6 font-sans" id="guest-profile-view">
        <div className="h-16 w-16 bg-emerald-50 text-emerald-800 rounded-full flex items-center justify-center mx-auto shadow-sm">
          <GraduationCap className="h-8 w-8 text-emerald-700" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight">
            {lang === 'zh' ? "歡迎使用中大校園二手平台" : "Welcome to NCU Campus Second-hand Marketplace"}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 max-w-sm mx-auto leading-relaxed">
            {t.authRequiredTip}
          </p>
        </div>

        <button
          onClick={onLogin}
          className="mx-auto flex items-center justify-center gap-2 px-6 py-3 bg-zinc-900 hover:bg-zinc-950 text-white font-extrabold rounded-xl shadow-md border border-zinc-800 cursor-pointer text-xs sm:text-sm transition-all active:scale-95"
        >
          <LogIn className="h-4.5 w-4.5 text-zinc-300" />
          <span>{t.loginWithGoogle}</span>
        </button>
      </div>
    );
  }

  const handleUpdateRole = async (userId: string) => {
    setIsSavingRole(userId);
    try {
      await onUpdateUserRole(userId, roleToAssign);
      setSelectedUserToEdit(null);
      alert(`${t.roleUpdated} ${roleToAssign.toUpperCase()}`);
    } catch (err) {
      alert("儲存失敗: " + err);
    } finally {
      setIsSavingRole(null);
    }
  };

  return (
    <div className="space-y-6 md:space-y-8 py-4 font-sans" id="profile-pane">
      
      {/* Account Info card */}
      <div className="bg-white border border-zinc-100 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 shadow-xs relative">
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6 flex items-center gap-2">
          {/* Identity role flag */}
          {renderRoleBadge(displayRole)}

          <button
            onClick={onSignOut}
            className="p-1.5 rounded-full hover:bg-red-50 text-zinc-400 hover:text-red-650 cursor-pointer transition-colors"
            title={t.signOut}
          >
            <LogOut className="h-4.5 w-4.5" />
          </button>
        </div>

        <img
          src={user.avatar}
          alt={user.name}
          className="h-20 w-20 sm:h-24 sm:w-24 rounded-full object-cover border-4 border-emerald-50 shadow-md"
          referrerPolicy="no-referrer"
        />

        <div className="text-center sm:text-left space-y-2 flex-grow min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 justify-center sm:justify-start">
            <h2 className="text-2xl font-extrabold text-zinc-950 tracking-tight">{user.name}</h2>
            <span className="bg-zinc-100 text-zinc-650 text-[10px] px-2.5 py-0.5 rounded font-mono self-center sm:self-auto uppercase border border-zinc-200/50">
               NCU {user.studentId || "Guest"}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2 text-xs text-zinc-500 font-medium justify-center sm:justify-start">
            <span className="flex items-center gap-1 text-zinc-600">
              <Mail className="h-4 w-4" />
              <span>{user.email}</span>
            </span>
            <span className="hidden sm:inline text-zinc-300">|</span>
            <span className="flex items-center gap-1.5 text-amber-600 font-semibold bg-amber-50/50 px-2.5 py-0.5 rounded">
              <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
              <span>{user.rating.toFixed(1)} ({user.reviewsCount} {lang === 'zh' ? "評價" : "reviews"})</span>
            </span>
          </div>
        </div>
      </div>

      {/* ADMIN CONSOLE VIEW (管理者主控台) */}
      {displayRole === 'admin' && (
        <div className="bg-white border-2 border-red-100 rounded-3xl p-6 space-y-6 shadow-sm" id="admin-console">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="p-1 px-2.5 bg-red-50 rounded-lg text-red-800">
                  <Users className="h-4.5 w-4.5 shrink-0" />
                </span>
                <h3 className="text-base sm:text-lg font-black text-zinc-950 tracking-tight">{t.adminDashboard}</h3>
              </div>
              <p className="text-xs text-zinc-500 font-light">
                {t.userManagement} • <span>{t.activeUsersCount}: <strong className="text-emerald-700 font-bold">{registeredUsers.length}</strong></span>
              </p>
            </div>

            {/* Display Admin restricted warning */}
            {user.email !== 'momochiesakura@gmail.com' && (
              <div className="p-2 bg-amber-50 text-amber-800 text-[10px] rounded-lg border border-amber-200 max-w-xs font-semibold leading-normal">
                {lang === 'zh' ? "⚠️ 您正在使用開發者模擬權限。實體帳戶中僅 momochiesakura@gmail.com 可直接寫入規則。" : "⚠️ You are simulating Admin via sandbox. Live rules restrict write strictly to momochiesakura@gmail.com."}
              </div>
            )}
          </div>

          {/* User management list */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-600 border-collapse">
              <thead>
                <tr className="border-b border-zinc-100 text-zinc-400 font-bold">
                  <th className="py-2.5 px-3">{lang === 'zh' ? '使用者' : 'User'}</th>
                  <th className="py-2.5 px-3">{t.userEmail}</th>
                  <th className="py-2.5 px-3">{t.userRole}</th>
                  <th className="py-2.5 px-3 text-right">{t.assignRole}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50">
                {registeredUsers.map((u) => {
                  const isCurrentEditing = selectedUserToEdit === u.uid;
                  return (
                    <tr key={u.uid} className="hover:bg-zinc-50/50 transition-colors">
                      <td className="py-3 px-3 flex items-center gap-2">
                        <img src={u.avatar} className="h-8 w-8 rounded-full object-cover" alt="" referrerPolicy="no-referrer" />
                        <span className="font-bold text-zinc-900">{u.name}</span>
                      </td>
                      <td className="py-3 px-3 font-mono text-zinc-500">{u.email}</td>
                      <td className="py-3 px-3">
                        <span className="scale-90 origin-left inline-block">
                          {renderRoleBadge(u.role)}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        {isCurrentEditing ? (
                          <div className="flex items-center gap-2 justify-end">
                            <select
                              value={roleToAssign}
                              onChange={(e) => setRoleToAssign(e.target.value as any)}
                              className="bg-zinc-50 border border-zinc-200 rounded px-2 py-1 text-xs"
                            >
                              <option value="student">{lang === 'zh' ? '學生 (Student)' : 'Student'}</option>
                              <option value="admin">{lang === 'zh' ? '系統管理者 (Admin)' : 'Admin'}</option>
                            </select>
                            
                            <button
                              onClick={() => handleUpdateRole(u.uid)}
                              disabled={isSavingRole === u.uid}
                              className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold rounded cursor-pointer transition-all disabled:opacity-50"
                            >
                              {isSavingRole === u.uid ? "Saving..." : t.saveChange}
                            </button>
                            <button
                              onClick={() => setSelectedUserToEdit(null)}
                              className="text-zinc-400 hover:text-zinc-600 text-[11px] hover:underline"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setSelectedUserToEdit(u.uid);
                              const initialRole = (u.role === 'admin' || u.role === 'student') ? u.role : 'student';
                              setRoleToAssign(initialRole);
                            }}
                            className="px-3 py-1 border border-zinc-200 hover:border-zinc-300 rounded font-semibold hover:bg-zinc-50 text-[11px] text-zinc-700 cursor-pointer transition-all"
                          >
                            {lang === 'zh' ? '變更權限' : 'Change Role'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stats Counter grid cards */}
      <div className="grid grid-cols-3 gap-3" id="profile-stats">
        <div className="bg-white p-4 rounded-2xl border border-zinc-100 text-center shadow-xs">
          <span className="block text-2xl font-extrabold text-emerald-800 leading-none">
            {myListings.filter(p => p.status !== 'completed').length}
          </span>
          <span className="block text-[10px] sm:text-xs text-zinc-400 mt-1.5 font-medium">{t.activeListings}</span>
        </div>
        
        <div className="bg-white p-4 rounded-2xl border border-zinc-100 text-center shadow-xs">
          <span className="block text-2xl font-extrabold text-emerald-800 leading-none">
            {myListings.filter(p => p.status === 'completed').length}
          </span>
          <span className="block text-[10px] sm:text-xs text-zinc-400 mt-1.5 font-medium">{t.itemsSold}</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-zinc-100 text-center shadow-xs">
          <span className="block text-2xl font-extrabold text-emerald-800 leading-none">
            {myFavorites.length}
          </span>
          <span className="block text-[10px] sm:text-xs text-zinc-400 mt-1.5 font-medium">{t.itemsCollected}</span>
        </div>
      </div>
      {/* Dynamic Sub-tab lists sections for User collections */}
      <div className="space-y-5 bg-white border border-zinc-100 rounded-3xl p-5 sm:p-6 shadow-xs" id="user-collections-section">
        {/* Sub-tab selection bar */}
        <div className="flex border-b border-zinc-150">
          <button
            onClick={() => setActiveSubTab('favorites')}
            className={`flex-1 pb-3 border-b-2 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeSubTab === 'favorites' 
                ? 'border-emerald-700 text-emerald-800 font-extrabold' 
                : 'border-transparent text-zinc-400 hover:text-zinc-600'
            }`}
          >
            <Heart className={`h-4 w-4 ${activeSubTab === 'favorites' ? 'fill-rose-450 text-rose-500' : ''}`} />
            <span>{lang === 'zh' ? '我的收藏' : 'My Favorites'}</span>
            <span className="px-1.5 py-0.5 rounded-full bg-zinc-100 text-[10px] font-mono text-zinc-500 font-semibold">{myFavorites.length}</span>
          </button>

          <button
            onClick={() => setActiveSubTab('listings')}
            className={`flex-1 pb-3 border-b-2 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeSubTab === 'listings' 
                ? 'border-emerald-700 text-emerald-800 font-extrabold' 
                : 'border-transparent text-zinc-400 hover:text-zinc-600'
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            <span>{lang === 'zh' ? '我的商品' : 'My Listings'}</span>
            <span className="px-1.5 py-0.5 rounded-full bg-zinc-100 text-[10px] font-mono text-zinc-500 font-semibold">{myListings.length}</span>
          </button>

          <button
            onClick={() => setActiveSubTab('purchases')}
            className={`flex-1 pb-3 border-b-2 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeSubTab === 'purchases' 
                ? 'border-emerald-700 text-emerald-800 font-extrabold' 
                : 'border-transparent text-zinc-400 hover:text-zinc-600'
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>{lang === 'zh' ? '購入紀錄' : 'My Purchased'}</span>
            <span className="px-1.5 py-0.5 rounded-full bg-zinc-100 text-[10px] font-mono text-zinc-500 font-semibold">{myPurchases.length}</span>
          </button>
        </div>

        {/* Selected tab content panel */}
        <div className="pt-2">
          {activeSubTab === 'favorites' && (
            <div className="space-y-4">
              {myFavorites.length === 0 ? (
                <div className="p-8 text-center bg-zinc-50/50 rounded-2xl border border-zinc-100 flex flex-col items-center justify-center gap-2 text-zinc-400 py-10">
                  <Heart className="h-8 w-8 text-zinc-300 stroke-[1.5]" />
                  <p className="text-xs font-bold text-zinc-500">{lang === 'zh' ? '目前沒有收藏的商品' : 'No favorited products yet'}</p>
                  <p className="text-[10px] text-zinc-450 max-w-xs">{lang === 'zh' ? '逛逛首頁時，按下商品愛心可以將其收藏至您的專屬清單裡喔！' : 'Click the heart button on listing cards to bookmark items you love!'}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {myFavorites.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => onSelectProduct(p)}
                      className="bg-white rounded-2xl overflow-hidden border border-zinc-150 shadow-xs hover:shadow-md cursor-pointer group flex flex-col justify-between transition-all hover:-translate-y-0.5 duration-200"
                    >
                      <div className="relative aspect-square bg-zinc-50">
                        <img
                          src={p.images[0]}
                          alt={p.title}
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                          referrerPolicy="no-referrer"
                        />
                        <span className="absolute top-2 left-2 bg-zinc-900/80 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                          {t[`cond_${p.condition}`]}
                        </span>
                        {p.status === 'completed' && (
                          <span className="absolute top-2 right-2 bg-emerald-700 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                            {lang === 'zh' ? '已售出' : 'Sold Out'}
                          </span>
                        )}
                      </div>
                      <div className="p-3.5 space-y-1.5 flex-grow flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-center text-[9px] text-zinc-400 font-mono">
                            <span>{p.category}</span>
                            <span>{p.time}</span>
                          </div>
                          <h5 className="text-xs font-bold text-zinc-900 group-hover:text-emerald-800 transition-colors line-clamp-1">
                            {p.title}
                          </h5>
                        </div>
                        <div className="pt-2 border-t border-zinc-100 flex items-center justify-between">
                          <span className="text-xs font-extrabold text-emerald-800">
                            {p.price === 0 ? (lang === 'zh' ? "免費贈送" : "Free") : `NT$ ${p.price}`}
                          </span>
                          <span className="text-[10px] text-zinc-400 font-mono">
                            {p.location.split(" ")[0]}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeSubTab === 'listings' && (
            <div className="space-y-4">
              {myListings.length === 0 ? (
                <div className="p-8 text-center bg-zinc-50/50 rounded-2xl border border-zinc-100 flex flex-col items-center justify-center gap-2 text-zinc-400 py-10">
                  <Package className="h-8 w-8 text-zinc-300 stroke-[1.5]" />
                  <p className="text-xs font-bold text-zinc-500">{lang === 'zh' ? '目前沒有刊登的商品' : 'No active listings'}</p>
                  <p className="text-[10px] text-zinc-450 max-w-xs">{lang === 'zh' ? '點擊主選單的「發布商品」，即可免費上架您的物品給全中大校友！' : 'Click the publish button in the bottom bar to list your offline goods for free!'}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {myListings.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => onSelectProduct(p, true)}
                      className="bg-white rounded-2xl overflow-hidden border border-zinc-150 shadow-xs hover:shadow-md cursor-pointer group flex flex-col justify-between transition-all hover:-translate-y-0.5 duration-200"
                    >
                      <div className="relative aspect-square bg-zinc-50">
                        <img
                          src={p.images[0]}
                          alt={p.title}
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                          referrerPolicy="no-referrer"
                        />
                        <span className="absolute top-2 left-2 bg-zinc-900/80 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                          {t[`cond_${p.condition}`]}
                        </span>
                        
                        <span className={`absolute top-2 right-2 text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs ${
                          p.status === 'completed' 
                            ? 'bg-emerald-700 text-white' 
                            : 'bg-amber-500 text-white animate-pulse'
                        }`}>
                          {p.status === 'completed' 
                            ? (lang === 'zh' ? "已售出" : "Sold Out") 
                            : (lang === 'zh' ? "販售中" : "On Sale")
                          }
                        </span>
                      </div>
                      <div className="p-3.5 space-y-1.5 flex-grow flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-center text-[9px] text-zinc-400 font-mono">
                            <span>{p.category}</span>
                            <span>{p.time}</span>
                          </div>
                          <h5 className="text-xs font-bold text-zinc-900 group-hover:text-emerald-800 transition-colors line-clamp-1">
                            {p.title}
                          </h5>
                        </div>
                        <div className="pt-2 border-t border-zinc-100 flex items-center justify-between">
                          <span className="text-xs font-extrabold text-emerald-800">
                            {p.price === 0 ? (lang === 'zh' ? "免費贈送" : "Free") : `NT$ ${p.price}`}
                          </span>
                          <span className="text-[10px] text-zinc-400 font-mono">
                            {p.location.split(" ")[0]}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeSubTab === 'purchases' && (
            <div className="space-y-4">
              {myPurchases.length === 0 ? (
                <div className="p-8 text-center bg-zinc-50/50 rounded-2xl border border-zinc-100 flex flex-col items-center justify-center gap-2 text-zinc-400 py-10">
                  <ShoppingBag className="h-8 w-8 text-zinc-300 stroke-[1.5]" />
                  <p className="text-xs font-bold text-zinc-500">{lang === 'zh' ? '目前沒有購買成交紀錄' : 'No purchases logged'}</p>
                  <p className="text-[10px] text-zinc-450 max-w-xs">{lang === 'zh' ? '在商品詳情頁點擊「立即購買」並完成交易後，即可在此檢視您的購買紀錄！' : 'Click "Buy Now" on active item detail pages to register and view your purchases here.'}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {myPurchases.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => onSelectProduct(p)}
                      className="bg-white rounded-2xl overflow-hidden border border-zinc-150 shadow-xs hover:shadow-md cursor-pointer group flex flex-col justify-between transition-all hover:-translate-y-0.5 duration-200"
                    >
                      <div className="relative aspect-square bg-zinc-50">
                        <img
                          src={p.images[0]}
                          alt={p.title}
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                          referrerPolicy="no-referrer"
                        />
                        <span className="absolute top-2 left-2 bg-zinc-900/80 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                          {t[`cond_${p.condition}`]}
                        </span>
                        
                        <span className="absolute top-2 right-2 bg-emerald-700 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs flex items-center gap-0.5">
                          <CheckCircle className="h-2.5 w-2.5" />
                          <span>{lang === 'zh' ? "購入成功" : "Purchased"}</span>
                        </span>
                      </div>
                      <div className="p-3.5 space-y-1.5 flex-grow flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-center text-[9px] text-zinc-400 font-mono">
                            <span>{p.category}</span>
                            <span>{p.time}</span>
                          </div>
                          <h5 className="text-xs font-bold text-zinc-900 group-hover:text-emerald-800 transition-colors line-clamp-1">
                            {p.title}
                          </h5>
                        </div>
                        <div className="pt-2 border-t border-zinc-100 flex items-center justify-between">
                          <span className="text-xs font-extrabold text-emerald-800">
                            {p.price === 0 ? (lang === 'zh' ? "免費贈送" : "Free") : `NT$ ${p.price}`}
                          </span>
                          <span className="text-[10px] text-zinc-500 font-semibold font-sans">
                            {lang === 'zh' ? `賣家: ${p.seller.name}` : `Seller: ${p.seller.name}`}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Recaptured lists: Reviews Received */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-150 pb-2">
          <h4 className="text-sm font-bold text-zinc-900 tracking-tight">{t.reviewsLog}</h4>
          <span className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer">
            {t.viewAllReviews}
          </span>
        </div>

        {/* List the seller rating feedbacks */}
        <div className="space-y-4">
          {selfReviews.map((rev) => (
            <div key={rev.id} className="bg-white p-4 rounded-2xl border border-zinc-100 space-y-2.5 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <img src={rev.avatar} className="h-6 w-6 rounded-full object-cover" alt="" referrerPolicy="no-referrer" />
                  <span className="text-xs font-bold text-zinc-800">{rev.reviewer}</span>
                </div>
                <span className="text-[10px] text-zinc-400 font-mono">{rev.date}</span>
              </div>

              {/* Star Rating display list */}
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3 w-3 ${
                      i < rev.rating
                        ? "text-amber-400 fill-amber-400"
                        : "text-zinc-200"
                    }`}
                  />
                ))}
              </div>

              <p className="text-xs text-zinc-500 leading-normal">
                {rev.comment}
              </p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
