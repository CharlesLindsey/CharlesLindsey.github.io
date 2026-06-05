import { Product, UserProfile, Review } from './types';

export const initialSellers = {
  xiaoyu: {
    name: "小宇同學",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80",
    email: "113102014@ncu.edu.tw",
    rating: 5.0,
    reviewsCount: 23,
    isOnline: true,
  },
  sunshine: {
    name: "陽光男孩",
    avatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=150&h=150&q=80",
    email: "112403912@ncu.edu.tw",
    rating: 4.8,
    reviewsCount: 14,
    isOnline: false,
  },
  donut: {
    name: "甜甜圈",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80",
    email: "113208552@ncu.edu.tw",
    rating: 4.9,
    reviewsCount: 8,
    isOnline: true,
  },
  physics: {
    name: "物理學霸",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80",
    email: "111502011@ncu.edu.tw",
    rating: 5.0,
    reviewsCount: 5,
    isOnline: true,
  },
  survival: {
    name: "同學求生存",
    avatar: "https://images.unsplash.com/photo-1628157582853-a796fa650a6a?auto=format&fit=crop&w=150&h=150&q=80",
    email: "113109332@ncu.edu.tw",
    rating: 4.5,
    reviewsCount: 12,
    isOnline: false,
  }
};

export const mockReviews: Record<string, Review[]> = {
  "小宇同學": [
    {
      id: "rev1",
      reviewer: "NCU_小蘋果",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&h=100&q=80",
      rating: 5,
      date: "2026/05/18",
      comment: "很棒的賣家！書況如描述，交易愉快！交易地點在工程四館也很方便！",
    },
    {
      id: "rev2",
      reviewer: "畢旅一萬二",
      avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=100&h=100&q=80",
      rating: 5,
      date: "2026/05/10",
      comment: "回覆快速，描述誠實，大推薦！",
    },
    {
      id: "rev3",
      reviewer: "中央通訊",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&h=100&q=80",
      rating: 5,
      date: "2026/04/28",
      comment: "十分爽快的同學，還送了我一些微積分考試重點筆記，萬分感謝！",
    }
  ],
  "陽光男孩": [
    {
      id: "rev4",
      reviewer: "資安小兵",
      avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=100&h=100&q=80",
      rating: 5,
      date: "2026/05/20",
      comment: "3C品質非常好，價格十分佛心。",
    },
    {
      id: "rev5",
      reviewer: "中大同學",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100&q=80",
      rating: 4,
      date: "2026/05/12",
      comment: "面交稍微遲到了五分鐘，不過態度很好發送小驚喜，可以接受！",
    }
  ]
};

export const initialProducts: Product[] = [
  {
    id: "prod1",
    title: "微積分分課本 (上)",
    category: "書籍教材",
    price: 200,
    condition: "good",
    description: "微積分課本（上），書況良好，無劃記。適合工程、理工、資電學院學子修習微積分使用，極力推薦！課本附帶解答本補充，面交時可以一併給您。",
    location: "工程四館附近 (可面交)",
    images: [
      "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=600&h=600&q=80",
      "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&h=600&q=80"
    ],
    seller: initialSellers.xiaoyu,
    views: 128,
    likes: 12,
    time: "3 小時前",
    status: "available",
    isFavorite: false,
  },
  {
    id: "prod2",
    title: "AirPods Pro 2 (九成新)",
    category: "3C 電子",
    price: 3800,
    condition: "like_new",
    description: "功能完全正常，因購買了耳罩式耳機故求售。有輕微日常使用痕跡，附上原廠的所有配件：完整的包裝盒（與序號對應）、全新的充電線、多組全新耳塞。已經使用 75% 酒精乾淨消毒，歡迎現場驗貨測試！",
    location: "男/女宿舍區",
    images: [
      "https://images.unsplash.com/photo-1588449668338-d1501ee1c401?auto=format&fit=crop&w=600&h=600&q=80",
      "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=600&h=600&q=80"
    ],
    seller: initialSellers.sunshine,
    views: 345,
    likes: 9,
    time: "1 小時前",
    status: "available",
    isFavorite: false,
  },
  {
    id: "prod3",
    title: "桌上型 USB 靜音電風扇",
    category: "傢俱家電",
    price: 250,
    condition: "good",
    description: "USB 充電桌上型小風扇，有三檔強勁風力調節，可 120 度自動擺頭！運作噪音極低，完全不會影響宿舍室友讀書，十分好用。買來僅剛用一個月，因宿網主機熱點拆除，不需要架著吹了，所以便宜售出。",
    location: "男/女宿舍區",
    images: [
      "https://images.unsplash.com/photo-1618944847023-38aa001235f0?auto=format&fit=crop&w=600&h=600&q=80"
    ],
    seller: initialSellers.donut,
    views: 98,
    likes: 6,
    time: "5 小時前",
    status: "available",
    isFavorite: false,
  },
  {
    id: "prod4",
    title: "普通物理學 (上) 第七版",
    category: "書籍教材",
    price: 220,
    condition: "good",
    description: "普通物理第七版，工四館、理學院大一必修課本。外皮有輕微摺痕，內頁乾淨整潔，只有前面幾章有細微鉛筆筆記。附送其中考歷屆考古題手寫解答！",
    location: "志希館前",
    images: [
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&h=600&q=80"
    ],
    seller: initialSellers.physics,
    views: 74,
    likes: 5,
    time: "1 天前",
    status: "available",
    isFavorite: false,
  },
  {
    id: "prod5",
    title: "計算機概論與 C 語言程式設計",
    category: "書籍教材",
    price: 200,
    condition: "good",
    description: "教學研究大樓工海/資電系必修用書。稍微有些螢光筆劃記，不過不影響閱讀。隨書附送期末專題的 C 程式原始碼作為參考，保證不踩雷！",
    location: "總圖書館前",
    images: [
      "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=600&h=600&q=80"
    ],
    seller: initialSellers.survival,
    views: 150,
    likes: 4,
    time: "2 天前",
    status: "available",
    isFavorite: false,
  },
  {
    id: "prod6",
    title: "防滑專業運動瑜珈墊 (附背袋)",
    category: "運動休閒",
    price: 150,
    condition: "usable",
    description: "高密度 TPE 瑜珈墊，加厚 8mm 款。九成新，平時只在宿舍地板上做伸展，十分乾淨、彈性極佳。附贈便攜背帶，可以直接背到羽球館或操場練習！",
    location: "行政大樓中庭",
    images: [
      "https://images.unsplash.com/photo-1592432678016-e910b452f9a2?auto=format&fit=crop&w=600&h=600&q=80"
    ],
    seller: initialSellers.donut,
    views: 45,
    likes: 2,
    time: "3 天前",
    status: "available",
    isFavorite: false,
  }
];

export const initialUserProfile: UserProfile = {
  uid: "mock-student-xiaoyu",
  name: "NCU_小蘋果",
  avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80",
  email: "113102014@ncu.edu.tw",
  role: "student",
  studentId: "113102014",
  rating: 5.0,
  reviewsCount: 23,
  listingsCount: 12,
  soldCount: 8,
  favoritesCount: 23,
  carbonSavedKg: 24.5, // 24.5 kg CO2e
  waterSavedL: 1200,   // 1200L virtual water saved (from second-hand book & electronics recycle)
  wasteDivertedKg: 6.8, // 6.8 kg electronic & paper waste
};
