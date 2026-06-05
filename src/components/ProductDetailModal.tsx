import { useState, useTransition } from "react";
import { translations } from "../locales";
import { Product, ConditionType, UserProfile } from "../types";
import { Eye, Heart, Share2, MapPin, Calendar, MessageCircle, ShoppingBag, ShieldCheck, Star, Trash2 } from "lucide-react";
import { motion } from "motion/react";

interface ProductDetailModalProps {
  lang: 'zh' | 'en';
  product: Product;
  currentUserProfile?: UserProfile | null;
  allowDelete?: boolean;
  onClose: () => void;
  onToggleFavorite: (p: Product) => void;
  onInitiateChat: (p: Product) => void;
  onConfirmPurchase: (p: Product) => void;
  onDeleteProduct?: (productId: string) => void;
  onCancelPurchase?: (productId: string) => void;
}

export default function ProductDetailModal({
  lang,
  product,
  currentUserProfile,
  allowDelete = false,
  onClose,
  onToggleFavorite,
  onInitiateChat,
  onConfirmPurchase,
  onDeleteProduct,
  onCancelPurchase,
}: ProductDetailModalProps) {
  const t = translations[lang];

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [isPending, startTransition] = useTransition();
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [showConfirmCancelPurchase, setShowConfirmCancelPurchase] = useState(false);

  const isOwner = currentUserProfile?.uid === product.sellerId;
  const isAdmin = currentUserProfile?.role === "admin";
  const canDelete = allowDelete && (isOwner || isAdmin);

  const handleNextPhoto = () => {
    if (product.images.length > 1) {
      setActivePhotoIdx((activePhotoIdx + 1) * 1 % product.images.length);
    }
  };

  const conditionBadges = (cond: ConditionType) => {
    switch (cond) {
      case "new":
        return "bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-1 rounded-sm";
      case "like_new":
        return "bg-indigo-100 text-indigo-800 text-xs font-bold px-2.5 py-1 rounded-sm";
      case "good":
        return "bg-amber-100 text-amber-800 text-xs font-bold px-2.5 py-1 rounded-sm";
      default:
        return "bg-zinc-100 text-zinc-800 text-xs font-bold px-2.5 py-1 rounded-sm";
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" id="product-detail-modal">
      
      {/* Black backdrop click overlay */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity cursor-pointer"
        onClick={onClose}
      />

      <div className="flex min-h-screen items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="relative max-w-2xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col pointer-events-auto"
        >
          {/* Close trigger button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 h-8 w-8 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            ✕
          </button>

          {/* Photo Carousel segment */}
          <div className="relative aspect-video sm:aspect-4/3 bg-zinc-900">
            <img
              src={product.images[activePhotoIdx]}
              alt={product.title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />

            {/* Indicator numbering label */}
            {product.images.length > 1 && (
              <div 
                onClick={handleNextPhoto}
                className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 text-white backdrop-blur-xs rounded-full px-3 py-1 text-xs font-bold cursor-pointer user-select-none hover:bg-black/85"
              >
                {activePhotoIdx + 1} / {product.images.length} • {lang === 'zh' ? "點擊切換" : "Click to flip"}
              </div>
            )}
          </div>

          {/* Content details scroll block */}
          <div className="p-6 sm:p-8 space-y-6 max-h-[50vh] overflow-y-auto">
            
            {/* Header info */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                <span className="bg-zinc-100 px-2 py-0.5 rounded-sm text-zinc-600 font-semibold">{product.category}</span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{t.postTime}: {product.time}</span>
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold text-zinc-950 leading-tight">
                {product.title}
              </h2>

              <div className="flex justify-between items-center pt-2">
                <span className="text-2xl font-black text-emerald-800">
                  {product.price === 0 ? (lang === 'zh' ? "免費贈送" : "Free") : `NT$ ${product.price}`}
                </span>

                <div className="flex items-center gap-2">
                  {product.status === "completed" && (
                    <span className="bg-zinc-800 text-white text-[11px] sm:text-xs font-bold px-2.5 py-1 rounded-sm shadow-xs">
                      {t.status_completed}
                    </span>
                  )}
                  <span className={conditionBadges(product.condition)}>
                    {t.condition}: {t[`cond_${product.condition}`]}
                  </span>
                </div>
              </div>
            </div>

            {/* Meetup location banner */}
            <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-100 flex items-center gap-3 text-xs text-zinc-600 font-medium">
              <MapPin className="h-5 w-5 text-emerald-600 shrink-0" />
              <div>
                <span className="font-bold text-zinc-900 block">{t.location}</span>
                <span className="block mt-0.5">{product.location}</span>
              </div>
            </div>

            {/* Description detail */}
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-zinc-900">{t.description}</h3>
              <p className="text-xs sm:text-sm text-zinc-500 whitespace-pre-wrap leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Seller profile Card segment */}
            <div className="pt-5 border-t border-zinc-100 space-y-3">
              <h3 className="text-sm font-bold text-zinc-900">{t.sellerInfo}</h3>

              <div className="flex items-center justify-between p-4 rounded-2xl border border-zinc-100 bg-zinc-50/20">
                <div className="flex items-center gap-3">
                  <img
                    src={product.seller.avatar}
                    alt={product.seller.name}
                    className="h-11 w-11 rounded-full object-cover border border-zinc-200"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-zinc-900 text-sm leading-none">{product.seller.name}</span>
                      <span className="flex items-center gap-0.5">
                        <span className={`h-1.5 w-1.5 rounded-full ${product.seller.isOnline ? "bg-emerald-500" : "bg-zinc-400"}`}></span>
                        <span className="text-[10px] text-zinc-500 font-light">{product.seller.isOnline ? t.online : t.offline}</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-xs text-amber-600 mt-1.5 font-semibold">
                      <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                      <span>{product.seller.rating.toFixed(1)} ({product.seller.reviewsCount} {lang === 'zh' ? "評價" : "reviews"})</span>
                    </div>
                  </div>
                </div>

                <div className="text-[10px] sm:text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full flex items-center gap-1">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Verified</span>
                </div>
              </div>
            </div>

            {/* Views counter statistics summary */}
            <div className="text-[11px] text-zinc-400 font-mono flex items-center gap-4 pt-2">
              <span className="flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" />
                <span>{product.views} {t.views}</span>
              </span>
              <span className="flex items-center gap-1">
                <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-100" />
                <span>{product.likes} {lang === 'zh' ? "收藏" : "likes"}</span>
              </span>
            </div>

          </div>

          {/* Action Footer Buttons bar */}
          <div className="p-4 bg-zinc-50 border-t border-zinc-100 flex flex-col gap-3 font-sans">
            {showConfirmDelete ? (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-rose-50 border border-rose-150 rounded-2xl w-full">
                <span className="text-xs font-semibold text-rose-800 text-center sm:text-left">
                  {t.confirmDeleteProduct}
                </span>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => {
                      if (onDeleteProduct) onDeleteProduct(product.id);
                    }}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
                  >
                    {lang === 'zh' ? "確定下架" : "Confirm Delete"}
                  </button>
                  <button
                    onClick={() => setShowConfirmDelete(false)}
                    className="px-4 py-2 bg-white border border-zinc-200 text-zinc-650 hover:bg-zinc-50 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                  >
                    {lang === 'zh' ? "取消" : "Cancel"}
                  </button>
                </div>
              </div>
            ) : showConfirmCancelPurchase ? (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-amber-50 border border-amber-200 rounded-2xl w-full">
                <span className="text-xs font-semibold text-amber-900 text-center sm:text-left leading-normal">
                  {lang === 'zh'
                    ? "確定要取消此購買交易，並讓商品重新恢復上架嗎？"
                    : "Are you sure you want to cancel this purchase and relist the item?"}
                </span>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => {
                      if (onCancelPurchase) onCancelPurchase(product.id);
                    }}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
                  >
                    {lang === 'zh' ? "確定取消購買" : "Confirm Cancel"}
                  </button>
                  <button
                    onClick={() => setShowConfirmCancelPurchase(false)}
                    className="px-4 py-2 bg-white border border-zinc-200 text-zinc-650 hover:bg-zinc-50 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                  >
                    {lang === 'zh' ? "返回" : "Back"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 w-full">
                <button
                  onClick={() => onToggleFavorite(product)}
                  className={`p-3 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                    product.isFavorite
                      ? "bg-rose-50 border-rose-300 text-rose-600"
                      : "bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                  }`}
                >
                  <Heart className={`h-5 w-5 ${product.isFavorite ? "fill-rose-500 text-rose-500" : "text-zinc-500"}`} />
                </button>

                <div className="flex gap-3 flex-grow justify-end items-center">
                  {canDelete && (
                    <button
                      onClick={() => setShowConfirmDelete(true)}
                      className="px-4 py-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs sm:text-sm active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
                      title={t.deleteProduct}
                    >
                      <Trash2 className="h-4 w-4 text-rose-600" />
                      <span>{t.deleteProduct}</span>
                    </button>
                  )}

                  {product.status === "completed" && currentUserProfile?.uid === product.buyerId && (
                    <button
                      onClick={() => setShowConfirmCancelPurchase(true)}
                      className="px-4 py-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-750 border border-amber-250 font-bold text-[11px] sm:text-xs active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>{lang === "zh" ? "反悔 (取消購買並恢復上架)" : "Cancel Purchase"}</span>
                    </button>
                  )}

                   {!isOwner && (
                    <>
                      <button
                        onClick={() => onInitiateChat(product)}
                        className="px-5 py-3 rounded-xl border border-emerald-600 text-emerald-800 font-bold text-xs sm:text-sm shadow-xs hover:bg-emerald-50 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer bg-white"
                      >
                        <MessageCircle className="h-4.5 w-4.5" />
                        <span>{t.actionChat}</span>
                      </button>

                      {product.status !== "completed" && (
                        <button
                          onClick={() => onConfirmPurchase(product)}
                          className="px-7 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs sm:text-sm shadow-md active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <ShoppingBag className="h-4.5 w-4.5" />
                          <span>{t.actionBuy}</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

        </motion.div>
      </div>

    </div>
  );
}
