import { BarChart3, Building2, Eye, MessageSquare, Star, Users } from 'lucide-react';

export const brokerStats = [
  { label: '등록 매물 수', value: '24개', delta: '이번 달 +4', icon: Building2, color: 'blue', data: [12, 14, 13, 16, 18, 20, 24] },
  { label: '신규 문의', value: '12건', delta: '이번 주 +6', icon: MessageSquare, color: 'mint', data: [2, 5, 4, 7, 8, 10, 12] },
  { label: '저장된 매물', value: '86건', delta: '관심 +18%', icon: Star, color: 'violet', data: [34, 40, 45, 52, 61, 73, 86] },
  { label: '계약 가능 리드', value: '7명', delta: '상담 우선', icon: Users, color: 'mint', data: [1, 2, 2, 3, 5, 6, 7] },
];

export const brokerProperties = [
  { id: 1, name: '강남역 앞문 A매물', location: '강원대 상권 앞문', industry: '카페/디저트 추천', rent: '80만원', deposit: '1,000만원', fee: '10만원', fit: 87, views: 920, saves: 184, inquiries: 38, color: 'blue' },
  { id: 2, name: '춘천명동 B매물', location: '춘천 명동 상권', industry: '소형 음식점 추천', rent: '130만원', deposit: '2,000만원', fee: '20만원', fit: 78, views: 760, saves: 143, inquiries: 27, color: 'mint' },
  { id: 3, name: '퇴계동 C매물', location: '퇴계동 주거 상권', industry: '미용/소매 추천', rent: '100만원', deposit: '1,500만원', fee: '15만원', fit: 82, views: 540, saves: 96, inquiries: 19, color: 'violet' },
];

export type LeadStatus = '신규 문의' | '상담 필요' | '연락 완료' | '계약 검토';

export const brokerLeads = [
  { id: 1, name: '김민지', industry: '카페', budget: '5천만원', property: '강남역 앞문 A매물', message: '월세 조정 가능 여부가 궁금합니다.', status: '상담 필요' as LeadStatus },
  { id: 2, name: '이준호', industry: '소형 음식점', budget: '8천만원', property: '춘천명동 B매물', message: '권리금 포함 총 비용을 알고 싶습니다.', status: '연락 완료' as LeadStatus },
  { id: 3, name: '박서연', industry: '무인매장', budget: '3천만원', property: '퇴계동 C매물', message: '24시간 운영에 적합한지 궁금합니다.', status: '신규 문의' as LeadStatus },
  { id: 4, name: '최다은', industry: '디저트', budget: '6천만원', property: '강남역 앞문 A매물', message: '사진과 실측 도면을 추가로 보고 싶습니다.', status: '계약 검토' as LeadStatus },
];

export const brokerWeeklyInquiries = [
  { day: '월', inquiries: 5 },
  { day: '화', inquiries: 8 },
  { day: '수', inquiries: 6 },
  { day: '목', inquiries: 11 },
  { day: '금', inquiries: 12 },
  { day: '토', inquiries: 9 },
  { day: '일', inquiries: 7 },
];

export const brokerPropertyAnalytics = [
  { name: '강남역 앞문 A매물', inquiries: 38 },
  { name: '춘천명동 B매물', inquiries: 27 },
  { name: '퇴계동 C매물', inquiries: 19 },
  { name: '후평동 D매물', inquiries: 8 },
];

export const brokerIndustryRatio = [
  { name: '카페/디저트', value: 42, color: '#2563eb' },
  { name: '소형 음식점', value: 28, color: '#14b8a6' },
  { name: '무인매장', value: 18, color: '#8b5cf6' },
  { name: '기타', value: 12, color: '#94a3b8' },
];

export const brokerAnalyticsStats = [
  { label: '총 조회 수', value: '2,430회', delta: '지난달 +21%', icon: Eye, color: 'blue', data: [220, 280, 310, 380, 420, 510, 610] },
  { label: '총 저장 수', value: '486회', delta: '관심 +18%', icon: Star, color: 'violet', data: [42, 60, 72, 84, 96, 112, 128] },
  { label: '총 문의 수', value: '92건', delta: '전환 +9%', icon: MessageSquare, color: 'mint', data: [8, 10, 12, 14, 15, 16, 17] },
  { label: '평균 적합도', value: '83점', delta: '상위권', icon: BarChart3, color: 'blue', data: [72, 76, 78, 80, 81, 83, 83] },
];
