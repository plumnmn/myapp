import React from 'react';
import { Home, LayoutGrid, MessageSquare, Plus, User } from 'lucide-react';
import { ScreenId } from '../types/market';

interface BottomNavProps {
  activeScreen: ScreenId;
  unreadChatCount: number;
  onNavigate: (screen: ScreenId) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeScreen,
  unreadChatCount,
  onNavigate,
}) => {
  const isHome = activeScreen === 'home' || activeScreen === 'detail';
  const isCategories = activeScreen === 'categories';
  const isChat = activeScreen === 'chat';
  const isProfile = activeScreen === 'profile';

  return (
    <nav
      aria-label="하단 내비게이션"
      className="relative shrink-0 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-2 pt-1.5 pb-2.5 z-30"
    >
      <div className="grid grid-cols-5 items-end">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`flex flex-col items-center justify-center min-h-[44px] gap-1 transition-colors cursor-pointer ${
            isHome ? 'text-[#4338CA]' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Home className="w-5 h-5" strokeWidth={isHome ? 2.4 : 1.8} />
          <span className={`text-[11px] leading-none whitespace-nowrap ${isHome ? 'font-bold' : 'font-medium'}`}>
            홈
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('categories')}
          className={`flex flex-col items-center justify-center min-h-[44px] gap-1 transition-colors cursor-pointer ${
            isCategories ? 'text-[#4338CA]' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <LayoutGrid className="w-5 h-5" strokeWidth={isCategories ? 2.4 : 1.8} />
          <span
            className={`text-[11px] leading-none whitespace-nowrap ${
              isCategories ? 'font-bold' : 'font-medium'
            }`}
          >
            카테고리
          </span>
        </button>

        <div className="flex flex-col items-center justify-end -mt-5">
          <button
            type="button"
            onClick={() => onNavigate('register')}
            aria-label="물품 등록하기"
            className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FF6B4A] to-[#F9552F] text-white shadow-[0_6px_16px_rgba(249,85,47,0.38)] flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer border-[3px] border-white"
          >
            <Plus className="w-6 h-6" strokeWidth={2.6} />
          </button>
          <span
            className={`text-[11px] leading-none mt-1 whitespace-nowrap ${
              activeScreen === 'register' ? 'font-bold text-[#F9552F]' : 'font-medium text-slate-500'
            }`}
          >
            판매하기
          </span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('chat')}
          className={`relative flex flex-col items-center justify-center min-h-[44px] gap-1 transition-colors cursor-pointer ${
            isChat ? 'text-[#4338CA]' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <div className="relative">
            <MessageSquare className="w-5 h-5" strokeWidth={isChat ? 2.4 : 1.8} />
            {unreadChatCount > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#FF5A36] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                {unreadChatCount}
              </span>
            )}
          </div>
          <span className={`text-[11px] leading-none whitespace-nowrap ${isChat ? 'font-bold' : 'font-medium'}`}>
            채팅
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className={`flex flex-col items-center justify-center min-h-[44px] gap-1 transition-colors cursor-pointer ${
            isProfile ? 'text-[#4338CA]' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <User className="w-5 h-5" strokeWidth={isProfile ? 2.4 : 1.8} />
          <span
            className={`text-[11px] leading-none whitespace-nowrap ${
              isProfile ? 'font-bold' : 'font-medium'
            }`}
          >
            프로필
          </span>
        </button>
      </div>
    </nav>
  );
};
