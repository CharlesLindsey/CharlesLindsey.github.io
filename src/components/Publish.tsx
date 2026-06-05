import { useState, ChangeEvent } from "react";
import { translations } from "../locales";
import { Product, ConditionType } from "../types";
import { ArrowRight, ArrowLeft, Upload, ShieldCheck, CheckCircle, HelpCircle, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface PublishProps {
  lang: 'zh' | 'en';
  onPublish: (newProduct: Partial<Product>) => Promise<void> | void;
  onNavigateToTab: (tabName: string) => void;
}

// Helper to scale/compress uploaded or pasted base64 images so they do not exceed localStorage quota (max 5MB)
const compressImage = (base64Str: string, maxWidth = 500, maxHeight = 500, quality = 0.6): Promise<string> => {
  return new Promise((resolve) => {
    // If it's not a data URL, return it as-is
    if (!base64Str.startsWith("data:image")) {
      resolve(base64Str);
      return;
    }
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(base64Str);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      try {
        const compressed = canvas.toDataURL("image/jpeg", quality);
        resolve(compressed);
      } catch (err) {
        resolve(base64Str);
      }
    };
    img.onerror = () => {
      resolve(base64Str);
    };
  });
};

export default function Publish({ lang, onPublish, onNavigateToTab }: PublishProps) {
  const t = translations[lang];

  const [step, setStep] = useState(1);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("書籍教材");
  const [condition, setCondition] = useState<ConditionType>("good");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState<number | "">("");
  const [location, setLocation] = useState("工程四館附近 (可面交)");
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([
    "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&h=600&q=80"
  ]);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // AI loading and banner notifications
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiNotice, setAiNotice] = useState<string | null>(null);

  // Suggested price returned by AI helper
  const [aiSuggestedPrice, setAiSuggestedPrice] = useState<number | null>(null);

  const categories = [
    "書籍教材",
    "3C 電子",
    "生活用品",
    "運動休閒",
    "美妝保養",
    "傢俱家電",
    "票券轉讓",
    "其他分類"
  ];

  const locations = [
    "工程四館附近 (可面交)",
    "男/女宿舍區",
    "總圖書館前",
    "行政大樓中庭",
    "百花川松濤",
    "志希館前",
    "校內其他地點面交",
  ];

  // AI Auto Describe trigger
  const handleAiAutoDescribe = async () => {
    setValidationError(null);
    if (!title.trim()) {
      setValidationError(lang === 'zh' ? "請先輸入基本的商品名稱！" : "Please input product name first!");
      return;
    }

    setIsAiGenerating(true);
    setAiNotice(null);

    try {
      const response = await fetch("/api/ai/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          originalCategory: category,
          condition
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to contact API");
      }

      const data = await response.json();

      // Set state based on AI response
      if (data.title) setTitle(data.title);
      if (data.category && categories.includes(data.category)) {
        setCategory(data.category);
      }
      if (data.suggestedPrice) {
        setAiSuggestedPrice(data.suggestedPrice);
        // Only auto-populate the price if the user has not set one yet and is still on Step 1
        if (step === 1 && (price === "" || price === undefined)) {
          setPrice(data.suggestedPrice);
        }
      }
      
      // Select appropriate language description
      const generatedDesc = lang === 'zh' ? data.description_zh : data.description_en;
      if (generatedDesc) {
        setDescription(generatedDesc);
      }

      setAiNotice(t.aiSuccess);
    } catch (err) {
      console.error(err);
      setAiNotice(t.aiError);
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleNextStep = () => {
    setValidationError(null);
    if (step === 1) {
      if (!title.trim() || !description.trim()) {
        setValidationError(lang === 'zh' ? "請填寫商品名稱和商品描述！" : "Please fill in title and description!");
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (price === "" || typeof price !== "number" || isNaN(price) || price < 0) {
        setValidationError(lang === 'zh' ? "請輸入有效的商品價格！" : "Please enter a valid price!");
        return;
      }
      setStep(3);
    }
  };

  const handlePrevStep = () => {
    setValidationError(null);
    setStep(step - 1);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setValidationError(null);
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (uploadedPhotos.length + files.length > 4) {
      setValidationError(lang === 'zh' ? "最多只能上傳 4 張照片！" : "Max 4 images limit!");
      return;
    }

    Array.from(files).forEach((fileItem) => {
      const file = fileItem as File;
      if (!file.type.startsWith("image/")) {
        setValidationError(lang === 'zh' ? "請選擇圖片檔案上傳！" : "Please select image files only!");
        return;
      }
      
      const reader = new FileReader();
      reader.onload = async (event) => {
        if (event.target?.result) {
          const base64Str = event.target.result as string;
          try {
            const compressed = await compressImage(base64Str);
            setUploadedPhotos((prev) => [...prev, compressed]);
          } catch (err) {
            setUploadedPhotos((prev) => [...prev, base64Str]);
          }
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const handleAddImageUrl = async () => {
    setValidationError(null);
    if (!imageUrlInput.trim()) return;
    if (
      !imageUrlInput.startsWith("http://") && 
      !imageUrlInput.startsWith("https://") && 
      !imageUrlInput.startsWith("data:image")
    ) {
      setValidationError(lang === 'zh' ? "請輸入有效的網址 (如 http:// 或 https://) 或 Base64 格式圖片！" : "Please enter a valid URL (http://, https://) or Base64 data!");
      return;
    }
    if (uploadedPhotos.length >= 4) {
      setValidationError(lang === 'zh' ? "最多只能上傳 4 張照片！" : "Max 4 images limit!");
      return;
    }

    let finalUrl = imageUrlInput.trim();
    if (finalUrl.startsWith("data:image")) {
      try {
        finalUrl = await compressImage(finalUrl);
      } catch (err) {
        console.warn("Pasted image compression failed", err);
      }
    }

    setUploadedPhotos([...uploadedPhotos, finalUrl]);
    setImageUrlInput("");
  };

  const handleRemovePhoto = (index: number) => {
    setUploadedPhotos(uploadedPhotos.filter((_, i) => i !== index));
  };

  const handleFinalPublish = async () => {
    if (isPublishing) return;
    setValidationError(null);
    setIsPublishing(true);

    try {
      // Collect listing, trigger publish down to App.tsx
      await onPublish({
        title,
        category,
        price: Number(price),
        condition,
        description,
        location,
        images: uploadedPhotos.length > 0 ? uploadedPhotos : ["https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&h=600&q=80"],
        views: 0,
        likes: 0,
        time: lang === 'zh' ? "剛剛發布" : "Just posted",
        status: "available",
      });

      // Reset forms and launch success
      onNavigateToTab("category");
    } catch (error: any) {
      console.error("Publishing failed:", error);
      setValidationError(lang === 'zh' ? "商品發布失敗，請確認登入狀態或權限！" : "Product publishing failed, please verify login status or credentials!");
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-4 space-y-6" id="publish-container">
      
      {/* Title with NCU identification */}
      <div>
        <h2 className="text-xl font-bold text-zinc-900 tracking-tight">{t.publishTitle}</h2>
        <p className="text-xs text-zinc-500 mt-1">
          {lang === 'zh' ? "快速上架您的二手教材、3C與生活用品，提供中大校園內有需要的同學，省時又安全！" : "Quickly list your textbooks, tech gears, and lifestyle essentials safely on campus!"}
        </p>
      </div>

      {/* Progress Tabs Header */}
      <div className="flex items-center justify-between border-b border-zinc-100 pb-3" id="step-indicators">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <span
              className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                step === s
                  ? "bg-emerald-700 text-white font-black scale-105"
                  : step > s
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-zinc-150 text-zinc-500"
              }`}
            >
              {step > s ? "✓" : s}
            </span>
            <span
              className={`text-xs font-semibold hidden sm:inline ${
                step === s ? "text-emerald-900 font-bold" : "text-zinc-500"
              }`}
            >
              {s === 1 ? t.step1 : s === 2 ? t.step2 : t.step3}
            </span>
            {s < 3 && <div className="h-0.5 w-10 sm:w-16 bg-zinc-100" />}
          </div>
        ))}
      </div>

      {/* Step Contents */}
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-5 bg-white p-6 rounded-2xl border border-zinc-100 shadow-xs"
            key="step1-form"
          >
            {/* Photo upload mock block */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-zinc-800 block">{t.uploadPhotos}</label>
              
              <div className="grid grid-cols-4 gap-3">
                {uploadedPhotos.map((src, idx) => (
                  <div key={idx} className="relative aspect-square border border-zinc-200 rounded-xl overflow-hidden group shadow-xs">
                    <img src={src} className="w-full h-full object-cover" alt="" referrerPolicy="no-referrer" />
                    <button
                      onClick={() => handleRemovePhoto(idx)}
                      type="button"
                      className="absolute inset-0 bg-red-600/85 text-white flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 cursor-pointer font-bold transition-opacity"
                    >
                      ✕ {lang === 'zh' ? "移除" : "Remove"}
                    </button>
                  </div>
                ))}

                {uploadedPhotos.length < 4 && (
                  <>
                    <input
                      type="file"
                      id="publish-file-uploader"
                      accept="image/*"
                      multiple
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <button
                      onClick={() => document.getElementById("publish-file-uploader")?.click()}
                      type="button"
                      className="aspect-square bg-zinc-50 border border-dashed border-zinc-200 hover:border-emerald-500 hover:bg-emerald-50/10 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors"
                    >
                      <Upload className="h-5 w-5 text-zinc-400" />
                      <span className="text-[10px] text-zinc-500 font-medium">{lang === 'zh' ? "上傳照片" : "Upload Image"}</span>
                    </button>
                  </>
                )}
              </div>

              {/* Paste URL input field */}
              <div className="bg-zinc-50 p-3.5 rounded-xl border border-zinc-150 space-y-2">
                <span className="text-[11px] font-bold text-zinc-500 block">
                  {lang === 'zh' ? "或者貼上外鏈圖片網址：" : "Or paste image web URL directly:"}
                </span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder={lang === 'zh' ? "請在此貼上圖片網址，例如 https://example.com/item.jpg" : "Paste URL here..."}
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddImageUrl();
                      }
                    }}
                    className="flex-1 px-3 py-1.5 bg-white border border-zinc-200 focus:border-emerald-500 rounded-lg text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="px-3.5 py-1.5 bg-zinc-800 hover:bg-zinc-900 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer select-none"
                  >
                    {lang === 'zh' ? "加入圖片" : "Add Image"}
                  </button>
                </div>
              </div>
            </div>

            {/* Product Title */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-800 block">{t.productName}</label>
              <input
                type="text"
                placeholder={t.enterTitle}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2 bg-white border border-zinc-200 focus:border-emerald-500 rounded-xl text-sm text-zinc-900 shadow-xs outline-none"
              />
            </div>

            {/* Category */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-800 block">{t.productCategory}</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-zinc-200 focus:border-emerald-500 rounded-xl text-sm text-zinc-700 outline-none cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {translations[lang][`cat_${cat === "書籍教材" ? "books" : cat === "3C 電子" ? "electronics" : cat === "生活用品" ? "lifestyle" : cat === "運動休閒" ? "sports" : cat === "美妝保養" ? "beauty" : cat === "傢俱家電" ? "furniture" : cat === "票券轉讓" ? "tickets" : "others"}`] || cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Condition types */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-800 block">{t.productCondition}</label>
              <div className="grid grid-cols-4 gap-2">
                {(["new", "like_new", "good", "usable"] as ConditionType[]).map((cond) => {
                  const isSelected = condition === cond;
                  return (
                    <button
                      key={cond}
                      onClick={() => setCondition(cond)}
                      type="button"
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

            {/* Product description */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-800 block">{t.description}</label>
              <textarea
                rows={5}
                placeholder={t.enterDescription}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-zinc-200 focus:border-emerald-500 rounded-xl text-sm text-zinc-900 shadow-xs outline-none resize-none leading-relaxed"
              />
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-5 bg-white p-6 rounded-2xl border border-zinc-100 shadow-xs animate-in font-sans"
            key="step2-form"
          >
            {/* Price section */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-zinc-800 block">{t.price}</label>
                {aiSuggestedPrice && (
                  <button
                    type="button"
                    onClick={() => setPrice(aiSuggestedPrice)}
                    className="text-[10px] text-emerald-800 font-bold bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-0.5 rounded-full transition-colors cursor-pointer select-none"
                    title={lang === 'zh' ? "點擊套用此價格" : "Click to apply this price"}
                  >
                    AI 建議價格：${aiSuggestedPrice} NTD {lang === 'zh' ? "(點擊套用)" : "(Click to apply)"}
                  </button>
                )}
              </div>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 font-bold text-sm">NT$</span>
                <input
                  type="number"
                  placeholder="200"
                  value={price}
                  onChange={(e) => setPrice(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full pl-12 pr-4 py-2.5 bg-white border border-zinc-200 focus:border-emerald-500 rounded-xl text-sm font-semibold text-zinc-900 shadow-xs outline-none"
                />
              </div>
            </div>

            {/* Meetup locations selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-800 block">{t.location}</label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-zinc-200 focus:border-emerald-500 rounded-xl text-sm text-zinc-700 outline-none cursor-pointer"
              >
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>



            {/* NCU trust guidelines */}
            <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-200/60 flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-zinc-900 block">
                  {lang === 'zh' ? "中大校園誠信交易約定" : "NCU Honesty Trading Guidelines"}
                </span>
                <p className="text-[10px] text-zinc-500 leading-relaxed mt-0.5">
                  {lang === 'zh'
                    ? "發布商品即視為已詳閱並同意中大二手市場誠信規範：如實述說物品痕跡瑕疵、公平訂價、互信合作。在全中大師生間維持良好的交易氛圍與評價喔！"
                    : "By listing your items, you agree to NCU marketplace code of conduct: describe items honestly, price fairly, and preserve our friendly and trusted campus environment."}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-5"
            key="step3-preview"
          >
            {/* Visual preview of the post */}
            <div className="bg-white rounded-2xl border border-zinc-150 overflow-hidden shadow-xs">
              <div className="relative aspect-video bg-zinc-100">
                <img
                  src={uploadedPhotos[0]}
                  alt="preview"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute top-3 left-3 bg-emerald-700 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs">
                  {t[`cond_${condition}`]}
                </span>
                <span className="absolute bottom-3 right-3 bg-black/60 text-white backdrop-blur-xs text-[10px] px-2.5 py-1 rounded-full">
                  {location.split(" ")[0]}
                </span>
              </div>

              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-emerald-800 uppercase px-2 py-0.5 bg-emerald-50 rounded-sm">
                    {category}
                  </span>
                  <span className="text-xs text-zinc-400">
                    {lang === 'zh' ? "剛剛預覽" : "Previewing"}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-zinc-900 leading-tight">
                  {title}
                </h3>

                <p className="text-xs text-zinc-500 whitespace-pre-wrap leading-relaxed">
                  {description}
                </p>

                <div className="pt-4 border-t border-zinc-100 flex justify-between items-center">
                  <span className="text-lg font-extrabold text-emerald-700">
                    {price === 0 ? (lang === 'zh' ? "免費贈送" : "Free Giveaway") : `NT$ ${price}`}
                  </span>

                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {validationError && (
        <motion.div 
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3.5 bg-rose-50 border border-rose-150 text-rose-800 text-xs font-semibold rounded-xl flex items-center gap-2"
        >
          <AlertTriangle className="h-4.5 w-4.5 text-rose-600 shrink-0 animate-bounce" />
          <span>{validationError}</span>
        </motion.div>
      )}

      {/* Button Controls bottom bar */}
      <div className="flex items-center justify-between pt-4 border-t border-zinc-100">
        {step > 1 ? (
          <button
            onClick={handlePrevStep}
            className="px-6 py-2.5 rounded-xl border border-zinc-200 text-zinc-600 font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-50 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t.prevStep}</span>
          </button>
        ) : (
          <div />
        )}

        {step < 3 ? (
          <button
            onClick={handleNextStep}
            disabled={isPublishing}
            className="px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-100 cursor-pointer ml-auto disabled:opacity-50 disabled:pointer-events-none"
          >
            <span>{t.nextStep}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            onClick={handleFinalPublish}
            disabled={isPublishing}
            className="px-8 py-3 rounded-xl bg-gradient-to-r from-emerald-800 to-emerald-600 text-white font-extrabold text-sm flex items-center gap-2 shadow-lg shadow-emerald-200 cursor-pointer ml-auto disabled:opacity-50 disabled:pointer-events-none animate-pulse"
          >
            <CheckCircle className="h-4 w-4" />
            <span>{isPublishing ? (lang === 'zh' ? "發布中..." : "Publishing...") : t.confirmPublish}</span>
          </button>
        )}
      </div>

    </div>
  );
}
