export type ScreenId =
  | 'onboarding'
  | 'home'
  | 'categories'
  | 'detail'
  | 'register'
  | 'chat'
  | 'profile';

export type ItemCategory =
  | '전체'
  | '전공서적'
  | '노트북/노트'
  | '실습기자재'
  | '학과잠바'
  | '자취용품';

export type ItemCondition = '미개봉' | '최상' | '상' | '중';

export interface MarketItem {
  id: string;
  title: string;
  price: number;
  originalPrice: number;
  discountRate: number;
  category: Exclude<ItemCategory, '전체'>;
  department: string;
  courseTag: string;
  timeAgo: string;
  likes: number;
  views: number;
  isLiked?: boolean;
  isReserved?: boolean;
  imageUrl: string;
  fallbackIcon: 'book' | 'laptop' | 'jacket' | 'appliance' | 'calculator' | 'tablet';
  topBadge?: {
    label: string;
    tone: 'dark' | 'orange';
  };
  bottomBadge?: {
    label: string;
    tone: 'white' | 'orange' | 'green';
  };
  condition: ItemCondition;
  conditionTags: string[];
  description: string;
  preferredZones: string[];
  seller: {
    name: string;
    department: string;
    studentYear: string;
    mannerScore: number;
    tradeCount: number;
    verified: boolean;
  };
  freeShippingCampus: boolean;
  acceptOffer: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'buyer' | 'seller' | 'system';
  text: string;
  time: string;
  read?: boolean;
}

export interface ChatThread {
  id: string;
  itemId: string;
  itemTitle: string;
  itemPrice: number;
  itemImage: string;
  itemStatus: '거래중' | '예약중' | '거래완료';
  partnerName: string;
  partnerDepartment: string;
  partnerYear: string;
  partnerTradeCount: number;
  partnerVerified: boolean;
  myFreeSlots: string;
  partnerFreeSlots: string;
  overlappingSlot: string;
  selectedSpot: string;
  confirmedAppointment?: {
    slot: string;
    spot: string;
  };
  messages: ChatMessage[];
}

export interface StudentProfile {
  email: string;
  name: string;
  department: string;
  studentYear: string;
  studentId: string;
  avatarUrl: string;
  mannerScore: number;
  tradeCount: number;
  purchaseCount: number;
  promiseRate: number;
  webmailVerified: boolean;
  mobileIdLinked: boolean;
  isMockLogin: boolean;
}

export interface TradeRecord {
  id: string;
  title: string;
  price: number;
  status: '거래완료' | '거래중';
  location: string;
  imageUrl: string;
  fallbackIcon: MarketItem['fallbackIcon'];
  type: 'sale' | 'purchase';
}
