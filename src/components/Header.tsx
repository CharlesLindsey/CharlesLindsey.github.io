import { translations } from "../locales";
import { Globe, ShieldCheck, User } from "lucide-react";
import { UserProfile } from "../types";

interface HeaderProps {
  lang: 'zh' | 'en';
  setLang: (lang: 'zh' | 'en') => void;
  user: UserProfile | null;
  onChangeTab: (tab: string) => void;
  activeTab: string;
  onLogin?: () => void;
}

export default function Header({ lang, setLang, user, onChangeTab, activeTab, onLogin }: HeaderProps) {
  const t = translations[lang];

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-zinc-100 shadow-xs px-4 py-3" id="app-header">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        
        {/* Brand Logo & Slogan */}
        <div className="flex items-center gap-3 cursor-pointer select-none" onClick={() => onChangeTab("home")}>
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-700 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-emerald-200">
            <span className="font-bold text-lg leading-none">松</span>
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-emerald-800 tracking-tight flex items-center gap-1.5 font-sans">
              {t.appName}
            </h1>
            <p className="text-[10px] sm:text-xs text-zinc-500 leading-none mt-0.5">
              {t.appSubTitle}
            </p>
          </div>
        </div>

        {/* Action Widgets */}
        <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto justify-end">
          {/* NCU ID verification badge */}
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-100">
            <ShieldCheck className="h-4 w-4" />
            <span>{t.ncuVerification}</span>
          </div>

          {/* User profile toggle badge or Dark Google Sign-In Button */}
          {user ? (
            <div 
              onClick={() => onChangeTab("profile")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                activeTab === "profile" 
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200" 
                  : "bg-zinc-50 text-zinc-700 hover:bg-zinc-100 border border-zinc-200/60"
              }`}
            >
              <img 
                src={user.avatar} 
                alt={user.name} 
                className="h-5 w-5 rounded-full object-cover border border-emerald-500/30 font-sans"
                referrerPolicy="no-referrer"
              />
              <span className="text-xs font-semibold hidden sm:inline">{user.name}</span>
            </div>
          ) : (
            <button
              onClick={onLogin || (() => onChangeTab("profile"))}
              className="flex items-center gap-2 px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-950 text-white font-bold rounded-xl cursor-pointer transition-all active:scale-95 text-xs shadow-md border border-zinc-800"
            >
              <User className="h-4 w-4 text-zinc-350" />
              <span>{lang === 'zh' ? "Google 登入" : "Google Sign-In"}</span>
            </button>
          )}


          {/* Language Switch Dropdown / Toggle buttons */}
          <div className="flex items-center bg-zinc-100 p-0.5 rounded-lg border border-zinc-200/50">
            <button
              onClick={() => setLang('zh')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                lang === 'zh'
                  ? "bg-white text-emerald-800 shadow-xs font-semibold"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              繁中
            </button>
            <button
              onClick={() => setLang('en')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                lang === 'en'
                  ? "bg-white text-emerald-800 shadow-xs font-semibold"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              EN
            </button>
          </div>

        </div>

      </div>
    </header>
  );
}
