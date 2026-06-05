import { translations } from "../locales";
import { Product, ConditionType } from "../types";
import { BookOpen, Laptop, ShoppingBag, Joystick, Heart, Sparkles, Flame, Eye, ArrowRight, Shield, Zap, HeartHandshake } from "lucide-react";
import { motion } from "motion/react";

interface HomeProps {
  lang: 'zh' | 'en';
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onNavigateToTab: (tabName: string, categoryName?: string) => void;
}

export default function Home({ lang, products, onSelectProduct, onNavigateToTab }: HomeProps) {
  const t = translations[lang];

  // Map category strings to lucide icons
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "書籍教材":
      case "Books & Textbooks":
        return <BookOpen className="h-5 w-5 text-emerald-600" />;
      case "3C 電子":
      case "3C Electronics":
        return <Laptop className="h-5 w-5 text-emerald-600" />;
      case "生活用品":
      case "Daily Essentials":
        return <ShoppingBag className="h-5 w-5 text-emerald-600" />;
      default:
        return <Joystick className="h-5 w-5 text-emerald-600" />;
    }
  };

  const getConditionStyle = (cond: ConditionType) => {
    switch (cond) {
      case "new":
        return "bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-sm";
      case "like_new":
        return "bg-indigo-100 text-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded-sm";
      case "good":
        return "bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-sm";
      default:
        return "bg-zinc-100 text-zinc-800 text-[10px] font-bold px-2 py-0.5 rounded-sm";
    }
  };

  // Quick categories navigation
  const categoriesList = [
    { key: "書籍教材", translated: t.cat_books, icon: <BookOpen className="h-6 w-6 text-emerald-700" /> },
    { key: "3C 電子", translated: t.cat_electronics, icon: <Laptop className="h-6 w-6 text-emerald-700" /> },
    { key: "生活用品", translated: t.cat_lifestyle, icon: <ShoppingBag className="h-6 w-6 text-emerald-700" /> },
    { key: "運動休閒", translated: t.cat_sports, icon: <Joystick className="h-6 w-6 text-emerald-700" /> },
  ];

  const featured = products.slice(0, 3);

  return (
    <div className="space-y-6 md:space-y-8 py-4 font-sans" id="home-view-container">
      
      {/* Search Proxy Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-emerald-950 text-white shadow-xl px-6 py-10 sm:px-12 sm:py-14 border border-emerald-800/40">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-yellow-500/5 rounded-full blur-3xl -ml-24 -mb-24 pointer-events-none"></div>
        
        <div className="relative max-w-lg space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-900/80 border border-emerald-700/50 rounded-full text-xs text-emerald-300 font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI powered classification</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
            {t.bannerQuote}
          </h2>
          <p className="text-sm text-emerald-100/80 leading-relaxed font-light">
            {lang === 'zh'
              ? "提供安全、快速、便利的二手交易體驗，讓每一件物品發揮價值，校園二手交易生活更美好！"
              : "Experience safe, quick and convenient secondhand trading to extend the value of your items, making NCU campus life better."}
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={() => onNavigateToTab("category")}
              className="px-6 py-3 rounded-xl bg-amber-400 text-amber-950 font-bold hover:bg-amber-300 shadow-md flex items-center justify-center gap-2 transition-transform active:scale-95"
            >
              <span>{t.exploreNow}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Decorative Mascot / Graphic */}
        <div className="absolute right-8 bottom-4 lg:bottom-8 hidden md:block w-72 h-44 border border-white/10 rounded-2xl bg-white/5 backdrop-blur-md p-4 shadow-2xl">
          <div className="flex justify-between items-center pb-2 border-b border-white/10">
            <span className="text-xs font-mono tracking-wider text-emerald-300">松果信用 verified</span>
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
          </div>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-white/60">NCU 認證二手書籍</span>
              <span className="font-bold text-amber-300">98%+</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/60">{lang === 'zh' ? "中大誠信成交率" : "Trusted Deal Rate"}</span>
              <span className="font-bold text-emerald-400">99.2%</span>
            </div>
            <div className="mt-4 pt-2 border-t border-white/5 text-[10px] text-white/40 flex justify-between items-center">
              <span>National Central University</span>
              <span>100% Secure</span>
            </div>
          </div>
        </div>
      </div>

      {/* Trust & Safe Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="platform-pillars">
        <div className="bg-white p-5 rounded-2xl border border-zinc-100 flex items-start gap-4 shadow-xs">
          <div className="p-3 bg-emerald-50 rounded-xl">
            <Shield className="h-6 w-6 text-emerald-700" />
          </div>
          <div>
            <h3 className="font-bold text-zinc-950 text-sm sm:text-base">{t.ncuVerification}</h3>
            <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
              {lang === 'zh' ? "嚴格校友與學生郵件認證，不對校外人士開放，杜絕劣質詐騙。" : "Only verified NCU students and personnel can trade, avoiding off-campus scammers."}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-zinc-100 flex items-start gap-4 shadow-xs">
          <div className="p-3 bg-indigo-50 rounded-xl">
            <HeartHandshake className="h-6 w-6 text-indigo-600" />
          </div>
          <div>
            <h3 className="font-bold text-zinc-950 text-sm sm:text-base">{t.safetyGuarantee}</h3>
            <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
              {lang === 'zh' ? "校內熱點安全面交，真實學生評價與誠信計分，保障每一次交易。" : "Campus-based face-to-face handoffs, validated student score review system."}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-zinc-100 flex items-start gap-4 shadow-xs">
          <div className="p-3 bg-amber-50 rounded-xl">
            <Zap className="h-6 w-6 text-amber-600" />
          </div>
          <div>
            <h3 className="font-bold text-zinc-950 text-sm sm:text-base">{t.ecoFriendly}</h3>
            <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
              {lang === 'zh' ? "上架快速，即時私訊聯絡，省修物流、省包裝、面對面即交即用最省心。" : "List tools or books in seconds, message peers in real-time, and hand off instantly on campus."}
            </p>
          </div>
        </div>
      </div>

      {/* Categories Quick Nav */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight flex items-center gap-2">
            <span>{t.category}</span>
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {categoriesList.map((category) => (
            <div
              key={category.key}
              onClick={() => onNavigateToTab("category", category.key)}
              className="bg-white hover:bg-emerald-50/40 p-4 rounded-xl border border-zinc-200/50 flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-all hover:border-emerald-200 hover:shadow-xs group"
            >
              <div className="p-3 bg-emerald-50/50 rounded-full group-hover:bg-emerald-100 transition-colors">
                {category.icon}
              </div>
              <span className="text-xs font-semibold text-zinc-700 group-hover:text-emerald-900">
                {category.translated}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Hot Recommendations Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight flex items-center gap-1.5">
            <Flame className="h-5 w-5 text-amber-500 fill-amber-500" />
            <span>{t.hotRecommendations}</span>
          </h3>
          <button
            onClick={() => onNavigateToTab("category")}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-950 flex items-center gap-1"
          >
            <span>{t.seeAll}</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {featured.map((product) => (
            <motion.div
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              onClick={() => onSelectProduct(product)}
              key={product.id}
              className="bg-white rounded-2xl overflow-hidden border border-zinc-150 shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div className="relative aspect-square bg-zinc-50 overflow-hidden">
                <img
                  src={product.images[0]}
                  alt={product.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
                
                {/* Condition & Status badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                  <span className={`${getConditionStyle(product.condition)} rounded-full shadow-xs px-2.5 py-1`}>
                    {t[`cond_${product.condition}`]}
                  </span>
                </div>

                <div className="absolute bottom-3 right-3 shrink-0">
                  <span className="bg-black/60 text-white backdrop-blur-xs text-[10px] font-semibold px-2.5 py-1 rounded-full">
                    {product.location.split(" ")[0]}
                  </span>
                </div>
              </div>

              {/* Card info */}
              <div className="p-4 space-y-2 flex-grow flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center text-[10px] text-zinc-400 font-mono">
                    <span>{product.category}</span>
                    <span>{product.time}</span>
                  </div>
                  <h4 className="text-sm font-bold text-zinc-900 group-hover:text-emerald-800 transition-colors mt-1 line-clamp-1">
                    {product.title}
                  </h4>
                  <p className="text-zinc-500 text-xs line-clamp-2 mt-1 leading-relaxed">
                    {product.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-zinc-100 flex items-center justify-between mt-2">
                  <span className="text-base font-extrabold text-emerald-700">
                    {product.price === 0 ? (lang === 'zh' ? "免費贈送" : "Free") : `NT$ ${product.price}`}
                  </span>
                  
                  {/* Views / Favorites stats count */}
                  <div className="flex items-center gap-2.5 text-[10px] text-zinc-400 font-mono">
                    <span className="flex items-center gap-0.5">
                      <Eye className="h-3 w-3" />
                      {product.views}
                    </span>
                    <span className="flex items-center gap-0.5">
                      <Heart className="h-3 w-3 text-rose-400 shrink-0" />
                      {product.likes}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

    </div>
  );
}
