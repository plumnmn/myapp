import React, { useMemo, useState } from 'react';
import {
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  Heart,
  Laptop,
  MapPin,
  Search,
  ShieldCheck,
  Shirt,
  SlidersHorizontal,
  User,
  Utensils,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { CAMPUS_HERO_IMAGE, INHA_SAFE_ZONES } from '../data/mockData';
import { ItemCategory, MarketItem, StudentProfile } from '../types/market';
import { ItemVisual } from './ItemVisual';

interface ScreenHomeProps {
  items: MarketItem[];
  profile: StudentProfile;
  selectedCategory: ItemCategory;
  onSelectCategory: (cat: ItemCategory) => void;
  onSelectItem: (item: MarketItem) => void;
  onToggleLike: (itemId: string) => void;
  onNavigateProfile: () => void;
  showCategoryExplorer?: boolean;
}

const CATEGORIES: { label: ItemCategory; icon?: React.ReactNode }[] = [
  { label: '전체' },
  { label: '전공서적', icon: <BookOpen className="w-3.5 h-3.5" /> },
  { label: '노트북/노트', icon: <Laptop className="w-3.5 h-3.5" /> },
  { label: '실습기자재', icon: <Wrench className="w-3.5 h-3.5" /> },
  { label: '학과잠바', icon: <Shirt className="w-3.5 h-3.5" /> },
  { label: '자취용품', icon: <Utensils className="w-3.5 h-3.5" /> },
];

type SortOption = '최신순' | '인기순' | '낮은가격순';

export const ScreenHome: React.FC<ScreenHomeProps> = ({
  items,
  profile,
  selectedCategory,
  onSelectCategory,
  onSelectItem,
  onToggleLike,
  onNavigateProfile,
  showCategoryExplorer = false,
}) => {
  const [sortBy, setSortBy] = useState<SortOption>('최신순');
  const [deptFilterOn, setDeptFilterOn] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSafeZoneModal, setShowSafeZoneModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const filteredItems = useMemo(() => {
    let list = [...items];

    if (selectedCategory !== '전체') {
      list = list.filter((item) => item.category === selectedCategory);
    }

    if (deptFilterOn) {
      list = list.filter((item) => item.department === profile.department);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.department.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      );
    }

    if (sortBy === '인기순') {
      list.sort((a, b) => b.likes - a.likes);
    } else if (sortBy === '낮은가격순') {
      list.sort((a, b) => a.price - b.price);
    }

    return list;
  }, [items, selectedCategory, deptFilterOn, profile.department, searchQuery, sortBy]);

  const cycleSort = () => {
    const order: SortOption[] = ['최신순', '인기순', '낮은가격순'];
    const next = order[(order.indexOf(sortBy) + 1) % order.length];
    setSortBy(next);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F7F8FC] overflow-hidden relative">
      {/* Top App Bar */}
      <header className="bg-white px-4 py-3 flex items-center justify-between border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-6 h-6 text-[#4338CA]" strokeWidth={2.2} />
          <span className="text-[17px] font-extrabold text-slate-900 tracking-tight">
            {showCategoryExplorer ? '카테고리 탐색' : '인하공전 마켓'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNotifications((prev) => !prev)}
            aria-label="알림 보기"
            className="relative w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[#FF5A36]" />
          </button>

          <button
            type="button"
            onClick={onNavigateProfile}
            aria-label="내 프로필"
            className="w-9 h-9 rounded-full bg-[#4338CA] text-white flex items-center justify-center shadow-xs hover:bg-[#3730A3] transition-colors cursor-pointer"
          >
            <User className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Live Safe Zone Banner */}
      <button
        type="button"
        onClick={() => setShowSafeZoneModal(true)}
        className="w-full bg-[#EEF2FF] px-4 py-2 flex items-center justify-between text-[11px] shrink-0 hover:bg-[#E5EBFF] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#10B981] shrink-0" />
          <MapPin className="w-3.5 h-3.5 text-[#4338CA] shrink-0" />
          <span className="font-bold text-[#4338CA] truncate">
            현재 안전존: 학생회관 1층 라운지
          </span>
        </div>
        <span className="text-slate-500 font-semibold shrink-0 tabular-nums">
          직거래 42건 진행 중
        </span>
      </button>

      {/* Scrollable Feed */}
      <div className="flex-1 overflow-y-auto phone-scroll px-3.5 pt-3 pb-20 space-y-3.5">
        {showCategoryExplorer ? (
          /* Category Explorer Search & Department Tiles */
          <div className="space-y-3">
            <div className="bg-white rounded-2xl px-3.5 py-2.5 flex items-center gap-2 border border-slate-200/80 shadow-2xs">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="전공서적, 학과명, 맥북 등 검색"
                className="w-full text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.filter((c) => c.label !== '전체').map((cat) => {
                const count = items.filter((i) => i.category === cat.label).length;
                const active = selectedCategory === cat.label;
                return (
                  <button
                    key={cat.label}
                    type="button"
                    onClick={() => onSelectCategory(active ? '전체' : cat.label)}
                    className={`rounded-2xl p-3 text-left border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#4338CA] text-white border-[#4338CA] shadow-sm'
                        : 'bg-white text-slate-800 border-slate-100 hover:border-[#4338CA]/30'
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-xl flex items-center justify-center mb-2 ${
                        active ? 'bg-white/20 text-white' : 'bg-[#EEF2FF] text-[#4338CA]'
                      }`}
                    >
                      {cat.icon}
                    </div>
                    <div className="text-xs font-bold leading-tight">{cat.label}</div>
                    <div
                      className={`text-[10px] mt-0.5 tabular-nums ${
                        active ? 'text-indigo-100' : 'text-slate-400'
                      }`}
                    >
                      {count}개 매물
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Screen 2 Hero Banner */
          <div className="relative rounded-2xl overflow-hidden h-[138px] shadow-[0_10px_24px_rgba(67,56,202,0.2)]">
            <img
              src={CAMPUS_HERO_IMAGE}
              alt="인하공업전문대학교 캠퍼스 전경"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#3125B5]/90 via-[#4338CA]/78 to-[#4F46E5]/55" />
            <div className="absolute inset-0 p-4 flex flex-col justify-end text-white">
              <div className="mb-2">
                <span className="inline-flex items-center gap-1 bg-[#FF5A36] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
                  <Zap className="w-3 h-3 fill-white" />
                  캠퍼스 퀵거래
                </span>
              </div>
              <h2 className="text-[17px] font-extrabold leading-tight tracking-tight mb-1">
                공강 30분, 도서관 앞 직거래 가능!
              </h2>
              <p className="text-[11px] text-indigo-100 font-medium">
                배송비 0원, 사기 걱정 없는 우리 학교 재학생 안심 거래
              </p>
            </div>
          </div>
        )}

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.label;
            return (
              <button
                key={cat.label}
                type="button"
                onClick={() => onSelectCategory(cat.label)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#4338CA] text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200/80 hover:border-slate-300'
                }`}
              >
                {cat.icon && (
                  <span className={active ? 'text-white' : 'text-[#4338CA]'}>{cat.icon}</span>
                )}
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Feed Section Header */}
        <div className="flex items-center justify-between pt-0.5">
          <div className="flex items-center gap-1.5">
            <h3 className="text-[15px] font-extrabold text-slate-900">방금 올라온 꿀매물</h3>
            <span className="w-2 h-2 rounded-full bg-[#FF5A36]" />
            {deptFilterOn && (
              <span className="text-[11px] font-bold text-[#4338CA] ml-1">
                ({profile.department})
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={cycleSort}
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <span>{sortBy}</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 2-Column Product Grid */}
        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-slate-100">
            <p className="text-sm font-bold text-slate-700 mb-1">조건에 맞는 매물이 없어요</p>
            <p className="text-xs text-slate-400 mb-3">
              카테고리나 우리 학과 필터를 해제해 보세요.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('전체');
                setDeptFilterOn(false);
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-xl bg-[#EEF2FF] text-[#4338CA] text-xs font-bold cursor-pointer"
            >
              전체 매물 보기
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                onClick={() => onSelectItem(item)}
                className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-[0_6px_18px_rgba(67,56,202,0.12)] transition-all cursor-pointer flex flex-col"
              >
                {/* Photo Area */}
                <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                  <ItemVisual
                    imageUrl={item.imageUrl}
                    fallbackIcon={item.fallbackIcon}
                    alt={item.title}
                  />

                  {/* Top-right Social Proof / Urgency Badge */}
                  {item.topBadge && (
                    <span
                      className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 shadow-xs ${
                        item.topBadge.tone === 'orange'
                          ? 'bg-[#FF5A36] text-white'
                          : 'bg-slate-900/75 text-white backdrop-blur-xs'
                      }`}
                    >
                      {item.topBadge.tone === 'dark' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A36]" />
                      )}
                      {item.topBadge.label}
                    </span>
                  )}

                  {/* Bottom-left Verification / Discount Badge */}
                  {item.bottomBadge && (
                    <span
                      className={`absolute bottom-2 left-2 px-2 py-0.5 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 shadow-xs ${
                        item.bottomBadge.tone === 'orange'
                          ? 'bg-[#FF5A36] text-white'
                          : item.bottomBadge.tone === 'green'
                          ? 'bg-[#10B981] text-white'
                          : 'bg-white/95 text-slate-800'
                      }`}
                    >
                      {item.bottomBadge.tone === 'white' &&
                        item.bottomBadge.label === '검증완료' && (
                          <CheckCircle2 className="w-3 h-3 fill-[#10B981] text-white" />
                        )}
                      {item.bottomBadge.label}
                    </span>
                  )}

                  {item.isReserved && (
                    <div className="absolute inset-0 bg-slate-900/45 flex items-center justify-center">
                      <span className="px-2.5 py-1 rounded-full bg-white text-slate-900 text-[11px] font-extrabold">
                        예약중
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Content */}
                <div className="p-2.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="text-[13px] font-bold text-slate-900 line-clamp-1 mb-1">
                      {item.title}
                    </h4>
                    <div className="flex items-baseline gap-1.5 flex-wrap mb-2">
                      <span className="text-[14px] font-extrabold text-[#4338CA] tabular-nums">
                        {item.price.toLocaleString()}원
                      </span>
                      <span className="text-[10px] text-slate-400 line-through tabular-nums">
                        {item.originalPrice.toLocaleString()}원
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-50">
                    <span className="inline-flex items-center gap-1 bg-[#F3F5FA] text-slate-600 text-[10px] font-semibold px-1.5 py-0.5 rounded-md truncate max-w-[105px]">
                      <ShieldCheck className="w-3 h-3 text-[#4338CA] shrink-0" />
                      <span className="truncate">{item.department}</span>
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleLike(item.id);
                      }}
                      aria-label="찜하기"
                      className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-slate-500 hover:text-[#FF5A36] cursor-pointer tabular-nums"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          item.isLiked ? 'fill-[#FF5A36] text-[#FF5A36]' : 'text-slate-400'
                        }`}
                      />
                      <span className={item.isLiked ? 'text-[#FF5A36] font-bold' : ''}>
                        {item.likes}
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Offline Safe Trade Guarantee Banner */}
        <button
          type="button"
          onClick={() => setShowSafeZoneModal(true)}
          className="w-full bg-white rounded-2xl p-3.5 border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.04)] flex items-center justify-between gap-3 text-left hover:border-[#FF5A36]/40 transition-colors cursor-pointer relative overflow-hidden"
        >
          <span className="absolute left-0 top-0 bottom-0 w-1 bg-[#FF5A36]" />
          <div className="flex items-center gap-3 pl-1">
            <div className="w-9 h-9 rounded-full bg-[#FFF1ED] text-[#FF5A36] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-slate-900">
                오프라인 직거래로 사기 위험 ZERO!
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                캠퍼스 지정 안전거래구역 5곳 지도 확인하기
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        </button>
      </div>

      {/* Floating Department Filter Toggle Button */}
      <div className="pointer-events-none absolute bottom-3 left-0 right-0 flex justify-center z-20">
        <button
          type="button"
          onClick={() => setDeptFilterOn((prev) => !prev)}
          className={`pointer-events-auto inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold shadow-[0_6px_18px_rgba(15,23,42,0.22)] transition-all cursor-pointer ${
            deptFilterOn
              ? 'bg-[#4338CA] text-white'
              : 'bg-[#1F2937] text-white hover:bg-[#111827]'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>{deptFilterOn ? `${profile.department}만 보는 중` : '우리 학과 필터 적용'}</span>
        </button>
      </div>

      {/* Notification Dropdown Sheet */}
      {showNotifications && (
        <div className="absolute top-14 right-3 w-72 bg-white rounded-2xl shadow-xl border border-slate-100 p-3.5 z-40">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-extrabold text-slate-900">캠퍼스 알림</span>
            <button
              type="button"
              onClick={() => setShowNotifications(false)}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-2 text-[11px]">
            <div className="p-2.5 rounded-xl bg-[#EEF2FF]/70">
              <p className="font-bold text-[#4338CA]">기계공학과 새 전공서적 등록</p>
              <p className="text-slate-600 mt-0.5">공학수학 8판 (Kreyszig) · 15,000원</p>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50">
              <p className="font-bold text-slate-800">화요일 공강 직거래 추천</p>
              <p className="text-slate-500 mt-0.5">도서관 앞 분수대에서 47건 성사 중</p>
            </div>
          </div>
        </div>
      )}

      {/* Campus Safe Zone Map Modal */}
      {showSafeZoneModal && (
        <div className="absolute inset-0 z-40 bg-slate-900/50 backdrop-blur-xs flex items-end justify-center">
          <div className="bg-white w-full rounded-t-3xl p-5 shadow-2xl max-h-[82%] overflow-y-auto">
            <div className="w-10 h-1 rounded-full bg-slate-200 mx-auto mb-3" />
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  인하공전 지정 안전거래구역 5곳
                </h3>
                <p className="text-[11px] text-slate-500">
                  교내 CCTV 상시 녹화 및 유동인구가 많은 안심 스팟
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSafeZoneModal(false)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {INHA_SAFE_ZONES.map((zone) => (
                <div
                  key={zone.id}
                  className="p-3 rounded-2xl bg-[#F6F8FD] border border-slate-100 flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-900">{zone.name}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#4338CA]">
                        {zone.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">{zone.detail}</p>
                  </div>
                  <div className="text-right shrink-0 pl-2">
                    <div className="text-xs font-extrabold text-[#4338CA] tabular-nums">
                      주간 {zone.weeklyTrades}건
                    </div>
                    <div className="text-[10px] text-[#10B981] font-bold">CCTV 보호</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
