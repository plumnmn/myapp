import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  Footprints,
  Handshake,
  MapPin,
  Phone,
  Pin,
  Plus,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import { ItemCategory, ItemCondition, MarketItem, StudentProfile } from '../types/market';

interface ScreenItemRegisterProps {
  profile: StudentProfile;
  onBack: () => void;
  onNavigateProfile: () => void;
  onSubmitItem: (item: MarketItem) => void;
  onShowToast: (msg: string) => void;
}

type RegisterCategory = Exclude<ItemCategory, '전체'>;

const CATEGORY_AI_PRESETS: Record<
  RegisterCategory,
  {
    avgPrice: number;
    avgDays: string;
    totalTrades: string;
    icon: MarketItem['fallbackIcon'];
    sampleImage: string;
  }
> = {
  전공서적: {
    avgPrice: 14500,
    avgDays: '2.3일',
    totalTrades: '1,247건',
    icon: 'book',
    sampleImage: '/src/assets/images/item_engineering_math_1796098506034.jpg',
  },
  '노트북/노트': {
    avgPrice: 590000,
    avgDays: '1.8일',
    totalTrades: '482건',
    icon: 'laptop',
    sampleImage: '/src/assets/images/item_macbook_air_1796098506288.jpg',
  },
  실습기자재: {
    avgPrice: 38000,
    avgDays: '2.9일',
    totalTrades: '315건',
    icon: 'calculator',
    sampleImage: '',
  },
  학과잠바: {
    avgPrice: 35000,
    avgDays: '1.5일',
    totalTrades: '624건',
    icon: 'jacket',
    sampleImage: '/src/assets/images/item_varsity_jacket_1796098506447.jpg',
  },
  자취용품: {
    avgPrice: 42000,
    avgDays: '2.1일',
    totalTrades: '539건',
    icon: 'appliance',
    sampleImage: '/src/assets/images/item_air_fryer_1796098507281.jpg',
  },
};

const CONDITION_HELPERS: Record<ItemCondition, string> = {
  미개봉: '포장 미개봉 새 상품',
  최상: '사용감 거의 없는 S급',
  상: '깨끗하게 관리된 서적',
  중: '생활 흔적이 있는 편한 상태',
};

const ZONES = ['도서관 앞', '7호관 앞', '학생회관 로비', '정문·후문'];

export const ScreenItemRegister: React.FC<ScreenItemRegisterProps> = ({
  profile,
  onBack,
  onNavigateProfile,
  onSubmitItem,
  onShowToast,
}) => {
  const [category, setCategory] = useState<RegisterCategory>('전공서적');
  const [title, setTitle] = useState('');
  const [priceInput, setPriceInput] = useState('15,000');
  const [freeShippingCampus, setFreeShippingCampus] = useState(true);
  const [acceptOffer, setAcceptOffer] = useState(false);
  const [condition, setCondition] = useState<ItemCondition>('상');
  const [description, setDescription] = useState('');
  const [selectedZones, setSelectedZones] = useState<string[]>(['도서관 앞', '7호관 앞']);
  const [photos, setPhotos] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const preset = CATEGORY_AI_PRESETS[category];

  const handlePriceChange = (val: string) => {
    const numeric = val.replace(/\D/g, '');
    if (!numeric) {
      setPriceInput('');
      return;
    }
    setPriceInput(Number(numeric).toLocaleString());
  };

  const applyAiPrice = () => {
    setPriceInput(preset.avgPrice.toLocaleString());
    onShowToast(`AI 추천 적정가 ${preset.avgPrice.toLocaleString()}원을 적용했습니다.`);
  };

  const toggleZone = (zone: string) => {
    setSelectedZones((prev) =>
      prev.includes(zone) ? prev.filter((z) => z !== zone) : [...prev, zone]
    );
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotos((prev) => [...prev, reader.result as string].slice(0, 10));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGuideSlotClick = (slotName: string) => {
    if (photos.length >= 10) return;
    if (preset.sampleImage && !photos.includes(preset.sampleImage)) {
      setPhotos((prev) => [...prev, preset.sampleImage]);
      onShowToast(`${slotName} 사진이 등록되었습니다.`);
    } else {
      fileInputRef.current?.click();
    }
  };

  const handleSubmit = () => {
    const cleanTitle = title.trim() || '2024 공학수학 8판 (깨끗함)';
    const numericPrice = Number(priceInput.replace(/\D/g, '')) || preset.avgPrice;
    const originalPrice = Math.round(numericPrice * 2.1);
    const discountRate = Math.max(10, Math.round((1 - numericPrice / originalPrice) * 100));

    const newItem: MarketItem = {
      id: `item-${Date.now()}`,
      title: cleanTitle,
      price: numericPrice,
      originalPrice,
      discountRate,
      category,
      department: profile.department,
      courseTag: `${profile.department} 학우 추천`,
      timeAgo: '방금 전 등록',
      likes: 0,
      views: 1,
      isLiked: false,
      imageUrl: photos[0] || preset.sampleImage,
      fallbackIcon: preset.icon,
      topBadge: { label: '방금 등록', tone: 'orange' },
      bottomBadge: { label: '검증완료', tone: 'white' },
      condition,
      conditionTags: [
        `상태 ${condition}`,
        freeShippingCampus ? '캠퍼스 직거래' : '택배/직거래',
        acceptOffer ? '가격 제안 가능' : '정찰제',
      ],
      description:
        description.trim() ||
        `${profile.department} 학우가 올린 ${cleanTitle}입니다. ${
          selectedZones.length > 0 ? selectedZones.join(', ') : '도서관 앞'
        }에서 안전하게 직거래해요!`,
      preferredZones: selectedZones.length > 0 ? selectedZones : ['도서관 앞'],
      seller: {
        name: profile.name,
        department: profile.department,
        studentYear: profile.studentYear,
        mannerScore: profile.mannerScore,
        tradeCount: profile.tradeCount,
        verified: true,
      },
      freeShippingCampus,
      acceptOffer,
    };

    onSubmitItem(newItem);
  };

  return (
    <div className="flex-1 flex flex-col bg-white overflow-hidden">
      {/* Header */}
      <header className="bg-white px-3 py-2.5 flex items-center justify-between border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="뒤로 가기"
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-[15px] font-extrabold text-slate-900 leading-tight">물품 등록</h1>
            <p className="text-[11px] text-slate-500 font-medium">인하공업전문대학 캠퍼스</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onShowToast('인하공전 학생 안전거래 고객센터: 교내 학생지원팀')}
            aria-label="문의"
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <Phone className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onNavigateProfile}
            aria-label="프로필"
            className="w-9 h-9 rounded-full bg-[#4338CA] text-white flex items-center justify-center cursor-pointer"
          >
            <User className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Scrollable Form */}
      <div className="flex-1 overflow-y-auto phone-scroll px-4 pt-3.5 pb-8 space-y-4">
        {/* AI Smart Price Recommendation Card */}
        <div className="rounded-2xl bg-gradient-to-br from-[#F3F4FF] to-[#EAEDFF] p-3.5 border border-[#E0E7FF]">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-[#4338CA] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-xs font-extrabold text-slate-900">AI 가격 추천</span>
                <span className="bg-[#E0E7FF] text-[#4338CA] text-[10px] font-bold px-2 py-0.5 rounded-full">
                  스마트 예측
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                비슷한 {category} 평균 판매가{' '}
                <strong className="text-[#4338CA] underline underline-offset-2 tabular-nums">
                  {preset.avgPrice.toLocaleString()}원
                </strong>{' '}
                · 평균 <strong className="text-[#4338CA] tabular-nums">{preset.avgDays}</strong> 내 거래
                완료!
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl px-3 py-2 flex items-center justify-between gap-2 shadow-2xs">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
              <CheckCircle2 className="w-3.5 h-3.5 fill-[#10B981] text-white shrink-0" />
              <span>적정가 입력 시 빠른 매칭 확률 94%</span>
            </div>
            <button
              type="button"
              onClick={applyAiPrice}
              className="text-[11px] font-extrabold text-[#4338CA] underline underline-offset-2 shrink-0 hover:text-[#312E81] cursor-pointer tabular-nums"
            >
              {preset.avgPrice.toLocaleString()}원 적용
            </button>
          </div>
        </div>

        {/* Photo Upload Section */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold text-slate-900">
              물품 사진 <span className="text-[#FF5A36]">*</span>
            </span>
            <span className="text-[11px] text-slate-400 font-medium">최대 10장</span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-[74px] h-[74px] rounded-2xl bg-[#F4F6FA] border border-slate-200/80 flex flex-col items-center justify-center shrink-0 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Camera className="w-5 h-5 text-slate-700 mb-1" />
              <span className="text-[10px] font-bold text-slate-700">사진 추가</span>
              <span className="text-[10px] font-semibold text-[#4338CA] tabular-nums">
                {photos.length}/10
              </span>
            </button>

            {photos.map((src, idx) => (
              <div
                key={idx}
                className="relative w-[74px] h-[74px] rounded-2xl overflow-hidden border border-slate-200 shrink-0"
              >
                <img src={src} alt={`업로드 사진 ${idx + 1}`} className="w-full h-full object-cover" />
              </div>
            ))}

            {['정면', '필기 유무', '모서리 손상'].map((guide) => (
              <button
                key={guide}
                type="button"
                onClick={() => handleGuideSlotClick(guide)}
                className="w-[74px] h-[74px] rounded-2xl bg-[#F9FAFC] border border-dashed border-slate-200 flex flex-col items-center justify-center shrink-0 hover:border-[#4338CA]/50 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4 text-slate-400 mb-1" />
                <span className="text-[10px] font-medium text-slate-400">{guide}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Category Pills */}
        <div>
          <span className="block text-xs font-extrabold text-slate-900 mb-2">카테고리</span>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {(Object.keys(CATEGORY_AI_PRESETS) as RegisterCategory[]).map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#4338CA] text-white shadow-xs'
                      : 'bg-[#F4F6FA] text-slate-600 hover:bg-slate-200/60'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Title */}
        <div>
          <label htmlFor="item-title-input" className="block text-xs font-extrabold text-slate-900 mb-1.5">
            글 제목
          </label>
          <input
            id="item-title-input"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="글 제목을 입력하세요 (예: 2024 공학수학 8판)"
            className="w-full bg-[#F4F5F8] rounded-2xl px-4 py-3 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#4338CA]/30 transition-all"
          />
        </div>

        {/* Price */}
        <div>
          <label htmlFor="item-price-input" className="block text-xs font-extrabold text-slate-900 mb-1.5">
            판매 가격
          </label>
          <div className="bg-[#F4F5F8] rounded-2xl px-4 py-3 flex items-center justify-between focus-within:bg-white focus-within:ring-2 focus-within:ring-[#4338CA]/30 transition-all">
            <input
              id="item-price-input"
              type="text"
              inputMode="numeric"
              value={priceInput}
              onChange={(e) => handlePriceChange(e.target.value)}
              placeholder="15,000"
              className="bg-transparent text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none flex-1 tabular-nums"
            />
            <span className="text-xs font-bold text-slate-500 pl-2">원</span>
          </div>

          {/* Toggles */}
          <div className="mt-3 space-y-2.5">
            <button
              type="button"
              onClick={() => setFreeShippingCampus((prev) => !prev)}
              className="w-full flex items-center justify-between py-0.5 cursor-pointer"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                <Footprints className="w-4 h-4 text-[#10B981]" />
                <span>배송비 없는 캠퍼스 직거래</span>
              </div>
              <span
                className={`w-4 h-4 rounded-sm flex items-center justify-center transition-colors ${
                  freeShippingCampus
                    ? 'bg-[#4338CA] text-white'
                    : 'border border-slate-300 bg-white'
                }`}
              >
                {freeShippingCampus && <Check className="w-3 h-3" strokeWidth={3} />}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAcceptOffer((prev) => !prev)}
              className="w-full flex items-center justify-between py-0.5 cursor-pointer"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                <Handshake className="w-4 h-4 text-[#4338CA]" />
                <span>가격 제안 받기</span>
              </div>
              <span
                className={`w-4 h-4 rounded-sm flex items-center justify-center transition-colors ${
                  acceptOffer ? 'bg-[#4338CA] text-white' : 'border border-slate-300 bg-white'
                }`}
              >
                {acceptOffer && <Check className="w-3 h-3" strokeWidth={3} />}
              </span>
            </button>
          </div>
        </div>

        {/* Item Condition */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-extrabold text-slate-900">상품 상태</span>
            <span className="text-[11px] font-medium text-slate-500">
              {CONDITION_HELPERS[condition]}
            </span>
          </div>

          <div className="bg-[#F4F5F8] p-1 rounded-2xl grid grid-cols-4 gap-1">
            {(['미개봉', '최상', '상', '중'] as ItemCondition[]).map((cond) => {
              const active = condition === cond;
              return (
                <button
                  key={cond}
                  type="button"
                  onClick={() => setCondition(cond)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-[#4338CA] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cond}
                </button>
              );
            })}
          </div>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="item-desc-input" className="block text-xs font-extrabold text-slate-900 mb-1.5">
            상세 설명
          </label>
          <textarea
            id="item-desc-input"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="인하공전 학우들을 위해 도서 상태, 필기 유무, 직거래 선호 장소를 자세히 적어주세요."
            className="w-full bg-[#F4F5F8] rounded-2xl p-3.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#4338CA]/30 resize-none leading-relaxed"
          />
        </div>

        {/* Preferred Trade Zones */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#4338CA]" />
              <span className="text-xs font-extrabold text-slate-900">희망 거래 구역</span>
            </div>
            <span className="text-[11px] font-bold text-[#4338CA]">다중 선택 가능</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {ZONES.map((zone) => {
              const active = selectedZones.includes(zone);
              return (
                <button
                  key={zone}
                  type="button"
                  onClick={() => toggleZone(zone)}
                  className={`px-3 py-3 rounded-2xl flex items-center gap-2.5 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#EEF2FF] text-slate-900 border border-[#C7D2FE]'
                      : 'bg-[#F8F9FC] text-slate-600 border border-transparent hover:bg-slate-100'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-sm flex items-center justify-center shrink-0 ${
                      active ? 'bg-[#4338CA] text-white' : 'bg-white border border-slate-200'
                    }`}
                  >
                    {active && <Check className="w-3 h-3" strokeWidth={3} />}
                  </span>
                  <span className="truncate">{zone}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Social Proof Strips */}
        <div className="space-y-2 pt-1">
          <div className="bg-[#EEF2FF]/80 rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-full bg-[#E0E7FF] text-[#4338CA] flex items-center justify-center shrink-0">
              <Users className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-semibold text-slate-700">
              이 카테고리 누적{' '}
              <strong className="text-[#4338CA] tabular-nums">{preset.totalTrades}</strong> 거래 완료
            </span>
          </div>

          <div className="bg-[#EBF2FE] rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-full bg-white text-[#FF5A36] flex items-center justify-center shrink-0 shadow-2xs">
              <Pin className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-semibold text-slate-700">
              같은 과 학생 중 <strong className="text-[#FF5A36] tabular-nums">83%</strong>가 학기 말
              중고거래를 해요
            </span>
          </div>
        </div>

        {/* Submit CTA */}
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#FF613D] to-[#F94D28] hover:brightness-105 active:scale-[0.99] text-white font-extrabold text-[15px] shadow-[0_8px_20px_rgba(249,77,40,0.3)] flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <span>등록 완료하기</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
