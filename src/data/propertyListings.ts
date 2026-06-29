import csvRaw from '../../춘천_상가부동산_매물_가상데이터_202606.csv?raw';

export type PropertyTone = 'blue' | 'mint' | 'violet';

type CsvRow = Record<string, string>;

export type PropertyListing = {
  rank: number;
  id: string;
  name: string;
  location: string;
  deposit: string;
  rent: string;
  fee: string;
  premium: string;
  salePrice: string;
  size: string;
  fixed: string;
  fit: number;
  status: string;
  color: PropertyTone;
  industry: string;
  type: string;
  dealType: string;
  grade: string;
  registeredAt: string;
  parking: string;
  elevator: string;
  zoning: string;
  listingStatus: string;
  dong: string;
  areaPyeong: number;
  areaSquareMeter: number;
  depositAmount: number;
  rentAmount: number;
  maintenanceFeeAmount: number;
  premiumAmount: number;
  salePriceAmount: number;
  parkingAvailable: boolean;
  lat: number;
  lng: number;
};

const colors: PropertyTone[] = ['blue', 'mint', 'violet'];
const PYEONG_TO_SQUARE_METER = 3.3058;

function parseCsvLine(line: string) {
  const values: string[] = [];
  let value = '';
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];

    if (char === '"' && quoted && next === '"') {
      value += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === ',' && !quoted) {
      values.push(value);
      value = '';
    } else {
      value += char;
    }
  }

  values.push(value);
  return values;
}

function parseCsv(raw: string): CsvRow[] {
  const lines = raw.trim().split(/\r?\n/);
  const headers = parseCsvLine(lines[0]);

  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    return headers.reduce<CsvRow>((row, header, index) => {
      row[header] = values[index] ?? '';
      return row;
    }, {});
  });
}

function toNumber(value: string) {
  const parsed = Number(String(value ?? '').replace(/,/g, ''));
  return Number.isFinite(parsed) ? parsed : 0;
}

function money(value: number, emptyLabel = '-') {
  if (!value) return emptyLabel;
  return `${value.toLocaleString('ko-KR')}만원`;
}

function getIndustry(row: CsvRow) {
  const type = row['매물유형'];
  const grade = row['상권등급'];
  const area = toNumber(row['전용면적_평']);

  if (area >= 120) return '피트니스/키즈카페 추천';
  if (area >= 80) return '대형 음식점/대형 소매 추천';
  if (area >= 50) return '대형 카페/스터디카페 추천';
  if (type.includes('음식점')) return '음식점 추천';
  if (type.includes('카페')) return '카페/베이커리 추천';
  if (type.includes('학원')) return '학원/스터디카페 추천';
  if (type.includes('1층') || type.includes('코너')) return '카페/소매 추천';
  if (grade === 'S') return '소매/생활서비스 추천';
  return '소형 창업 추천';
}

function getFit(row: CsvRow, rank: number) {
  const gradeScore: Record<string, number> = { S: 92, A: 84, B: 76, C: 68 };
  const base = gradeScore[row['상권등급']] ?? 72;
  const firstFloorBonus = row['매물유형'].includes('1층') || row['매물유형'].includes('코너') ? 4 : 0;
  const vacancyBonus = row['매물상태'] === '공실' ? 2 : 0;
  const recencyBonus = row['등록일'] >= '2026-06-01' ? 2 : 0;

  return Math.min(99, Math.max(60, base + firstFloorBonus + vacancyBonus + recencyBonus - Math.floor(rank / 8)));
}

function getStatus(fit: number) {
  if (fit >= 92) return '매우 적합';
  if (fit >= 84) return '적합';
  if (fit >= 76) return '검토 가능';
  return '추가 검토';
}

function formatArea(area: number) {
  return `${area.toFixed(1)}평`;
}

function toListing(row: CsvRow, index: number): PropertyListing {
  const rank = index + 1;
  const rent = toNumber(row['월세_만원']);
  const fee = toNumber(row['관리비_만원']);
  const deposit = toNumber(row['보증금_만원']);
  const premium = toNumber(row['권리금_만원']);
  const salePrice = toNumber(row['매매가_만원']);
  const areaPyeong = toNumber(row['전용면적_평']);
  const areaSquareMeter = toNumber(row['전용면적_㎡']) || Math.round(areaPyeong * PYEONG_TO_SQUARE_METER * 10) / 10;
  const fixed = rent + fee;
  const fit = getFit(row, rank);
  const isSale = row['거래유형'] === '매매';

  return {
    rank,
    id: row['매물ID'],
    name: `${row['행정동']} ${row['매물유형']}`,
    location: row['도로명주소'],
    deposit: isSale ? '-' : money(deposit),
    rent: isSale ? '매매' : money(rent),
    fee: money(fee),
    premium: money(premium, '권리금 없음'),
    salePrice: money(salePrice, '-'),
    size: formatArea(areaPyeong),
    fixed: isSale ? money(fee) : `월 ${money(fixed)}`,
    fit,
    status: getStatus(fit),
    color: colors[index % colors.length],
    industry: getIndustry(row),
    type: row['매물유형'],
    dealType: row['거래유형'],
    grade: row['상권등급'],
    registeredAt: row['등록일'],
    parking: row['주차가능여부'],
    elevator: row['엘리베이터'],
    zoning: row['용도지역'],
    listingStatus: row['매물상태'],
    dong: row['행정동'],
    areaPyeong,
    areaSquareMeter,
    depositAmount: deposit,
    rentAmount: rent,
    maintenanceFeeAmount: fee,
    premiumAmount: premium,
    salePriceAmount: salePrice,
    parkingAvailable: row['주차가능여부'] === '가능',
    lat: toNumber(row['위도']),
    lng: toNumber(row['경도']),
  };
}

export const properties = parseCsv(csvRaw)
  .map(toListing)
  .sort((a, b) => b.fit - a.fit || a.rank - b.rank)
  .map((property, index) => ({ ...property, rank: index + 1 }));

export const propertySummary = {
  total: properties.length,
  rentCount: properties.filter((property) => property.dealType === '임대').length,
  saleCount: properties.filter((property) => property.dealType === '매매').length,
  topDong: properties[0]?.dong ?? '춘천시',
};

export function toRecommendationListing(property: PropertyListing) {
  return {
    id: property.id,
    dong: property.dong,
    propertyType: property.type,
    commercialGrade: property.grade,
    areaPyeong: property.areaPyeong,
    areaSquareMeter: property.areaSquareMeter,
    deposit: property.depositAmount,
    rent: property.rentAmount,
    maintenanceFee: property.maintenanceFeeAmount,
    premium: property.premiumAmount,
    parking: property.parkingAvailable,
    lat: property.lat,
    lng: property.lng,
  };
}
