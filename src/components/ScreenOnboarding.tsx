import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Info,
  QrCode,
  Shield,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { formatInhaEmail, isMockSupabaseMode, sendInhaOtp, verifyInhaOtp } from '../lib/supabase';

interface ScreenOnboardingProps {
  onLoginSuccess: (email: string, isSkip?: boolean) => void;
  onShowToast: (msg: string) => void;
}

export const ScreenOnboarding: React.FC<ScreenOnboardingProps> = ({
  onLoginSuccess,
  onShowToast,
}) => {
  const [studentInput, setStudentInput] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(180);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'info' | 'error' | 'success'; text: string } | null>(
    null
  );
  const [showQrModal, setShowQrModal] = useState(false);

  const otpInputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (!otpSent || countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [otpSent, countdown]);

  const formattedTimer = `${String(Math.floor(countdown / 60)).padStart(2, '0')}:${String(
    countdown % 60
  ).padStart(2, '0')}`;

  const handleSendOtp = async () => {
    if (isSending) return;
    setFeedback(null);

    if (!studentInput.trim()) {
      setFeedback({
        type: 'error',
        text: '학번 또는 인하공전 포털 ID를 입력해 주세요. (예: 202312045)',
      });
      return;
    }

    setIsSending(true);
    const result = await sendInhaOtp(studentInput);
    setIsSending(false);

    if (result.success) {
      setOtpSent(true);
      setCountdown(180);
      setOtpDigits(['', '', '', '', '', '']);
      setFeedback({ type: 'info', text: result.message });
      window.setTimeout(() => {
        otpInputRefs.current[0]?.focus();
      }, 60);
    } else {
      setFeedback({ type: 'error', text: result.message });
    }
  };

  const triggerVerify = async (digits: string[]) => {
    const token = digits.join('');
    if (token.length !== 6 || isVerifying) return;

    const targetId = studentInput.trim() || '202312045';
    setIsVerifying(true);
    setFeedback(null);

    const result = await verifyInhaOtp(targetId, token);
    setIsVerifying(false);

    if (result.success) {
      setFeedback({ type: 'success', text: result.message });
      onShowToast(`${result.email} 인증이 완료되었습니다!`);
      window.setTimeout(() => {
        onLoginSuccess(result.email, false);
      }, 350);
    } else {
      setFeedback({ type: 'error', text: result.message });
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, '');
    if (!clean) {
      const next = [...otpDigits];
      next[index] = '';
      setOtpDigits(next);
      return;
    }

    // Handle multi-digit paste
    if (clean.length > 1) {
      const chars = clean.slice(0, 6).split('');
      const next = [...otpDigits];
      chars.forEach((ch, idx) => {
        if (index + idx < 6) {
          next[index + idx] = ch;
        }
      });
      setOtpDigits(next);
      const focusIdx = Math.min(index + chars.length, 5);
      otpInputRefs.current[focusIdx]?.focus();
      if (next.every((d) => d.length === 1)) {
        void triggerVerify(next);
      }
      return;
    }

    const next = [...otpDigits];
    next[index] = clean;
    setOtpDigits(next);

    if (index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }

    if (next.every((d) => d.length === 1)) {
      void triggerVerify(next);
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleSkip = () => {
    onShowToast('테스트용 재학생 계정(202312045@itc.ac.kr)으로 로그인했습니다.');
    onLoginSuccess('202312045@itc.ac.kr', true);
  };

  const previewEmail = formatInhaEmail(studentInput);
  const alreadyHasDomain = studentInput.toLowerCase().includes('@itc.ac.kr');

  return (
    <div className="flex-1 flex flex-col bg-[#F8F9FD] overflow-y-auto phone-scroll relative">
      {/* Top Progress + Skip Row */}
      <div className="px-5 pt-4 pb-2 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1.5">
          <span className="w-7 h-1.5 rounded-full bg-[#4338CA]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#C7D2FE]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#C7D2FE]" />
        </div>
        <div className="flex items-center gap-2.5">
          <span className="text-[11px] font-bold text-[#4338CA] tracking-wide tabular-nums">
            STEP 1 / 3
          </span>
          <button
            type="button"
            onClick={handleSkip}
            className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-bold text-slate-600 hover:text-[#4338CA] hover:border-[#4338CA]/40 transition-colors shadow-2xs cursor-pointer"
          >
            건너뛰기 (Skip)
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 pb-6 space-y-3.5">
        {/* Hero Indigo Network Card */}
        <div className="rounded-2xl bg-gradient-to-br from-[#3D31C9] via-[#4B42E4] to-[#5F56F2] p-5 text-white shadow-[0_12px_28px_rgba(67,56,202,0.28)]">
          <div className="flex items-center gap-2 mb-3">
            <span className="bg-[#FF5A36] text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full">
              실시간
            </span>
            <span className="text-indigo-100 text-xs font-semibold">인하공전 캠퍼스 네트워크</span>
          </div>
          <h1 className="text-[22px] font-bold leading-[1.35] tracking-tight text-wrap:balance">
            지금 이 순간{' '}
            <span className="font-extrabold underline decoration-[#FF5A36] decoration-[3px] underline-offset-4 tabular-nums">
              847명
            </span>
            의
            <br />
            선배가 거래 중이에요
          </h1>
        </div>

        {/* Peer Testimonial Proof Card */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-0.5 text-[#FF5A36]" aria-label="별점 5점">
              {[...Array(5)].map((_, idx) => (
                <Star key={idx} className="w-4 h-4 fill-[#FF5A36] text-[#FF5A36]" />
              ))}
            </div>
            <span className="inline-flex items-center gap-1 bg-[#EEF2FF] text-[#4338CA] text-[11px] font-bold px-2.5 py-1 rounded-full">
              <CheckCircle2 className="w-3 h-3 fill-[#4338CA] text-white" />
              기계공학과 인증
            </span>
          </div>
          <p className="text-[13px] text-slate-700 leading-relaxed font-medium">
            &ldquo;기계공학과 3학년 허○○ 님이 공학수학 교재를{' '}
            <span className="text-[#4338CA] font-bold">2일 만에</span> 학관 앞에서 바로 직거래했어요!&rdquo;
          </p>
        </div>

        {/* University Selection */}
        <div>
          <label className="block text-[12px] font-bold text-slate-800 mb-1.5 px-0.5">
            소속 대학교
          </label>
          <div className="bg-[#EFF2F7] rounded-2xl px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="w-5 h-5 text-[#4338CA]" />
              <span className="text-sm font-bold text-slate-900">인하공업전문대학교</span>
            </div>
            <CheckCircle2 className="w-5 h-5 fill-[#10B981] text-white" />
          </div>
        </div>

        {/* InhaTC Webmail Input */}
        <div>
          <div className="flex items-center justify-between mb-1.5 px-0.5">
            <label htmlFor="inha-email-input" className="text-[12px] font-bold text-slate-800">
              인하공전 웹메일
            </label>
            {previewEmail && (
              <span className="text-[11px] font-semibold text-[#4338CA] tabular-nums">
                {previewEmail}
              </span>
            )}
          </div>

          <div className="bg-[#EFF2F7] rounded-2xl px-4 py-3 flex items-center justify-between border border-transparent focus-within:border-[#4338CA] focus-within:bg-white transition-all">
            <input
              id="inha-email-input"
              type="text"
              inputMode="email"
              value={studentInput}
              onChange={(e) => {
                setStudentInput(e.target.value);
                if (feedback?.type === 'error') setFeedback(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  void handleSendOtp();
                }
              }}
              placeholder="학번 또는 포털ID"
              className="bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none flex-1 min-w-0"
            />
            {!alreadyHasDomain && (
              <span className="text-sm font-bold text-[#4338CA] pl-2 shrink-0 select-none">
                @itc.ac.kr
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 mt-2 px-0.5 text-[11px] text-slate-500">
            <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>인하공전 웹메일 계정으로 안전하게 인증하세요.</span>
          </div>
        </div>

        {/* Social Proof Pill */}
        <div className="bg-[#EEF2FF] rounded-xl px-3.5 py-2.5 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#4338CA] shrink-0" />
          <span className="text-xs font-bold text-[#4338CA]">
            지금까지 982명이 웹메일로 학생 인증 완료
          </span>
        </div>

        {/* Mobile Student ID QR Button */}
        <button
          type="button"
          onClick={() => setShowQrModal(true)}
          className="w-full bg-[#EFF2F7] hover:bg-[#E5EAF3] active:scale-[0.99] transition-all rounded-2xl py-3.5 flex items-center justify-center gap-2 text-xs font-bold text-slate-800 cursor-pointer"
        >
          <QrCode className="w-4 h-4 text-slate-700" />
          <span>모바일 학생증 QR 스캔 인증</span>
        </button>

        {/* Primary Send OTP Button */}
        <button
          type="button"
          onClick={handleSendOtp}
          disabled={isSending}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#FF613D] to-[#F94D28] hover:brightness-105 active:scale-[0.99] disabled:opacity-70 text-white font-bold text-[15px] shadow-[0_8px_22px_rgba(249,77,40,0.32)] flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <span>{isSending ? '인증번호 발송 중...' : '인증번호 받기'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        {/* Feedback / Error Alert */}
        {feedback && (
          <div
            role="alert"
            className={`rounded-2xl p-3.5 text-xs leading-relaxed flex items-start gap-2 border ${
              feedback.type === 'error'
                ? 'bg-[#FFF3F0] border-[#FFD3C8] text-[#B91C1C]'
                : feedback.type === 'success'
                ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                : 'bg-[#EEF2FF] border-[#C7D2FE] text-[#3730A3]'
            }`}
          >
            {feedback.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span className="font-medium">{feedback.text}</span>
          </div>
        )}

        {/* 6-Digit OTP Input Card */}
        <div className="bg-[#EEF2FF]/80 rounded-2xl p-4 border border-[#E0E7FF]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-800">인증번호 6자리</span>
            <span className="text-xs font-bold text-[#C2410C] tabular-nums">{formattedTimer}</span>
          </div>

          <div className="grid grid-cols-6 gap-2 mb-3">
            {otpDigits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  otpInputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={6}
                aria-label={`인증번호 ${index + 1}번째 자리`}
                value={digit}
                placeholder="·"
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(index, e)}
                className={`h-12 w-full rounded-xl bg-white text-center text-lg font-extrabold text-slate-900 placeholder:text-slate-300 tabular-nums focus:outline-none transition-all ${
                  digit
                    ? 'border-2 border-[#4338CA] shadow-xs'
                    : 'border border-slate-200 focus:border-2 focus:border-[#4338CA]'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-500">
              {isVerifying
                ? '인증번호 확인 중...'
                : isMockSupabaseMode
                ? '테스트 모드: 숫자 6자리 입력 시 즉시 인증'
                : '메일이 도착하지 않았나요?'}
            </span>
            <button
              type="button"
              onClick={handleSendOtp}
              disabled={isSending}
              className="font-bold text-[#4338CA] underline underline-offset-2 hover:text-[#312E81] cursor-pointer"
            >
              재전송하기
            </button>
          </div>
        </div>

        {/* Footer Closed-Campus Guarantee */}
        <div className="pt-1 pb-2 flex items-center justify-center gap-1.5 text-[11px] text-slate-400 text-center">
          <Shield className="w-3.5 h-3.5 shrink-0" />
          <span>인하공업전문대학교 학생만 가입 가능한 폐쇄형 캠퍼스 마켓입니다.</span>
        </div>
      </div>

      {/* QR Scan Preview Modal */}
      {showQrModal && (
        <div className="absolute inset-0 z-40 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
          <div className="bg-white w-full rounded-3xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#4338CA]" />
                <h2 className="text-sm font-bold text-slate-900">인하공전 모바일 학생증 인증</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-[#F4F6FC] rounded-2xl p-6 flex flex-col items-center text-center mb-4">
              <div className="w-28 h-28 rounded-2xl bg-white border-2 border-dashed border-[#4338CA]/40 flex items-center justify-center mb-3">
                <QrCode className="w-16 h-16 text-[#4338CA]" strokeWidth={1.5} />
              </div>
              <p className="text-xs font-bold text-slate-800 mb-1">
                인하공전 스마트 캠퍼스 앱 QR 스캔
              </p>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                학생증 QR을 스캔하면 학번·학과 정보가 즉시 연동되어 신뢰지수 +10점이 추가됩니다.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowQrModal(false);
                onShowToast('모바일 학생증 QR 인증이 완료되어 테스트 계정으로 접속합니다.');
                onLoginSuccess('202312045@itc.ac.kr', true);
              }}
              className="w-full py-3 rounded-2xl bg-[#4338CA] text-white text-xs font-bold cursor-pointer hover:bg-[#3730A3] transition-colors"
            >
              QR 인증 시뮬레이션 완료하기
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
