import { useCallback, useEffect, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { PhoneFrame } from './components/PhoneFrame';
import { ScreenChatScheduler } from './components/ScreenChatScheduler';
import { ScreenHome } from './components/ScreenHome';
import { ScreenItemDetail } from './components/ScreenItemDetail';
import { ScreenItemRegister } from './components/ScreenItemRegister';
import { ScreenOnboarding } from './components/ScreenOnboarding';
import { ScreenProfile } from './components/ScreenProfile';
import {
  DEFAULT_STUDENT_PROFILE,
  INITIAL_CHAT_THREADS,
  INITIAL_MARKET_ITEMS,
  INITIAL_TRADE_HISTORY,
} from './data/mockData';
import { supabase } from './lib/supabase';
import {
  ChatThread,
  ItemCategory,
  MarketItem,
  ScreenId,
  StudentProfile,
  TradeRecord,
} from './types/market';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('onboarding');
  const [previousScreen, setPreviousScreen] = useState<ScreenId>('home');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  const [profile, setProfile] = useState<StudentProfile>(DEFAULT_STUDENT_PROFILE);
  const [items, setItems] = useState<MarketItem[]>(INITIAL_MARKET_ITEMS);
  const [selectedCategory, setSelectedCategory] = useState<ItemCategory>('전체');
  const [selectedItemId, setSelectedItemId] = useState<string>(INITIAL_MARKET_ITEMS[0].id);

  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_CHAT_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>(INITIAL_CHAT_THREADS[0].id);
  const [tradeHistory, setTradeHistory] = useState<TradeRecord[]>(INITIAL_TRADE_HISTORY);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const navigateTo = useCallback(
    (next: ScreenId) => {
      setCurrentScreen((prev) => {
        if (prev !== next && prev !== 'onboarding') {
          setPreviousScreen(prev);
        }
        return next;
      });
    },
    []
  );

  const handleLoginSuccess = (email: string, isSkip = false) => {
    const localId = email.split('@')[0] || '202312045';
    const yearPrefix = /^\d{4}/.test(localId) ? `${localId.slice(2, 4)}학번` : '2023학번';
    setProfile((prev) => ({
      ...prev,
      email,
      studentId: localId,
      studentYear: yearPrefix.length === 4 ? `20${yearPrefix}` : prev.studentYear,
      name: isSkip ? '홍길동' : localId === '202312045' ? '홍길동' : `${localId} 학우`,
      isMockLogin: isSkip,
      webmailVerified: true,
    }));
    setIsAuthenticated(true);
    setCurrentScreen('home');
  };

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setIsAuthenticated(false);
    setCurrentScreen('onboarding');
    showToast('로그아웃되었습니다. 다시 학교 웹메일로 인증해 주세요.');
  };

  const handleToggleLike = (itemId: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        const nextLiked = !item.isLiked;
        return {
          ...item,
          isLiked: nextLiked,
          likes: nextLiked ? item.likes + 1 : Math.max(0, item.likes - 1),
        };
      })
    );
  };

  const handleSelectItem = (item: MarketItem) => {
    setItems((prev) =>
      prev.map((it) => (it.id === item.id ? { ...it, views: it.views + 1 } : it))
    );
    setSelectedItemId(item.id);
    navigateTo('detail');
  };

  const ensureThreadForItem = (item: MarketItem, spot: string): string => {
    const existing = threads.find((t) => t.itemId === item.id);
    if (existing) {
      setThreads((prev) =>
        prev.map((t) => (t.id === existing.id ? { ...t, selectedSpot: spot } : t))
      );
      return existing.id;
    }

    const newThread: ChatThread = {
      id: `thread-${item.id}`,
      itemId: item.id,
      itemTitle: item.title,
      itemPrice: item.price,
      itemImage: item.imageUrl,
      itemStatus: item.isReserved ? '예약중' : '거래중',
      partnerName: item.seller.name,
      partnerDepartment: item.seller.department,
      partnerYear: item.seller.studentYear,
      partnerTradeCount: item.seller.tradeCount,
      partnerVerified: item.seller.verified,
      myFreeSlots: '화 12:00–14:00 · 목 11:00–13:00',
      partnerFreeSlots: '화 13:00–15:00',
      overlappingSlot: '화요일 13:00–14:00',
      selectedSpot: spot,
      messages: [
        {
          id: `msg-${Date.now()}-1`,
          sender: 'buyer',
          text: `안녕하세요! "${item.title}" 아직 판매 중인가요?`,
          time: '방금 전',
        },
        {
          id: `msg-${Date.now()}-2`,
          sender: 'seller',
          text: `네 판매 중입니다! 공강 시간에 ${spot}에서 직거래 가능해요.`,
          time: '방금 전',
          read: true,
        },
      ],
    };

    setThreads((prev) => [newThread, ...prev]);
    return newThread.id;
  };

  const handleOpenChatFromDetail = (
    item: MarketItem,
    preferredSpot: string,
    _preferredTime: string
  ) => {
    const threadId = ensureThreadForItem(item, preferredSpot);
    setActiveThreadId(threadId);
    navigateTo('chat');
  };

  const handleReserveItem = (
    item: MarketItem,
    preferredSpot: string,
    preferredTime: string
  ) => {
    setItems((prev) =>
      prev.map((it) => (it.id === item.id ? { ...it, isReserved: true } : it))
    );
    const threadId = ensureThreadForItem(item, preferredSpot);
    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        const alreadyConfirmed = Boolean(t.confirmedAppointment);
        return {
          ...t,
          itemStatus: '예약중',
          selectedSpot: preferredSpot,
          confirmedAppointment: {
            slot: preferredTime,
            spot: preferredSpot,
          },
          messages: alreadyConfirmed
            ? t.messages
            : [
                ...t.messages,
                {
                  id: `sys-${Date.now()}`,
                  sender: 'system',
                  text: `거래 예약 요청 완료 · ${preferredTime} / ${preferredSpot}`,
                  time: '방금 전',
                },
              ],
        };
      })
    );
    setActiveThreadId(threadId);
    showToast(`"${item.title}" 거래가 예약되었습니다! 채팅에서 약속을 확인하세요.`);
    navigateTo('chat');
  };

  const handleSubmitNewItem = (newItem: MarketItem) => {
    setItems((prev) => [newItem, ...prev]);
    setTradeHistory((prev) => [
      {
        id: `hist-${Date.now()}`,
        title: newItem.title,
        price: newItem.price,
        status: '거래중',
        location: newItem.preferredZones[0] || '도서관 앞',
        imageUrl: newItem.imageUrl,
        fallbackIcon: newItem.fallbackIcon,
        type: 'sale',
      },
      ...prev,
    ]);
    setSelectedCategory('전체');
    setSelectedItemId(newItem.id);
    showToast(`"${newItem.title}" 물품이 인하공전 마켓에 등록되었습니다!`);
    navigateTo('home');
  };

  const handleSendMessage = (threadId: string, text: string) => {
    const now = new Date();
    const hours = now.getHours();
    const mins = String(now.getMinutes()).padStart(2, '0');
    const timeLabel = `${hours >= 12 ? '오후' : '오전'} ${hours % 12 || 12}:${mins}`;

    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        return {
          ...t,
          messages: [
            ...t.messages,
            {
              id: `msg-${Date.now()}`,
              sender: 'seller',
              text,
              time: timeLabel,
              read: true,
            },
          ],
        };
      })
    );
  };

  const handleConfirmAppointment = (threadId: string, spot: string, slot: string) => {
    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        return {
          ...t,
          itemStatus: '예약중',
          selectedSpot: spot,
          confirmedAppointment: { spot, slot },
          messages: [
            ...t.messages,
            {
              id: `appt-${Date.now()}`,
              sender: 'system',
              text: `공강 직거래 약속 확정 · ${slot} · ${spot}`,
              time: '방금 전',
            },
          ],
        };
      })
    );
    showToast(`약속이 확정되었습니다! (${slot}, ${spot})`);
  };

  const handleLinkMobileId = () => {
    setProfile((prev) => ({
      ...prev,
      mobileIdLinked: true,
    }));
    showToast('모바일 학생증 연동이 완료되어 신뢰지수가 +10점 상승했습니다!');
  };

  const handleQuickJump = (screen: ScreenId) => {
    if (screen !== 'onboarding' && !isAuthenticated) {
      showToast('먼저 상단 "건너뛰기" 또는 웹메일 인증으로 로그인해 주세요.');
      return;
    }
    navigateTo(screen);
  };

  const activeItem = items.find((it) => it.id === selectedItemId) || items[0];
  const showBottomNav =
    currentScreen === 'home' ||
    currentScreen === 'categories' ||
    currentScreen === 'profile';

  return (
    <PhoneFrame
      toastMessage={toastMessage}
      currentScreen={currentScreen}
      isAuthenticated={isAuthenticated}
      onQuickJump={handleQuickJump}
    >
      {currentScreen === 'onboarding' && (
        <ScreenOnboarding
          onLoginSuccess={handleLoginSuccess}
          onShowToast={showToast}
        />
      )}

      {(currentScreen === 'home' || currentScreen === 'categories') && (
        <ScreenHome
          items={items}
          profile={profile}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onSelectItem={handleSelectItem}
          onToggleLike={handleToggleLike}
          onNavigateProfile={() => navigateTo('profile')}
          showCategoryExplorer={currentScreen === 'categories'}
        />
      )}

      {currentScreen === 'detail' && activeItem && (
        <ScreenItemDetail
          item={activeItem}
          onBack={() =>
            navigateTo(previousScreen === 'categories' ? 'categories' : 'home')
          }
          onToggleLike={handleToggleLike}
          onOpenChat={handleOpenChatFromDetail}
          onReserveItem={handleReserveItem}
          onNavigateProfile={() => navigateTo('profile')}
          onShowToast={showToast}
        />
      )}

      {currentScreen === 'register' && (
        <ScreenItemRegister
          profile={profile}
          onBack={() => navigateTo('home')}
          onNavigateProfile={() => navigateTo('profile')}
          onSubmitItem={handleSubmitNewItem}
          onShowToast={showToast}
        />
      )}

      {currentScreen === 'chat' && (
        <ScreenChatScheduler
          threads={threads}
          activeThreadId={activeThreadId}
          onSelectThread={setActiveThreadId}
          onSendMessage={handleSendMessage}
          onConfirmAppointment={handleConfirmAppointment}
          onOpenItemDetail={(itemId) => {
            const found = items.find((i) => i.id === itemId);
            if (found) {
              setSelectedItemId(found.id);
              navigateTo('detail');
            } else {
              navigateTo('home');
            }
          }}
          onBack={() => navigateTo('home')}
          onNavigateProfile={() => navigateTo('profile')}
          onShowToast={showToast}
        />
      )}

      {currentScreen === 'profile' && (
        <ScreenProfile
          profile={profile}
          tradeHistory={tradeHistory}
          onBack={() => navigateTo('home')}
          onLinkMobileId={handleLinkMobileId}
          onLogout={handleLogout}
          onShowToast={showToast}
        />
      )}

      {showBottomNav && (
        <BottomNav
          activeScreen={currentScreen}
          unreadChatCount={threads.length}
          onNavigate={navigateTo}
        />
      )}
    </PhoneFrame>
  );
}
