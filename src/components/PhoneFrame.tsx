import React from 'react';
import { ScreenId } from '../types/market';

interface PhoneFrameProps {
  children: React.ReactNode;
  toastMessage: string | null;
  currentScreen: ScreenId;
  isAuthenticated: boolean;
  onQuickJump: (screen: ScreenId) => void;
}

const SCREEN_QUICK_LABELS: { id: ScreenId; label: string }[] = [
  { id: 'onboarding', label: '1. 온보딩' },
  { id: 'home', label: '2. 홈 피드' },
  { id: 'detail', label: '3. 상품 상세' },
  { id: 'register', label: '4. 물품 등록' },
  { id: 'chat', label: '5. 1:1 채팅' },
  { id: 'profile', label: '6. 프로필' },
];

export const PhoneFrame: React.FC<PhoneFrameProps> = ({
  children,
  toastMessage,
  currentScreen,
  isAuthenticated,
  onQuickJump,
}) => {
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#EEF1F8] via-[#E5E9F5] to-[#DDE3F2] flex flex-col items-center justify-center sm:py-6 sm:px-4">
      {/* Desktop Screen Switcher Helper Bar (compact, outside phone bezel) */}
      <div className="hidden sm:flex items-center gap-1.5 mb-3 px-2.5 py-1.5 bg-white/80 backdrop-blur-md rounded-2xl border border-white shadow-sm">
        <span className="text-[11px] font-bold text-[#4338CA] px-2 whitespace-nowrap">
          인하공전 마켓
        </span>
        <div className="h-3.5 w-px bg-slate-200" />
        {SCREEN_QUICK_LABELS.map((item) => {
          const active = currentScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onQuickJump(item.id)}
              disabled={!isAuthenticated && item.id !== 'onboarding'}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#4338CA] text-white shadow-xs'
                  : !isAuthenticated && item.id !== 'onboarding'
                  ? 'text-slate-300 cursor-not-allowed'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* 390px Centered Mobile Smartphone Frame */}
      <div className="relative w-full sm:w-[390px] h-screen sm:h-[812px] sm:max-h-[calc(100vh-88px)] bg-[#F7F8FC] sm:rounded-[44px] sm:border-[8px] sm:border-[#1E2235] sm:shadow-[0_28px_70px_rgba(24,29,63,0.22),0_4px_16px_rgba(24,29,63,0.1)] flex flex-col overflow-hidden">
        {/* Top Smartphone Hardware Notch / Status Bar (visible inside frame on desktop) */}
        <div className="hidden sm:flex items-center justify-between px-6 pt-2.5 pb-1.5 bg-white shrink-0 select-none">
          <span className="text-[11px] font-bold text-slate-800 tabular-nums">13:00</span>
          <div className="w-[84px] h-[18px] bg-[#1E2235] rounded-full flex items-center justify-end pr-2">
            <span className="w-2 h-2 rounded-full bg-[#313857]" />
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-700 tabular-nums">
            <span>5G</span>
            <div className="w-4 h-2.5 border border-slate-700 rounded-[3px] p-[1px] flex items-center">
              <div className="w-full h-full bg-slate-800 rounded-[1px]" />
            </div>
          </div>
        </div>

        {/* App Viewport */}
        <div className="relative flex-1 flex flex-col overflow-hidden bg-[#F7F8FC]">
          {children}

          {/* Toast Feedback Overlay */}
          {toastMessage && (
            <div className="pointer-events-none absolute bottom-20 left-4 right-4 z-50 flex justify-center">
              <div className="bg-[#1E2235]/95 text-white text-xs font-medium px-4 py-2.5 rounded-2xl shadow-lg backdrop-blur-md text-center leading-snug max-w-[340px]">
                {toastMessage}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Home Indicator Bar */}
        <div className="hidden sm:flex items-center justify-center py-1.5 bg-white shrink-0">
          <div className="w-28 h-1 rounded-full bg-slate-300" />
        </div>
      </div>
    </div>
  );
};
