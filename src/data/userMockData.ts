import {
  Bot,
  Building2,
  ChartNoAxesCombined,
  CircleDollarSign,
  Coffee,
  Landmark,
  MapPin,
  Percent,
  Store,
  Target,
  TrendingUp,
  Users,
  WalletCards,
} from 'lucide-react';

export type RegionColor = 'blue' | 'mint' | 'violet';

export const userNavItems = [
  { label: '상권 분석', path: '/user/report' },
  { label: '매물 비교', path: '/user/properties' },
  { label: '수익 시뮬레이션', path: '/user/simulator' },
];

export const regions = [
  {
    rank: 1,
    name: '강남역 앞문',
    score: 86,
    color: 'blue' as RegionColor,
    summary: '유동인구가 많고 20대 비율이 높음',
    tags: ['20대 유동인구', '카페 적합', '경쟁 높음'],
    x: 29,
    y: 34,
    path: 'M78 95 L140 62 L214 83 L240 150 L205 215 L116 229 L54 178 Z',
  },
  {
    rank: 2,
    name: '춘천명동',
    score: 78,
    color: 'mint' as RegionColor,
    summary: '관광객 유입이 많고 집객력이 안정적',
    tags: ['관광 유입', '집객 우수', '임대료 높음'],
    x: 57,
    y: 44,
    path: 'M372 114 L472 92 L560 138 L548 218 L468 258 L372 222 L332 162 Z',
  },
  {
    rank: 3,
    name: '퇴계동',
    score: 71,
    color: 'violet' as RegionColor,
    summary: '주거 배후지 수요가 안정적',
    tags: ['주거 수요', '안정권', '확장 가능'],
    x: 75,
    y: 64,
    path: 'M598 254 L698 248 L768 306 L740 398 L618 422 L542 354 Z',
  },
];

export const kpis = [
  { label: '유동인구', value: '68,247명', delta: '▲ 12.4% 전주 대비', icon: Users, color: 'blue', data: [18, 27, 22, 31, 28, 36, 30, 33, 46, 38, 35, 49, 76, 59, 45, 63] },
  { label: '경쟁 점포 수', value: '1,248개', delta: '▲ 8.7% 전주 대비', icon: Store, color: 'mint', data: [22, 25, 21, 29, 24, 31, 26, 24, 34, 48, 57, 44, 36, 53, 67, 66] },
  { label: '평균 임대료', value: '28,500원/3.3㎡', delta: '▲ 3.2% 전주 대비', icon: CircleDollarSign, color: 'violet', data: [25, 32, 29, 35, 41, 34, 31, 28, 38, 34, 52, 57, 43, 37, 50, 61] },
  { label: '공실률', value: '6.8%', delta: '▼ 1.2% 전주 대비', icon: Building2, color: 'mint', data: [44, 35, 32, 48, 39, 42, 33, 29, 34, 28, 37, 41, 30, 36, 28, 32] },
];

export const features = [
  { title: '입지 분석', body: '유동인구, 경쟁업체, 소비 성향을 기반으로 최적 입지를 찾습니다.', icon: MapPin, tone: 'blue' },
  { title: '공실 매물', body: '조건에 맞는 실제 매물을 빠르게 비교하고 추천합니다.', icon: Store, tone: 'mint' },
  { title: '수익 예측', body: '예상 매출과 비용을 조정하며 손익분기점을 확인합니다.', icon: TrendingUp, tone: 'violet' },
];

export const conditionOptions = {
  business: ['카페 / 디저트', '샐러드', '분식', '소형 베이커리'],
  budget: ['3천만원 ~ 5천만원', '5천만원 ~ 8천만원', '1억원 이하'],
  age: ['10대', '20대', '30대'],
  operation: ['1인 운영', '직원 1명', '직원 2명 이상'],
  priorities: ['유동인구', '월세', '경쟁 강도', '공실률'],
};

export const previewReasons = [
  { icon: Users, text: '20대 유동인구가 많은 상권을 우선 분석해요', tone: 'mint' },
  { icon: Landmark, text: '대학가와 역세권 선호 상권을 중심으로 추천해요', tone: 'violet' },
  { icon: CircleDollarSign, text: '중간 수준의 월세 상권을 우선 고려해요', tone: 'blue' },
];

export const properties = [
  {
    rank: 1,
    name: '강남역 앞문 A매물',
    location: '강원대 상권 앞문',
    deposit: '1,000만원',
    rent: '80만원',
    fee: '10만원',
    size: '14평',
    fixed: '310만원',
    sales: '950만원',
    fit: 87,
    status: '매우 높음',
    color: 'blue' as RegionColor,
    industry: '카페/디저트 추천',
  },
  {
    rank: 2,
    name: '춘천명동 B매물',
    location: '춘천 명동 상권',
    deposit: '2,000만원',
    rent: '130만원',
    fee: '20만원',
    size: '18평',
    fixed: '390만원',
    sales: '1,250만원',
    fit: 78,
    status: '높음',
    color: 'mint' as RegionColor,
    industry: '소형 음식점 추천',
  },
  {
    rank: 3,
    name: '퇴계동 C매물',
    location: '퇴계동 주거 상권',
    deposit: '1,500만원',
    rent: '100만원',
    fee: '15만원',
    size: '16평',
    fixed: '340만원',
    sales: '1,050만원',
    fit: 82,
    status: '높음',
    color: 'violet' as RegionColor,
    industry: '미용/소매 추천',
  },
];

export const simulatorDefaults = [
  { key: 'sales', label: '월 매출', value: 1500, min: 500, max: 3000, step: 50, unit: '만원', icon: ChartNoAxesCombined, tone: 'blue' },
  { key: 'costRate', label: '원가율', value: 35, min: 10, max: 60, step: 1, unit: '%', icon: Percent, tone: 'violet' },
  { key: 'labor', label: '인건비', value: 120, min: 0, max: 500, step: 10, unit: '만원', icon: Users, tone: 'mint' },
  { key: 'rent', label: '월세', value: 80, min: 0, max: 250, step: 5, unit: '만원', icon: Building2, tone: 'violet' },
  { key: 'maintenance', label: '관리비', value: 10, min: 0, max: 50, step: 1, unit: '만원', icon: WalletCards, tone: 'mint' },
  { key: 'etc', label: '기타비용', value: 30, min: 0, max: 100, step: 5, unit: '만원', icon: Target, tone: 'violet' },
] as const;

export const dashboardBadges = [
  { icon: Bot, title: 'AI 상권 추천', desc: '데이터 기반 최적 상권 제안' },
  { icon: Store, title: '실시간 매물 비교', desc: '공실 매물 한눈에 비교' },
  { icon: TrendingUp, title: '월 수익 시뮬레이션', desc: '손익분기점까지 예측' },
];

export const filterChips = [
  { icon: MapPin, label: '지역: 춘천' },
  { icon: Coffee, label: '업종: 카페/디저트' },
  { icon: CircleDollarSign, label: '예산: 3천만원 ~ 5천만원' },
  { icon: ChartNoAxesCombined, label: '정렬: 적합순' },
];
