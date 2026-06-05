import React, { useState, useRef, useEffect, Dispatch, SetStateAction } from "react";
import { translations } from "../locales";
import { ChatThread, Product, ChatMessage, UserProfile } from "../types";
import { Send, Sparkles, MessageCircleCode, ShieldAlert, BadgeInfo } from "lucide-react";
import { motion } from "motion/react";
import { db, auth } from "../firebase";
import { doc, updateDoc, setDoc } from "firebase/firestore";

interface ChatTabProps {
  lang: 'zh' | 'en';
  threads: ChatThread[];
  setThreads: Dispatch<SetStateAction<ChatThread[]>>;
  activeThreadId: string | null;
  setActiveThreadId: (id: string | null) => void;
  userProfile?: UserProfile | null;
}

export default function ChatTab({
  lang,
  threads,
  setThreads,
  activeThreadId,
  setActiveThreadId,
  userProfile,
}: ChatTabProps) {
  const t = translations[lang];

  const [inputVal, setInputVal] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Find currently active thread
  const activeThread = threads.find((t) => t.id === activeThreadId) || null;

  // Determine if the current authenticated or profile user is the buyer of the active thread
  const isBuyer = activeThread 
    ? (auth.currentUser 
        ? activeThread.buyerId === auth.currentUser.uid 
        : (userProfile ? activeThread.buyerId === userProfile.uid : true))
    : true;

  // Scroll to bottom helper
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeThread?.messages]);

  // Mark the active thread as read instantly
  const activeUnreadCount = activeThread?.unreadCount || 0;
  useEffect(() => {
    if (activeThreadId && activeUnreadCount > 0) {
      setThreads(prev => 
        prev.map(thread => 
          thread.id === activeThreadId 
            ? { ...thread, unreadCount: 0 }
            : thread
        )
      );
    }
  }, [activeThreadId, activeUnreadCount, setThreads]);

  // Handle message sending
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputVal.trim() || !activeThreadId || !activeThread) return;

    const userMsgText = inputVal.trim();
    setInputVal("");

    const timeString = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newUserMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: isBuyer ? "user" : "seller",
      senderId: isBuyer
        ? (activeThread.buyerId || auth.currentUser?.uid || userProfile?.uid || "mock-student-buyer")
        : (activeThread.product.sellerId || "mock-student-xiaoyu"),
      text: userMsgText,
      time: timeString
    };

    // Update messages local state
    const updatedMessages = [...activeThread.messages, newUserMessage];
    setThreads(prev => 
      prev.map(thread => 
        thread.id === activeThreadId 
          ? { ...thread, messages: updatedMessages, lastMessageTime: timeString, unreadCount: 0 }
          : thread
      )
    );

    // Save to Firestore if user is authenticated
    if (auth.currentUser) {
      try {
        await setDoc(doc(db, "chatThreads", activeThreadId, "messages", newUserMessage.id), {
          id: newUserMessage.id,
          senderId: newUserMessage.senderId,
          senderName: isBuyer 
            ? (activeThread.buyerName || userProfile?.name || auth.currentUser.displayName || "買家同學")
            : (activeThread.product.seller?.name || "賣家同學"),
          text: userMsgText,
          time: timeString,
          createdAt: new Date().toISOString()
        });

        await updateDoc(doc(db, "chatThreads", activeThreadId), {
          messages: updatedMessages,
          lastMessageTime: timeString,
          lastMessage: userMsgText,
          unreadCount: 1, // counterpart has 1 unread message
          updatedAt: new Date().toISOString()
        });
      } catch (err) {
        console.warn("Could not sync message to Firestore:", err);
      }
    } else if (userProfile) {
      // Offline LocalStorage fallback
      try {
        const nextThreads = threads.map(thread => 
          thread.id === activeThreadId 
            ? { ...thread, messages: updatedMessages, lastMessageTime: timeString, unreadCount: 0 }
            : thread
        );
        localStorage.setItem(`ncu_local_threads_${userProfile.uid}`, JSON.stringify(nextThreads));
      } catch (err) {
        console.warn("Could not save to LocalStorage fallback:", err);
      }
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-[70vh] bg-white rounded-3xl border border-zinc-150 overflow-hidden font-sans shadow-sm" id="chat-thread-view">
      
      {/* Left pane: conversations threads list */}
      <div className="w-full md:w-80 border-r border-zinc-100 flex flex-col justify-between shrink-0">
        <div className="p-4 border-b border-zinc-100 flex items-center justify-between">
          <h3 className="font-bold text-zinc-900 text-sm tracking-tight">{t.chatListTitle}</h3>
          <span className="bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
            {threads.length} {lang === 'zh' ? "個會話" : "session"}
          </span>
        </div>

        <div className="flex-grow overflow-y-auto divide-y divide-zinc-50 scrollbar-none">
          {threads.length === 0 ? (
            <div className="p-8 text-center text-zinc-400 space-y-2 mt-12">
              <MessageCircleCode className="h-8 w-8 mx-auto text-zinc-300" />
              <p className="text-xs text-zinc-500 font-medium">{t.noChats}</p>
            </div>
          ) : (
            threads.map((thread) => {
              const isActive = thread.id === activeThreadId;
              const lastText = thread.messages[thread.messages.length - 1]?.text || "";
              
              const isBuyer = auth.currentUser 
                ? thread.buyerId === auth.currentUser.uid 
                : (userProfile ? thread.buyerId === userProfile.uid : true);
              const counterpartyName = isBuyer ? thread.seller.name : (thread.buyerName || "買家同學");
              const counterpartyAvatar = isBuyer ? thread.seller.avatar : (thread.buyerAvatar || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80");

              return (
                <div
                  key={thread.id}
                  onClick={() => setActiveThreadId(thread.id)}
                  className={`p-4 flex items-start gap-3 cursor-pointer transition-colors ${
                    isActive ? "bg-emerald-50/40 border-l-4 border-emerald-700" : "hover:bg-zinc-50/50"
                  }`}
                >
                  <div className="relative shrink-0">
                    <img
                      src={counterpartyAvatar}
                      alt={counterpartyName}
                      className="h-10 w-10 rounded-full object-cover border border-zinc-200"
                      referrerPolicy="no-referrer"
                    />
                    {thread.unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
                    )}
                  </div>
                  <div className="flex-grow min-w-0">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-zinc-900 truncate flex items-center gap-1.5">
                        {counterpartyName}
                      </span>
                      <span className="text-[10px] text-zinc-400 font-mono">
                        {thread.lastMessageTime}
                      </span>
                    </div>

                    <p className="text-[10px] sm:text-xs text-emerald-800 leading-none font-semibold mt-1 truncate">
                      {thread.product.title}
                    </p>

                    <p className="text-xs text-zinc-400 truncate mt-1 leading-normal">
                      {lastText}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right pane: message window */}
      <div className="flex-grow flex flex-col justify-between bg-zinc-50/30">
        {activeThread ? (
          <>
            {/* Header detail */}
            {(() => {
              const isActiveBuyer = auth.currentUser 
                ? activeThread.buyerId === auth.currentUser.uid 
                : (userProfile ? activeThread.buyerId === userProfile.uid : true);
              const activeCounterpartyName = isActiveBuyer ? activeThread.seller.name : (activeThread.buyerName || "買家同學");
              const activeCounterpartyAvatar = isActiveBuyer ? activeThread.seller.avatar : (activeThread.buyerAvatar || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80");

              return (
                <div className="p-4 bg-white border-b border-zinc-100 flex items-center justify-between shadow-xs">
                  <div className="flex items-center gap-3">
                    <img
                      src={activeCounterpartyAvatar}
                      alt={activeCounterpartyName}
                      className="h-10 w-10 rounded-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-zinc-900 text-sm leading-none">
                          {activeCounterpartyName}
                        </h3>
                        <span className="flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                          <span className="text-[10px] text-emerald-700 font-medium">{t.online}</span>
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-emerald-800 leading-normal">
                        {activeThread.product.title} (NT$ {activeThread.product.price})
                      </span>
                    </div>
                  </div>

                  {/* Secure Campus face-to-face banner */}
                  <div className="hidden sm:flex items-center gap-1.5 p-1.5 rounded-lg bg-amber-50 border border-amber-100 text-amber-800 text-[10px] font-medium max-w-xs leading-tight">
                    <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0" />
                    <span>{t.meetupTip}</span>
                  </div>
                </div>
              );
            })()}

            {/* Scrolling speech bubbles */}
            <div className="flex-grow overflow-y-auto px-4 py-6 space-y-4 max-h-[42vh]" id="speech-bubbles-view">
              {activeThread.messages.length === 0 ? (
                <div className="bg-emerald-50/50 border border-emerald-100/60 rounded-3xl p-6 text-center max-w-sm mx-auto my-12 space-y-3 shadow-xs" id="empty-chat-welcome">
                  <BadgeInfo className="h-6 w-6 text-emerald-700 mx-auto animate-bounce" />
                  <p className="text-xs text-emerald-950 font-semibold leading-relaxed whitespace-pre-wrap">
                    {t.systemNotice}
                  </p>
                </div>
              ) : (
                activeThread.messages.map((m) => {
                  const viewerUid = auth.currentUser?.uid || userProfile?.uid || "mock-student-buyer";
                  
                  // Let's check who the viewer is reactively to decide alignment representation
                  const isViewerBuyer = auth.currentUser 
                    ? activeThread.buyerId === auth.currentUser.uid 
                    : (userProfile ? activeThread.buyerId === userProfile.uid : true);
                  
                  const isUser = m.senderId 
                    ? m.senderId === viewerUid
                    : (isViewerBuyer ? m.sender === "user" : m.sender === "seller");

                  return (
                    <div key={m.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                      <div className="flex flex-col max-w-[85%] sm:max-w-[70%] space-y-1">
                        <div
                          className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                            isUser
                              ? "bg-emerald-700 text-white rounded-br-none shadow-xs"
                              : "bg-white text-zinc-950 rounded-bl-none shadow-xs border border-zinc-100"
                          }`}
                        >
                          {m.text}
                        </div>
                        <span className={`text-[9px] text-zinc-400 font-mono ${isUser ? "text-right" : "text-left"}`}>
                          {m.time}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Sender Selection Row */}
            <div className="px-4 py-2.5 bg-zinc-50 border-t border-zinc-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-zinc-100" id="sender-rolepicker-row">
              <span className="text-xs font-bold text-zinc-600 flex items-center gap-1.5 select-none">
                <Sparkles className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>{t.speakingAs}</span>
              </span>

              <div className="flex bg-zinc-200/40 px-3 py-1.5 rounded-xl text-xs gap-2 items-center select-none" id="speaking-identity">
                <img
                  src={isBuyer 
                    ? (activeThread.buyerAvatar || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80")
                    : activeThread.seller.avatar
                  }
                  alt="avatar"
                  className="h-4 w-4 rounded-full object-cover shrink-0"
                  referrerPolicy="no-referrer"
                />
                <span className="font-bold text-zinc-700">
                  {isBuyer 
                    ? `${activeThread.buyerName || "買家"} (${lang === 'zh' ? '買家同學' : 'Buyer Classmate'})`
                    : `${activeThread.seller.name || "賣家"} (${lang === 'zh' ? '賣家同學' : 'Seller Classmate'})`
                  }
                </span>
              </div>
            </div>

            {/* Bottom text inputs bar */}
            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-zinc-100 flex gap-2" id="chat-input-form">
              <input
                type="text"
                id="message-text-input"
                placeholder={isBuyer 
                  ? (lang === 'zh' ? "以買家身份輸入訊息..." : "Type message as Buyer...") 
                  : (lang === 'zh' ? "以賣家身份輸入訊息..." : "Type message as Seller...")
                }
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                className="flex-grow pl-4 pr-3 py-2.5 bg-zinc-50 border border-zinc-150 focus:bg-white focus:border-emerald-500 rounded-xl text-xs sm:text-sm outline-none transition-all"
              />
              <button
                type="submit"
                id="send-message-btn"
                className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md flex items-center justify-center cursor-pointer active:scale-95 transition-all"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex border border-zinc-100 bg-white items-center justify-center text-center p-12 h-full flex-col gap-2">
            <MessageCircleCode className="h-10 w-10 text-emerald-600" />
            <h4 className="font-bold text-zinc-800 text-sm mt-3">{t.chatListTitle}</h4>
            <p className="text-xs text-zinc-500 max-w-xs">{t.noChats}</p>
          </div>
        )}
      </div>

    </div>
  );
}
