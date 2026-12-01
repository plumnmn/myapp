import React, { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Heart,
  MapPin,
  MessageSquare,
  MoreVertical,
  Navigation,
  Share2,
  Shield,
  ShieldCheck,
  Star,
  Store,
  User,
  Users,
  Zap,
} from 'lucide-react';
import { INHA_SAFE_ZONES } from '../data/mockData';
import { MarketItem } from '../types/market';
import { ItemVisual } from './ItemVisual';

interface ScreenItemDetailProps {
  item: MarketItem;
  onBack: () => void;
  onToggleLike: (itemId: string) => void;
  onOpenChat: (item: MarketItem, preferredSpot: string, preferredTime: string) => void;
  onReserveItem: (item: MarketItem, preferredSpot: string, preferredTime: string) => void;
  onNavigateProfile: () => void;
  onShowToast: (msg: string) => void;
}

const TIME_SLOTS = [
  '내일(수) 13:00 (점심/공강)',
  '화요일 13:00–14:00 (공강 매칭)',
  '목요일 11:30 (점심시간)',
  '오늘 17:30 (하교 시간)',
];

export const ScreenItemDetail: React.FC<ScreenItemDetailProps> = ({
  item,
  onBack,
  onToggleLike,
  onOpenChat,
  onReserveItem,
  onNavigateProfile,
  onShowToast,
}) => {
  const [selectedZoneId, setSelectedZoneId] = useState<string>('library');
  const [selectedSpot, setSelectedSpot] = useState<string>('도서관 앞 (중앙 분수대)');
  const [selectedTime, setSelectedTime] = useState<string>(TIME_SLOTS[0]);

  const activeZone = INHA_SAFE_ZONES.find((z) => z.id === selectedZoneId) || INHA_SAFE_ZONES[0];

  const handleZoneClick = (zoneId: string, zoneName: string) => {
    setSelectedZoneId(zoneId);
    setSelectedSpot(zoneName);
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    onShowToast(`"${item.title}" 상품 링크를 복사했습니다.`);
  };

  return (
    <div className="flex-1 flex flex-col bg-white overflow-hidden relative">
      {/* Sticky Top Header */}
      <header className="bg-white px-3 py-2.5 flex items-center justify-between border-b border-slate-100 shrink-0 z-20">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="뒤로 가기"
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="text-[16px] font-extrabold text-slate-900">상품 상세</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onShowToast('신고 및 게시글 옵션이 준비되었습니다.')}
            aria-label="더보기"
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <MoreVertical className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onNavigateProfile}
            aria-label="내 프로필"
            className="w-9 h-9 rounded-full bg-[#4338CA] text-white flex items-center justify-center cursor-pointer"
          >
            <User className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto phone-scroll pb-24">
        {/* Hero Photo */}
        <div className="relative h-[230px] bg-slate-100 overflow-hidden">
          <ItemVisual
            imageUrl={item.imageUrl}
            fallbackIcon={item.fallbackIcon}
            alt={item.title}
          />

          {/* Share & Like Floating Buttons */}
          <div className="absolute top-3 right-3 flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              aria-label="공유하기"
              className="w-9 h-9 rounded-full bg-slate-900/55 backdrop-blur-xs text-white flex items-center justify-center hover:bg-slate-900/75 cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onToggleLike(item.id)}
              aria-label="찜하기"
              className="w-9 h-9 rounded-full bg-slate-900/55 backdrop-blur-xs text-white flex items-center justify-center hover:bg-slate-900/75 cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${
                  item.isLiked ? 'fill-[#FF5A36] text-[#FF5A36]' : 'text-white'
                }`}
              />
            </button>
          </div>

          {/* Bottom-left Likes & Views Pill */}
          <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-slate-900/75 backdrop-blur-xs text-white text-[11px] font-semibold flex items-center gap-1.5 tabular-nums">
            <Heart className="w-3.5 h-3.5 fill-[#FF5A36] text-[#FF5A36]" />
            <span>{item.likes}명이 찜함</span>
            <span className="text-slate-400">|</span>
            <Zap className="w-3 h-3 fill-[#FACC15] text-[#FACC15]" />
            <span>조회 {item.views}</span>
          </div>
        </div>

        {/* Item Main Info */}
        <div className="px-4 pt-4 pb-3 space-y-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="bg-[#EEF2FF] text-[#4338CA] font-bold px-2.5 py-1 rounded-md text-[11px]">
              {item.courseTag}
            </span>
            <span className="text-slate-400 font-medium">· {item.timeAgo}</span>
          </div>

          <h1 className="text-[20px] font-extrabold text-slate-900 tracking-tight leading-snug">
            {item.title}
          </h1>

          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-[24px] font-extrabold text-[#4338CA] tabular-nums">
                {item.price.toLocaleString()}
                <span className="text-lg font-bold">원</span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 line-through tabular-nums">
                {item.originalPrice.toLocaleString()}원
              </span>
              <span className="bg-[#FFF1ED] text-[#FF5A36] text-[11px] font-extrabold px-2 py-0.5 rounded-md tabular-nums">
                {item.discountRate}% 할인
              </span>
            </div>
          </div>

          {/* Seller Identity Verification Card */}
          <div className="bg-[#F2F4FC] rounded-2xl p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#4338CA]" />
                <span className="text-xs font-extrabold text-slate-900">판매자 신원 확인됨</span>
              </div>
              <span className="inline-flex items-center gap-1 bg-[#E6F9F0] text-[#059669] text-[10px] font-bold px-2 py-0.5 rounded-full">
                <Shield className="w-3 h-3" />
                공식 인증
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
              <span>{item.seller.department}</span>
              <span className="text-slate-300">·</span>
              <span>{item.seller.studentYear}</span>
              <span className="text-slate-300">·</span>
              <span className="inline-flex items-center gap-0.5 text-[#4338CA] font-bold tabular-nums">
                <Star className="w-3.5 h-3.5 fill-[#4338CA]" />
                매너학점 {item.seller.mannerScore} / 5.0
              </span>
            </div>

            <div className="flex items-start gap-1.5 text-[11px] text-slate-500 leading-snug pt-0.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981] shrink-0 mt-0.5" />
              <span>학생증 및 인하공전 포털 웹메일 2중 인증이 완료된 학우입니다.</span>
            </div>
          </div>

          {/* Description */}
          <div className="pt-1">
            <h2 className="text-xs font-extrabold text-slate-900 mb-1.5">
              상품 상태 및 상세 설명
            </h2>
            <p className="text-[13px] text-slate-700 leading-relaxed">{item.description}</p>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {item.conditionTags.map((tag) => (
                <span
                  key={tag}
                  className="bg-[#F3F5FA] text-slate-600 text-[11px] font-semibold px-2.5 py-1 rounded-lg"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Campus Safe Trade Zone Map */}
          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Navigation className="w-4 h-4 text-[#4338CA]" />
                <h2 className="text-[14px] font-extrabold text-slate-900">
                  캠퍼스 안전거래 구역
                </h2>
              </div>
              <span className="text-[11px] font-bold text-[#4338CA]">CCTV 보호구역</span>
            </div>

            <div className="relative bg-[#EFF2FC] rounded-2xl p-3 h-[134px] overflow-hidden border border-[#E0E7FF]">
              {/* Stylized campus path SVG */}
              <svg
                viewBox="0 0 320 120"
                className="absolute inset-0 w-full h-full pointer-events-none"
                fill="none"
              >
                <path
                  d="M 10 92 Q 110 40, 210 68 T 315 38"
                  stroke="#C7D2FE"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <path
                  d="M 85 18 Q 145 70, 240 108"
                  stroke="#DDE4FF"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>

              {/* Interactive Campus Pin Buttons */}
              <button
                type="button"
                onClick={() => handleZoneClick('library', '도서관 앞 (중앙 분수대)')}
                className={`absolute top-3 left-3 px-2.5 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 shadow-sm transition-all cursor-pointer ${
                  selectedZoneId === 'library'
                    ? 'bg-[#4338CA] text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <MapPin className="w-3 h-3" />
                <span>도서관 앞 (추천)</span>
              </button>

              <button
                type="button"
                onClick={() => handleZoneClick('bldg7', '7호관 1층 로비')}
                className={`absolute top-3 left-[152px] px-2.5 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 shadow-sm transition-all cursor-pointer ${
                  selectedZoneId === 'bldg7'
                    ? 'bg-[#4338CA] text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Store className="w-3 h-3 text-[#4338CA]" />
                <span>7호관 앞</span>
              </button>

              <button
                type="button"
                onClick={() => handleZoneClick('student-hall', '학생회관 1층 라운지')}
                className={`absolute bottom-3 left-[92px] px-2.5 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 shadow-sm transition-all cursor-pointer ${
                  selectedZoneId === 'student-hall'
                    ? 'bg-[#4338CA] text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Building2 className="w-3 h-3 text-[#4338CA]" />
                <span>학생회관 로비</span>
              </button>

              <button
                type="button"
                onClick={() => handleZoneClick('gate', '정문·후문 경비실 앞')}
                className={`absolute bottom-3 right-3 px-2.5 py-1.5 rounded-xl text-[11px] font-bold inline-flex items-center gap-1 shadow-sm transition-all cursor-pointer ${
                  selectedZoneId === 'gate'
                    ? 'bg-[#4338CA] text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Shield className="w-3 h-3 text-[#4338CA]" />
                <span>정문·후문 경비실</span>
              </button>
            </div>

            <div className="flex items-start gap-2 text-[11px] text-[#4338CA] font-medium px-0.5">
              <Users className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                이번 주 이 구역에서{' '}
                <strong className="font-extrabold tabular-nums">{activeZone.weeklyTrades}건</strong>의
                캠퍼스 안전 거래가 완료되었습니다.
              </span>
            </div>
          </div>

          {/* Appointment Scheduling Selectors */}
          <div className="pt-2 space-y-2">
            <h2 className="text-[14px] font-extrabold text-slate-900">약속 조율 및 예약 설정</h2>

            <div className="relative bg-[#F4F6FA] rounded-2xl px-3.5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <MapPin className="w-4 h-4 text-[#4338CA] shrink-0" />
                <select
                  aria-label="희망 장소 선택"
                  value={selectedSpot}
                  onChange={(e) => setSelectedSpot(e.target.value)}
                  className="bg-transparent text-xs font-bold text-slate-800 w-full focus:outline-none appearance-none cursor-pointer pr-6"
                >
                  {INHA_SAFE_ZONES.map((z) => (
                    <option key={z.id} value={z.name}>
                      희망 장소: {z.name}
                    </option>
                  ))}
                </select>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-500 pointer-events-none shrink-0" />
            </div>

            <div className="relative bg-[#F4F6FA] rounded-2xl px-3.5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <Clock className="w-4 h-4 text-[#4338CA] shrink-0" />
                <select
                  aria-label="희망 시간 선택"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="bg-transparent text-xs font-bold text-slate-800 w-full focus:outline-none appearance-none cursor-pointer pr-6"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      희망 시간: {slot}
                    </option>
                  ))}
                </select>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-500 pointer-events-none shrink-0" />
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Dual Action Bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-100 p-3.5 space-y-2 z-20">
        <button
          type="button"
          onClick={() => onOpenChat(item, selectedSpot, selectedTime)}
          className="w-full py-3 rounded-2xl bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#4338CA] font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <MessageSquare className="w-4 h-4" />
          <span>채팅으로 연락하기</span>
        </button>

        <button
          type="button"
          onClick={() => onReserveItem(item, selectedSpot, selectedTime)}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#FF613D] to-[#F94D28] hover:brightness-105 text-white font-extrabold text-sm shadow-[0_6px_18px_rgba(249,77,40,0.28)] flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <Calendar className="w-4 h-4" />
          <span>{item.isReserved ? '예약 내역 채팅에서 확인하기' : '거래 예약하기'}</span>
        </button>
      </div>
    </div>
  );
};
