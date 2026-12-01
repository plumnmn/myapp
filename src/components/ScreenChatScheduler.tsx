import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  CalendarClock,
  CheckCheck,
  ChevronDown,
  GraduationCap,
  ImagePlus,
  Lightbulb,
  MapPin,
  Phone,
  Send,
  Shield,
  ShieldCheck,
  Smile,
  User,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { INHA_SAFE_ZONES } from '../data/mockData';
import { ChatThread } from '../types/market';
import { ItemVisual } from './ItemVisual';

interface ScreenChatSchedulerProps {
  threads: ChatThread[];
  activeThreadId: string;
  onSelectThread: (threadId: string) => void;
  onSendMessage: (threadId: string, text: string) => void;
  onConfirmAppointment: (threadId: string, spot: string, slot: string) => void;
  onOpenItemDetail: (itemId: string) => void;
  onBack: () => void;
  onNavigateProfile: () => void;
  onShowToast: (msg: string) => void;
}

const QUICK_REPLIES = [
  '네, 그때 뵙겠습니다!',
  '계좌이체 가능한가요?',
  '지금 출발합니다!',
];

export const ScreenChatScheduler: React.FC<ScreenChatSchedulerProps> = ({
  threads,
  activeThreadId,
  onSelectThread,
  onSendMessage,
  onConfirmAppointment,
  onOpenItemDetail,
  onBack,
  onNavigateProfile,
  onShowToast,
}) => {
  const thread = threads.find((t) => t.id === activeThreadId) || threads[0];
  const [showVerifiedBanner, setShowVerifiedBanner] = useState(true);
  const [selectedSpot, setSelectedSpot] = useState(
    thread?.selectedSpot || INHA_SAFE_ZONES[0].detail
  );
  const [messageInput, setMessageInput] = useState('');
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (thread) {
      setSelectedSpot(thread.selectedSpot);
    }
  }, [thread]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [thread?.messages.length]);

  if (!thread) {
    return null;
  }

  const handleSend = (text?: string) => {
    const content = (text ?? messageInput).trim();
    if (!content) return;
    onSendMessage(thread.id, content);
    if (!text) setMessageInput('');
  };

  return (
    <div className="flex-1 flex flex-col bg-[#F7F8FC] overflow-hidden">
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
            <h1 className="text-[15px] font-extrabold text-slate-900 leading-tight">
              1:1 공강 약속 채팅
            </h1>
            <p className="text-[11px] text-slate-500 font-medium">인하공업전문대학 캠퍼스</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onShowToast(`${thread.partnerName} 학우에게 안심 번호 통화를 연결합니다.`)}
            aria-label="안심 통화"
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <Phone className="w-4 h-4" />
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

      {/* Thread Switcher (if multiple threads exist) */}
      {threads.length > 1 && (
        <div className="bg-white border-b border-slate-100 px-3.5 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {threads.map((t) => {
            const active = t.id === thread.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectThread(t.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#4338CA] text-white'
                    : 'bg-[#F3F5FA] text-slate-600 hover:bg-slate-200'
                }`}
              >
                {t.partnerName} · {t.itemTitle.slice(0, 10)}
              </button>
            );
          })}
        </div>
      )}

      {/* Scrollable Chat + Scheduler Area */}
      <div className="flex-1 overflow-y-auto phone-scroll px-3.5 pt-3 pb-3 space-y-3">
        {/* Verified Student Banner */}
        {showVerifiedBanner && (
          <div className="bg-[#EEF1FA] rounded-2xl p-3 flex items-start justify-between gap-2">
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-extrabold text-slate-900">
                    인하공전 재학생 인증 완료
                  </span>
                  <span className="bg-[#D1FAE5] text-[#059669] text-[10px] font-bold px-2 py-0.5 rounded-full">
                    인증됨
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5 font-medium">
                  {thread.partnerDepartment} · {thread.partnerYear} · 직거래{' '}
                  <span className="tabular-nums">{thread.partnerTradeCount}회</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowVerifiedBanner(false)}
              aria-label="배너 닫기"
              className="text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Linked Item Mini Card */}
        <div className="bg-white rounded-2xl p-2.5 border border-slate-100 shadow-2xs flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-11 h-11 rounded-xl overflow-hidden bg-slate-100 shrink-0">
              <ItemVisual
                imageUrl={thread.itemImage}
                fallbackIcon="book"
                alt={thread.itemTitle}
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="bg-[#EEF2FF] text-[#4338CA] text-[10px] font-bold px-1.5 py-0.5 rounded-md shrink-0">
                  {thread.itemStatus}
                </span>
                <span className="text-xs font-bold text-slate-900 truncate">
                  {thread.itemTitle}
                </span>
              </div>
              <div className="text-sm font-extrabold text-slate-900 mt-0.5 tabular-nums">
                {thread.itemPrice.toLocaleString()}원
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenItemDetail(thread.itemId)}
            className="px-2.5 py-1.5 rounded-xl bg-[#F3F5FA] hover:bg-slate-200/70 text-[11px] font-bold text-slate-700 shrink-0 cursor-pointer"
          >
            게시글 보기
          </button>
        </div>

        {/* Campus Safe Zone Guarantee Pill */}
        <div className="flex justify-center">
          <span className="inline-flex items-center gap-1.5 bg-[#EEF2FF] text-[#4338CA] text-[11px] font-bold px-3 py-1 rounded-full">
            <Shield className="w-3.5 h-3.5" />
            캠퍼스 안심 직거래 보증 구역 (도서관·학생회관)
          </span>
        </div>

        {/* Date Divider */}
        <div className="flex justify-center">
          <span className="bg-[#E7EBF5] text-slate-600 text-[10px] font-semibold px-3 py-1 rounded-full">
            2026년 11월 30일 월요일
          </span>
        </div>

        {/* Initial Messages (up to index 1) */}
        <div className="space-y-2.5">
          {thread.messages.slice(0, 2).map((msg) => (
            <ChatBubble key={msg.id} msg={msg} />
          ))}
        </div>

        {/* Embedded Free-Period Meeting Scheduler Card */}
        <div className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-[0_6px_20px_rgba(67,56,202,0.08)]">
          {/* Top Accent Bar */}
          <div className="h-1 bg-gradient-to-r from-[#4338CA] via-[#7C3AED] to-[#FF5A36]" />

          <div className="p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <CalendarClock className="w-4 h-4 text-[#4338CA]" />
                <span className="text-[13px] font-extrabold text-slate-900">
                  공강 직거래 약속 잡기
                </span>
              </div>
              <span className="inline-flex items-center gap-1 bg-[#FFF1ED] text-[#FF5A36] text-[10px] font-bold px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A36]" />
                실시간 조율
              </span>
            </div>

            {/* Free Period Comparison */}
            <div className="space-y-1.5">
              <div className="bg-[#F5F7FC] rounded-xl px-3 py-2 flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5 font-bold text-slate-800">
                  <span className="w-2 h-2 rounded-full bg-[#4338CA]" />
                  나의 공강
                </span>
                <span className="text-slate-600 font-medium tabular-nums">
                  {thread.myFreeSlots}
                </span>
              </div>

              <div className="bg-[#F5F7FC] rounded-xl px-3 py-2 flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5 font-bold text-slate-800">
                  <span className="w-2 h-2 rounded-full bg-slate-400" />
                  상대방 공강
                </span>
                <span className="text-slate-600 font-medium tabular-nums">
                  {thread.partnerFreeSlots}
                </span>
              </div>
            </div>

            {/* Overlapping Time Highlight */}
            <div className="bg-[#FFF2EE] border border-[#FFDCD2] rounded-xl p-2.5 space-y-0.5">
              <div className="flex items-center gap-1 text-[11px] font-extrabold text-[#E14924] tabular-nums">
                <Zap className="w-3.5 h-3.5 fill-[#FF5A36] text-[#FF5A36]" />
                <span>겹치는 시간: {thread.overlappingSlot}</span>
              </div>
              <p className="text-[11px] text-slate-700 font-medium pl-4">
                딱 1시간만 겹쳐요! 공강 종료 전 지금 선점하세요
              </p>
            </div>

            {/* Safe Spot Dropdown */}
            <div>
              <label
                htmlFor="chat-safe-spot"
                className="block text-[11px] font-semibold text-slate-500 mb-1"
              >
                안심 만남 장소 선택
              </label>
              <div className="relative bg-[#F5F7FC] rounded-xl px-3 py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-1.5 flex-1 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-[#FF5A36] shrink-0" />
                  <select
                    id="chat-safe-spot"
                    value={selectedSpot}
                    onChange={(e) => setSelectedSpot(e.target.value)}
                    className="bg-transparent text-xs font-bold text-slate-800 w-full focus:outline-none appearance-none cursor-pointer pr-5"
                  >
                    {INHA_SAFE_ZONES.map((z) => (
                      <option key={z.id} value={z.detail}>
                        {z.detail}
                      </option>
                    ))}
                  </select>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-500 pointer-events-none shrink-0" />
              </div>
            </div>

            {/* Confirm Appointment CTA */}
            <button
              type="button"
              onClick={() => onConfirmAppointment(thread.id, selectedSpot, thread.overlappingSlot)}
              className={`w-full py-3 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                thread.confirmedAppointment
                  ? 'bg-[#10B981] text-white shadow-sm'
                  : 'bg-gradient-to-r from-[#FF613D] to-[#F94D28] hover:brightness-105 text-white shadow-[0_6px_16px_rgba(249,77,40,0.28)]'
              }`}
            >
              <BadgeCheck className="w-4 h-4" />
              <span>
                {thread.confirmedAppointment ? '거래 약속 확정 완료!' : '거래 약속 확정하기'}
              </span>
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-600 pt-0.5">
              <Users className="w-3.5 h-3.5 text-[#4338CA]" />
              <span>
                이번 주 화요일 인하공전 공강 직거래 <strong className="tabular-nums">87건</strong> 성사
              </span>
            </div>

            <div className="bg-[#EEF4FF] rounded-xl px-3 py-2 flex items-start gap-1.5 text-[11px] text-[#4338CA] leading-snug">
              <Lightbulb className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#F59E0B]" />
              <span className="font-medium">
                약속 불이행 시 매너학점 차감 및 이용 제한 — 노쇼를 확실히 방지해요
              </span>
            </div>
          </div>
        </div>

        {/* Remaining Messages */}
        <div className="space-y-2.5">
          {thread.messages.slice(2).map((msg) => (
            <ChatBubble key={msg.id} msg={msg} />
          ))}
        </div>
        <div ref={scrollEndRef} />
      </div>

      {/* Bottom Quick Replies & Message Composer */}
      <div className="bg-white border-t border-slate-100 px-3 pt-2 pb-2.5 space-y-2 shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {QUICK_REPLIES.map((reply) => (
            <button
              key={reply}
              type="button"
              onClick={() => handleSend(reply)}
              className="px-3 py-1 rounded-full bg-[#F3F5FA] hover:bg-[#E7EBF7] text-[11px] font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              {reply}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onShowToast('사진 전송 기능은 직거래 채팅에서 지원됩니다.')}
            aria-label="사진 첨부"
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 shrink-0 cursor-pointer"
          >
            <ImagePlus className="w-5 h-5" />
          </button>

          <div className="flex-1 bg-[#F4F5F8] rounded-full px-3.5 py-2 flex items-center gap-2">
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSend();
              }}
              placeholder="메시지 입력..."
              className="bg-transparent text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none flex-1 min-w-0"
            />
            <button
              type="button"
              onClick={() => setMessageInput((prev) => `${prev} 😊`)}
              aria-label="이모티콘"
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <Smile className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleSend()}
            aria-label="전송"
            className="w-9 h-9 rounded-full bg-[#4F46E5] hover:bg-[#4338CA] text-white flex items-center justify-center shrink-0 shadow-xs cursor-pointer transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

const ChatBubble: React.FC<{ msg: ChatThread['messages'][number] }> = ({ msg }) => {
  if (msg.sender === 'system') {
    return (
      <div className="flex justify-center">
        <div className="bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-[11px] font-bold px-3.5 py-2 rounded-2xl text-center max-w-[90%]">
          {msg.text}
        </div>
      </div>
    );
  }

  if (msg.sender === 'seller') {
    return (
      <div className="flex flex-col items-end">
        <div className="bg-[#4F46E5] text-white text-xs font-medium px-3.5 py-2.5 rounded-2xl rounded-br-sm max-w-[78%] leading-relaxed shadow-xs">
          {msg.text}
        </div>
        <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-400 tabular-nums">
          {msg.read && <CheckCheck className="w-3 h-3 text-[#10B981]" />}
          <span>{msg.time}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-end gap-2">
      <div className="w-7 h-7 rounded-full bg-[#EEF1FA] text-[#4338CA] flex items-center justify-center shrink-0 mb-4">
        <GraduationCap className="w-3.5 h-3.5" />
      </div>
      <div>
        <div className="bg-white border border-slate-100 text-slate-800 text-xs font-medium px-3.5 py-2.5 rounded-2xl rounded-bl-sm max-w-[230px] leading-relaxed shadow-2xs">
          {msg.text}
        </div>
        <div className="mt-1 text-[10px] text-slate-400 tabular-nums">{msg.time}</div>
      </div>
    </div>
  );
};
