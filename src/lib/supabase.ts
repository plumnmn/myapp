import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://kygaiarstwabwkdchjgp.supabase.co/rest/v1/';
const SUPABASE_ANON_KEY = 'sb_publishable_Zs8ABWMACvlTB4yYFNySuw_EGsj-rrs';

const isPlaceholderConfig =
  !SUPABASE_URL ||
  SUPABASE_URL.includes('YOUR_SUPABASE_URL') ||
  !SUPABASE_ANON_KEY ||
  SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY');

const normalizedBaseUrl = SUPABASE_URL.replace(/\/rest\/v1\/?$/, '');

let supabaseInstance: SupabaseClient | null = null;

if (!isPlaceholderConfig) {
  try {
    supabaseInstance = createClient(normalizedBaseUrl, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
  } catch {
    supabaseInstance = null;
  }
}

export const supabase = supabaseInstance;
export const isMockSupabaseMode = isPlaceholderConfig || !supabaseInstance;

export function formatInhaEmail(rawInput: string): string {
  const cleaned = rawInput.trim().toLowerCase();
  if (!cleaned) return '';
  if (cleaned.endsWith('@itc.ac.kr')) {
    return cleaned;
  }
  if (cleaned.includes('@')) {
    const localPart = cleaned.split('@')[0];
    return localPart ? `${localPart}@itc.ac.kr` : '';
  }
  return `${cleaned}@itc.ac.kr`;
}

export interface OtpActionResult {
  success: boolean;
  mode: 'supabase' | 'mock';
  email: string;
  message: string;
}

function mapSupabaseAuthError(errorMessage: string, status?: number): string {
  const msg = errorMessage.toLowerCase();

  if (
    status === 429 ||
    msg.includes('rate limit') ||
    msg.includes('over_email_send_rate_limit') ||
    msg.includes('security purposes') ||
    msg.includes('only request this after')
  ) {
    return '인증번호 발송 한도를 초과했습니다. 잠시 후(약 1분 뒤) 다시 시도하거나 우측 상단 "건너뛰기"를 눌러 체험해 주세요.';
  }

  if (
    msg.includes('fetch') ||
    msg.includes('network') ||
    msg.includes('failed to fetch') ||
    msg.includes('timeout')
  ) {
    return '네트워크 연결이 원활하지 않습니다. 와이파이/데이터 상태를 확인한 뒤 다시 시도해 주세요.';
  }

  if (msg.includes('token has expired') || msg.includes('otp_expired')) {
    return '인증번호 유효시간이 만료되었습니다. "재전송하기"를 눌러 새 번호를 받아주세요.';
  }

  if (msg.includes('invalid') || msg.includes('token') || msg.includes('otp')) {
    return '입력하신 6자리 인증번호가 올바르지 않습니다. 메일함의 숫자를 다시 확인해 주세요.';
  }

  if (msg.includes('signups not allowed') || msg.includes('user not found')) {
    return '현재 인하공전 웹메일 인증이 제한된 상태입니다. 상단 "건너뛰기" 버튼으로 테스트 계정 로그인을 이용해 보세요.';
  }

  return `인증 처리 중 문제가 발생했습니다. (${errorMessage})`;
}

export async function sendInhaOtp(rawId: string): Promise<OtpActionResult> {
  const email = formatInhaEmail(rawId);
  if (!email) {
    return {
      success: false,
      mode: isMockSupabaseMode ? 'mock' : 'supabase',
      email: '',
      message: '학번 또는 인하공전 포털 ID를 입력해 주세요.',
    };
  }

  if (isMockSupabaseMode || !supabase) {
    return {
      success: true,
      mode: 'mock',
      email,
      message: `[테스트 모드] ${email}로 6자리 인증번호가 발송되었습니다. (아무 숫자 6자리 입력 가능)`,
    };
  }

  try {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
      },
    });

    if (error) {
      return {
        success: false,
        mode: 'supabase',
        email,
        message: mapSupabaseAuthError(error.message, error.status),
      };
    }

    return {
      success: true,
      mode: 'supabase',
      email,
      message: `${email}로 6자리 인증번호를 발송했습니다. 인하공전 웹메일함을 확인해 주세요.`,
    };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : '네트워크 오류';
    return {
      success: false,
      mode: 'supabase',
      email,
      message: mapSupabaseAuthError(errMsg),
    };
  }
}

export async function verifyInhaOtp(rawId: string, token: string): Promise<OtpActionResult> {
  const email = formatInhaEmail(rawId);
  const cleanToken = token.replace(/\D/g, '');

  if (!email) {
    return {
      success: false,
      mode: isMockSupabaseMode ? 'mock' : 'supabase',
      email: '',
      message: '먼저 인하공전 웹메일(학번)을 입력해 주세요.',
    };
  }

  if (cleanToken.length !== 6) {
    return {
      success: false,
      mode: isMockSupabaseMode ? 'mock' : 'supabase',
      email,
      message: '6자리 인증번호를 모두 입력해 주세요.',
    };
  }

  if (isMockSupabaseMode || !supabase) {
    return {
      success: true,
      mode: 'mock',
      email,
      message: '재학생 인증이 완료되었습니다!',
    };
  }

  try {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token: cleanToken,
      type: 'email',
    });

    if (error) {
      return {
        success: false,
        mode: 'supabase',
        email,
        message: mapSupabaseAuthError(error.message, error.status),
      };
    }

    if (!data.session && !data.user) {
      return {
        success: false,
        mode: 'supabase',
        email,
        message: '인증 세션을 확인할 수 없습니다. 인증번호를 다시 확인해 주세요.',
      };
    }

    return {
      success: true,
      mode: 'supabase',
      email: data.user?.email || email,
      message: '인하공전 웹메일 인증이 완료되었습니다!',
    };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : '네트워크 오류';
    return {
      success: false,
      mode: 'supabase',
      email,
      message: mapSupabaseAuthError(errMsg),
    };
  }
}
