import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  CreditCard,
  Lightbulb,
  LogOut,
  MapPin,
  Pin,
  Settings,
  ShieldCheck,
  Star,
  User,
  Users,
  X,
} from 'lucide-react';
import { StudentProfile, TradeRecord } from '../types/market';
import { ItemVisual } from './ItemVisual';

interface ScreenProfileProps {
  profile: StudentProfile;
  tradeHistory: TradeRecord[];
  onBack: () => void;
  onLinkMobileId: () => void;
  onLogout: () => void;
  onShowToast: (msg: string) => void;
}

export const ScreenProfile: React.FC<ScreenProfileProps> = ({
  profile,
  tradeHistory,
  onBack,
  onLinkMobileId,
  onLogout,
  onShowToast,
}) => {
  const [showMannerInfo, setShowMannerInfo] = useState(false);
  const [activeTab, setActiveTab] = useState<'sale' | 'purchase'>('sale');
  const [showSettings, setShowSettings] = useState(false);

  const trustPoints =
    (profile.webmailVerified ? 20 : 0) +
    Math.min(46, profile.tradeCount * 2) +
    Math.round(profile.promiseRate * 0.2) +
    (profile.mobileIdLinked ? 10 : 0);

  const filteredHistory = tradeHistory.filter((item) => item.type === activeTab);

  return (
    <div className="flex-1 flex flex-col bg-[#F7F8FC] overflow-hidden relative">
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
          <span className="text-[16px] font-extrabold text-slate-900">학생 프로필</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            aria-label="계정 설정"
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <Settings className="w-5 h-5" />
          </button>
          <div className="w-9 h-9 rounded-full bg-[#4338CA] text-white flex items-center justify-center">
            <User className="w-4 h-4" />
          </div>
        </div>
      </header>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto phone-scroll px-3.5 pt-3.5 pb-6 space-y-3.5">
        {/* Student Identity Card */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-2xs flex items-center gap-3.5">
          <div className="relative shrink-0">
            <div className="w-16 h-16 rounded-full overflow-hidden ring-2 ring-[#EEF2FF]">
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#10B981] border-2 border-white text-white flex items-center justify-center">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h2 className="text-lg font-extrabold text-slate-900">{profile.name}</h2>
              <span className="inline-flex items-center gap-1 bg-[#4338CA] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                <ShieldCheck className="w-3 h-3" />
                {profile.department} | {profile.studentYear}
              </span>
            </div>
            <div className="flex items-center gap-1 text-[11px] font-bold text-[#10B981]">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">인하공업전문대학교 재학생 인증 완료</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5 truncate tabular-nums">
              {profile.email}
            </p>
          </div>
        </div>

        {/* Manner Score Card */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-2xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-900">매너학점</span>
            <span className="text-[11px] text-slate-400 font-medium">누적 평점 관리</span>
          </div>

          <div className="flex items-baseline justify-center gap-1 pt-1">
            <span className="text-[32px] font-extrabold text-[#4338CA] leading-none tabular-nums">
              {profile.mannerScore.toFixed(1)}
            </span>
            <span className="text-sm font-bold text-slate-400 tabular-nums">/ 5.0</span>
          </div>

          <div className="h-2.5 bg-[#EEF2FF] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#4338CA] rounded-full transition-all"
              style={{ width: `${(profile.mannerScore / 5) * 100}%` }}
            />
          </div>

          <div className="flex items-center justify-center gap-1.5">
            <div className="flex items-center gap-0.5 text-[#FF5A36]">
              {[...Array(5)].map((_, idx) => (
                <Star key={idx} className="w-3.5 h-3.5 fill-[#FF5A36]" />
              ))}
            </div>
            <span className="text-[11px] text-slate-500 font-medium tabular-nums">
              (거래 {profile.tradeCount}회 기반)
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowMannerInfo((prev) => !prev)}
            className="w-full bg-[#F5F7FC] hover:bg-[#EDF0FA] rounded-xl px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-slate-800 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-[#4338CA]" />
              매너학점이란?
            </span>
            {showMannerInfo ? (
              <ChevronUp className="w-4 h-4 text-slate-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500" />
            )}
          </button>

          {showMannerInfo && (
            <div className="bg-[#EEF2FF]/60 rounded-xl p-3 text-[11px] text-slate-600 leading-relaxed">
              매너학점은 인하공전 학우들과의 공강 직거래 시간 준수, 물품 상태 정확도, 후기
              평점을 종합한 캠퍼스 신뢰 지표입니다. 4.5 이상이면 우선 매칭 혜택을 받아요.
            </div>
          )}
        </div>

        {/* Trust Index Breakdown */}
        <div>
          <div className="flex items-center justify-between mb-2 px-0.5">
            <span className="text-xs font-extrabold text-slate-900">신뢰지수 구성 요소</span>
            <span className="text-[11px] font-extrabold text-[#4338CA] tabular-nums">
              총 {trustPoints}점 획득
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 divide-y divide-slate-100 overflow-hidden shadow-2xs">
            <div className="px-3.5 py-3 flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 font-semibold text-slate-800">
                <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                웹메일 인증
              </span>
              <span className="font-extrabold text-[#4338CA] tabular-nums">+20pt</span>
            </div>

            <div className="px-3.5 py-3 flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 font-semibold text-slate-800">
                <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                거래 완료 {profile.tradeCount}회
              </span>
              <span className="font-extrabold text-[#4338CA] tabular-nums">+46pt</span>
            </div>

            <div className="px-3.5 py-3 flex items-center justify-between text-xs">
              <span className="flex items-center gap-2 font-semibold text-slate-800">
                <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                약속 이행률 {profile.promiseRate}%
              </span>
              <span className="font-extrabold text-[#4338CA] tabular-nums">+20pt</span>
            </div>

            <div
              className={`px-3.5 py-3 flex items-center justify-between text-xs ${
                profile.mobileIdLinked ? 'bg-white' : 'bg-[#F8F9FC]'
              }`}
            >
              <span
                className={`flex items-center gap-2 font-semibold ${
                  profile.mobileIdLinked ? 'text-slate-800' : 'text-slate-400'
                }`}
              >
                {profile.mobileIdLinked ? (
                  <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-300" />
                )}
                모바일 학생증 연동
              </span>
              <span
                className={`font-extrabold tabular-nums ${
                  profile.mobileIdLinked ? 'text-[#4338CA]' : 'text-slate-400'
                }`}
              >
                {profile.mobileIdLinked ? '+10pt' : '+10pt (미완성)'}
              </span>
            </div>
          </div>
        </div>

        {/* Top 8% Trust Social Proof */}
        <div className="bg-[#EEF1FA] rounded-2xl p-3.5 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-full bg-[#E0E7FF] text-[#4338CA] flex items-center justify-center shrink-0 mt-0.5">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-extrabold text-[#4338CA]">상위 8% 신뢰도</h3>
              <p className="text-[11px] text-slate-700 leading-relaxed mt-0.5">
                인하공전 캠퍼스 마켓 전체 학우 중 매너학점 4.8 이상은 상위 8%에 해당해요!
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl px-3 py-2 flex items-center gap-2 text-[11px] text-[#4338CA] font-medium">
            <Pin className="w-3.5 h-3.5 shrink-0" />
            <span>비슷한 {profile.studentYear} 학생 중 71%가 이미 프로필을 완성했어요</span>
          </div>
        </div>

        {/* Link Mobile Student ID CTA */}
        <button
          type="button"
          onClick={() => {
            if (profile.mobileIdLinked) {
              onShowToast('이미 모바일 학생증이 연동되어 있습니다!');
            } else {
              onLinkMobileId();
            }
          }}
          className={`w-full py-3.5 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
            profile.mobileIdLinked
              ? 'bg-[#10B981] text-white shadow-sm'
              : 'bg-gradient-to-r from-[#FF613D] to-[#F94D28] hover:brightness-105 text-white shadow-[0_8px_20px_rgba(249,77,40,0.28)]'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>
            {profile.mobileIdLinked ? '모바일 학생증 연동 완료' : '모바일 학생증 연동하기'}
          </span>
          {!profile.mobileIdLinked && <ArrowRight className="w-4 h-4" />}
        </button>

        {/* Sales / Purchase History Tabs */}
        <div className="pt-1">
          <div className="flex items-center gap-5 border-b border-slate-200 mb-3">
            <button
              type="button"
              onClick={() => setActiveTab('sale')}
              className={`pb-2.5 text-xs font-extrabold flex items-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'sale'
                  ? 'border-[#4338CA] text-[#4338CA]'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              <span>나의 판매 내역</span>
              <span className="bg-[#EEF2FF] text-[#4338CA] text-[10px] px-1.5 py-0.5 rounded-full tabular-nums">
                {profile.tradeCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('purchase')}
              className={`pb-2.5 text-xs font-extrabold flex items-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
                activeTab === 'purchase'
                  ? 'border-[#4338CA] text-[#4338CA]'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              <span>구매 내역</span>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {profile.purchaseCount}
              </span>
            </button>
          </div>

          <div className="space-y-2.5">
            {filteredHistory.map((record) => (
              <div
                key={record.id}
                onClick={() => onShowToast(`${record.title} 거래 완료 상세 내역입니다.`)}
                className="bg-white rounded-2xl p-2.5 border border-slate-100 shadow-2xs flex items-center gap-3 cursor-pointer hover:border-[#4338CA]/30 transition-colors"
              >
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                  <ItemVisual
                    imageUrl={record.imageUrl}
                    fallbackIcon={record.fallbackIcon}
                    alt={record.title}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-extrabold text-slate-900 truncate">
                      {record.title}
                    </h4>
                    <span className="bg-[#F1F5F9] text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                      {record.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                      {record.price.toLocaleString()}원
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 font-medium">
                      <MapPin className="w-3 h-3 text-[#4338CA]" />
                      {record.location}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Account / Logout Settings Sheet */}
      {showSettings && (
        <div className="absolute inset-0 z-40 bg-slate-900/50 backdrop-blur-xs flex items-end justify-center">
          <div className="bg-white w-full rounded-t-3xl p-5 shadow-2xl">
            <div className="w-10 h-1 rounded-full bg-slate-200 mx-auto mb-3" />
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-extrabold text-slate-900">계정 및 인증 설정</h3>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#F6F8FD] rounded-2xl p-3.5 mb-3 text-xs space-y-1">
              <div className="font-bold text-slate-900">인증된 인하공전 계정</div>
              <div className="text-slate-600 tabular-nums">{profile.email}</div>
              <div className="text-[11px] text-[#10B981] font-bold">
                {profile.isMockLogin ? '테스트 재학생 세션 활성' : 'Supabase 웹메일 인증 활성'}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowSettings(false);
                onLogout();
              }}
              className="w-full py-3 rounded-2xl bg-[#FFF1ED] text-[#E14924] font-extrabold text-xs flex items-center justify-center gap-2 hover:bg-[#FFE4DC] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>로그아웃 (온보딩 화면으로 이동)</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
