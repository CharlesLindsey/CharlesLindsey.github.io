import { useState, useMemo } from "react";
import { translations } from "../locales";
import { Product, ConditionType } from "../types";
import { Search, SlidersHorizontal, BookOpen, Laptop, ShoppingBag, Dumbbell, ShieldAlert, Heart, Eye } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface BrowseProps {
  lang: 'zh' | 'en';
  products: Product[];
  onSelectProduct: (product: Product) => void;
  selectedCategoryFilter: string | null;
  setSelectedCategoryFilter: (categoryName: string | null) => void;
}

export default function Browse({
  lang,
  products,
  onSelectProduct,
  selectedCategoryFilter,
  setSelectedCategoryFilter,
}: BrowseProps) {
  const t = translations[lang];

  // Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [priceMax, setPriceMax] = useState(5000);
  const [selectedConditions, setSelectedConditions] = useState<ConditionType[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<"newest" | "price_asc" | "price_desc" | "popular">("newest");

  // Toggle condition filter
  const handleToggleCondition = (cond: ConditionType) => {
    if (selectedConditions.includes(cond)) {
      setSelectedConditions(selectedConditions.filter((c) => c !== cond));
    } else {
      setSelectedConditions([...selectedConditions, cond]);
    }
  };

  // Toggle location filter
  const handleToggleLocation = (loc: string) => {
    if (selectedLocations.includes(loc)) {
      setSelectedLocations(selectedLocations.filter((l) => l !== loc));
    } else {
      setSelectedLocations([...selectedLocations, loc]);
    }
  };

  // Reset filters
  const handleResetFilters = () => {
    setPriceMax(5000);
    setSelectedConditions([]);
    setSelectedLocations([]);
  };

  // Categories definition
  const categories = [
    { key: "all", translated: t.cat_all },
    { key: "書籍教材", translated: t.cat_books },
    { key: "3C 電子", translated: t.cat_electronics },
    { key: "生活用品", translated: t.cat_lifestyle },
    { key: "運動休閒", translated: t.cat_sports },
    { key: "美妝保養", translated: t.cat_beauty },
    { key: "傢俱家電", translated: t.cat_furniture },
    { key: "票券轉讓", translated: t.cat_tickets },
    { key: "其他分類", translated: t.cat_others },
  ];

  // Locations definition
  const locations = [
    { key: "工程四館附近", translated: t.loc_eng4 },
    { key: "男/女宿舍區", translated: t.loc_dorm },
    { key: "總圖書館前", translated: t.loc_library },
    { key: "行政大樓中庭", translated: t.loc_main },
    { key: "百花川松濤", translated: t.loc_river },
    { key: "志希館前", translated: t.loc_chihhsi },
    { key: "校內其他地點", translated: t.loc_any },
  ];

  // Filtered & sorted products computation
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Search text filter
        if (searchQuery.trim() !== "") {
          const query = searchQuery.toLowerCase();
          const matchTitle = p.title.toLowerCase().includes(query);
          const matchDesc = p.description.toLowerCase().includes(query);
          const matchCat = p.category.toLowerCase().includes(query);
          const matchLoc = p.location.toLowerCase().includes(query);
          if (!matchTitle && !matchDesc && !matchCat && !matchLoc) {
            return false;
          }
        }

        // Category filter
        if (selectedCategoryFilter && selectedCategoryFilter !== "all" && p.category !== selectedCategoryFilter) {
          // Fallback check: string matches or language translation matches
          if (p.category !== selectedCategoryFilter) return false;
        }

        // Price filter
        if (p.price > priceMax) return false;

        // Conditions filter
        if (selectedConditions.length > 0 && !selectedConditions.includes(p.condition)) return false;

        // Locations filter
        if (selectedLocations.length > 0) {
          const matchSomeLoc = selectedLocations.some((locKey) => p.location.includes(locKey.split(" ")[0]));
          if (!matchSomeLoc) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "newest") {
          // Simply sort by id descending for demo/mock ordering
          return b.id.localeCompare(a.id);
        }
        if (sortBy === "price_asc") {
          return a.price - b.price;
        }
        if (sortBy === "price_desc") {
          return b.price - a.price;
        }
        if (sortBy === "popular") {
          return b.views - a.views;
        }
        return 0;
      });
  }, [products, searchQuery, selectedCategoryFilter, priceMax, selectedConditions, selectedLocations, sortBy]);

  return (
    <div className="py-4 space-y-6 font-sans" id="browse-wrapper">
      
      {/* Upper search & filter controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-grow">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            placeholder={t.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white hover:bg-zinc-50 focus:bg-white border border-zinc-200 focus:border-emerald-500 rounded-xl text-sm text-zinc-900 shadow-sm outline-none transition-colors"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Active Filter Trigger */}
          <button
            onClick={() => setIsFilterOpen(true)}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold cursor-pointer transition-all ${
              selectedConditions.length > 0 || selectedLocations.length > 0 || priceMax < 5000
                ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                : "bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>{t.filter}</span>
            {(selectedConditions.length + selectedLocations.length + (priceMax < 5000 ? 1 : 0)) > 0 && (
              <span className="h-5 w-5 bg-emerald-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold">
                {selectedConditions.length + selectedLocations.length + (priceMax < 5000 ? 1 : 0)}
              </span>
            )}
          </button>

          {/* Sort Selector */}
          <select
            value={sortBy}
            onChange={(e: any) => setSortBy(e.target.value)}
            className="px-4 py-3 rounded-xl bg-white border border-zinc-200 focus:border-emerald-500 text-sm font-semibold text-zinc-700 select-none outline-none cursor-pointer"
          >
            <option value="newest">{t.sort_newest}</option>
            <option value="price_asc">{t.sort_price_low_high}</option>
            <option value="price_desc">{t.sort_price_high_low}</option>
            <option value="popular">{t.sort_popular}</option>
          </select>
        </div>
      </div>

      {/* Main categories & products split */}
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Left hand Category Menu (Desktop) / Horizontal (Mobile) */}
        <div className="w-full lg:w-60 shrink-0">
          <div className="bg-white border border-zinc-100 rounded-2xl p-3 flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-visible scrollbar-none sticky lg:top-24">
            {categories.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setSelectedCategoryFilter(cat.key === "all" ? null : cat.key)}
                className={`flex-shrink-0 px-4 py-2.5 rounded-xl text-xs font-semibold text-left transition-all ${
                  (selectedCategoryFilter === cat.key || (cat.key === "all" && selectedCategoryFilter === null))
                    ? "bg-emerald-700 text-white shadow-xs"
                    : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                }`}
              >
                {cat.translated}
              </button>
            ))}
          </div>
        </div>

        {/* Right side search results listing */}
        <div className="flex-grow space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">
              {filteredProducts.length} {lang === 'zh' ? "個商品符合條件" : "items match your filter"}
            </span>
            {(selectedCategoryFilter || searchQuery) && (
              <button
                onClick={() => {
                  setSelectedCategoryFilter(null);
                  setSearchQuery("");
                }}
                className="text-xs font-semibold text-emerald-800 hover:underline"
              >
                {t.resetFilters}
              </button>
            )}
          </div>

          <AnimatePresence mode="popLayout">
            {filteredProducts.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white rounded-3xl border border-zinc-100 p-12 text-center flex flex-col items-center justify-center gap-3"
              >
                <div className="p-4 bg-zinc-50 rounded-full text-zinc-400">
                  <ShieldAlert className="h-10 w-10 text-zinc-400" />
                </div>
                <h4 className="font-bold text-zinc-800 text-base">{t.noProductsFound}</h4>
                <p className="text-xs text-zinc-500 max-w-xs">{lang === 'zh' ? "試著放寬價格條件或使用其他關鍵字搜尋！" : "Try resetting select categories or search criteria."}</p>
                <button
                  onClick={() => {
                    handleResetFilters();
                    setSelectedCategoryFilter(null);
                    setSearchQuery("");
                  }}
                  className="px-4 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-semibold text-zinc-700 mt-2 transition-colors"
                >
                  {t.resetFilters}
                </button>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {filteredProducts.map((p) => (
                  <motion.div
                    whileHover={{ y: -4, transition: { duration: 0.2 } }}
                    key={p.id}
                    onClick={() => onSelectProduct(p)}
                    className="bg-white rounded-2xl overflow-hidden border border-zinc-200/50 shadow-xs hover:shadow-md cursor-pointer group flex flex-col justify-between transition-all"
                  >
                    <div className="relative aspect-square bg-zinc-50">
                      <img
                        src={p.images[0]}
                        alt={p.title}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                      
                      {/* Condition badge */}
                      <span className="absolute top-3 left-3 bg-zinc-950/80 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs">
                        {t[`cond_${p.condition}`]}
                      </span>

                      {/* Location segment */}
                      <span className="absolute bottom-3 right-3 bg-black/50 text-white backdrop-blur-xs text-[10px] px-2 rounded-full">
                        {p.location.split(" ")[0]}
                      </span>
                    </div>

                    <div className="p-4 space-y-2 flex-grow flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-center text-[10px] text-zinc-400 font-mono">
                          <span>{p.category}</span>
                          <span>{p.time}</span>
                        </div>
                        <h4 className="text-sm font-bold text-zinc-900 group-hover:text-emerald-800 transition-colors mt-1 line-clamp-1">
                          {p.title}
                        </h4>
                        <p className="text-xs text-zinc-400 line-clamp-2 mt-1 leading-relaxed">
                          {p.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-zinc-100 flex items-center justify-between mt-2">
                        <span className="text-base font-extrabold text-emerald-800">
                          {p.price === 0 ? (lang === 'zh' ? "免費贈送" : "Free") : `NT$ ${p.price}`}
                        </span>

                        <div className="flex items-center gap-2.5 text-[10px] text-zinc-400 font-mono">
                          <span className="flex items-center gap-0.5">
                            <Eye className="h-3 w-3" />
                            {p.views}
                          </span>
                          <span className="flex items-center gap-0.5">
                            <Heart className="h-3 w-3 text-rose-400 shrink-0" />
                            {p.likes}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* Slide-out Sidebar Filters Modal Overlay */}
      <AnimatePresence>
        {isFilterOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFilterOpen(false)}
              className="fixed inset-0 bg-black z-50 pointer-events-auto"
            />

            {/* Sidebar */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 max-w-md w-full bg-white z-50 shadow-2xl p-6 flex flex-col justify-between border-l border-zinc-200"
            >
              <div className="space-y-6 overflow-y-auto pb-6 scrollbar-none">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
                  <h3 className="text-lg font-bold text-zinc-900">{t.filter}</h3>
                  <button
                    onClick={() => setIsFilterOpen(false)}
                    className="h-8 w-8 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-500 hover:bg-zinc-200 hover:text-zinc-800 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                {/* Price max slider */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm font-semibold">
                    <span className="text-zinc-800">{t.priceRange}</span>
                    <span className="text-emerald-800 font-extrabold font-mono">NT$ 0 - NT$ {priceMax === 5000 ? "5,000+" : priceMax}</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="5000"
                    step="50"
                    value={priceMax}
                    onChange={(e) => setPriceMax(parseInt(e.target.value))}
                    className="w-full accent-emerald-700 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-400 font-mono">
                    <span>$10</span>
                    <span>$2,500</span>
                    <span>$5000+</span>
                  </div>
                </div>

                {/* Condition filter options */}
                <div className="space-y-3">
                  <span className="text-sm font-semibold text-zinc-800 block">{t.productCondition}</span>
                  <div className="grid grid-cols-2 gap-2">
                    {["new", "like_new", "good", "usable"].map((cond) => {
                      const isSelected = selectedConditions.includes(cond as ConditionType);
                      return (
                        <button
                          key={cond}
                          onClick={() => handleToggleCondition(cond as ConditionType)}
                          className={`px-3 py-2 rounded-xl text-xs font-semibold text-center border cursor-pointer transition-all ${
                            isSelected
                              ? "bg-emerald-50 border-emerald-500 text-emerald-800 font-bold"
                              : "bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                          }`}
                        >
                          {t[`cond_${cond}`]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Location filter checkboxes */}
                <div className="space-y-3">
                  <span className="text-sm font-semibold text-zinc-800 block">{t.meetupLocation}</span>
                  <div className="space-y-2">
                    {locations.map((loc) => {
                      const isSelected = selectedLocations.includes(loc.key);
                      return (
                        <div
                          key={loc.key}
                          onClick={() => handleToggleLocation(loc.key)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              handleToggleLocation(loc.key);
                            }
                          }}
                          className={`flex items-center gap-3 p-2.5 rounded-xl border cursor-pointer transition-all outline-none ${
                            isSelected
                              ? "bg-emerald-50/50 border-emerald-400 text-emerald-900"
                              : "bg-white border-zinc-150 text-zinc-600 hover:bg-zinc-50/30"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}} // handled by click
                            className="rounded text-emerald-600 accent-emerald-700 h-4 w-4 pointer-events-none"
                          />
                          <span className="text-xs font-medium leading-none select-none">{loc.translated}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Bottom apply & reset block */}
              <div className="border-t border-zinc-100 pt-4 flex gap-3">
                <button
                  onClick={handleResetFilters}
                  className="w-1/3 py-3 rounded-xl bg-zinc-50 hover:bg-zinc-100 text-zinc-600 text-xs font-semibold border border-zinc-200 cursor-pointer"
                >
                  {t.resetFilters}
                </button>
                <button
                  onClick={() => setIsFilterOpen(false)}
                  className="flex-grow py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-md cursor-pointer"
                >
                  {t.applyFilters}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
