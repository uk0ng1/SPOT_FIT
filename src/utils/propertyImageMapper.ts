const PROPERTY_IMAGE_COUNT = 176;
const PROPERTY_IMAGE_BASE = '/images/properties';
export const PROPERTY_IMAGE_PLACEHOLDER = `${PROPERTY_IMAGE_BASE}/property-placeholder.svg`;

type PropertyImageTarget = {
  id: string;
  dong?: string;
};

const districtGroups: Record<string, string[]> = {
  downtown: ['조운동', '소양동', '약사명동', '중앙로', '근화동', '요선동', '교동'],
  university: ['효자2동', '효자3동', '효자동'],
  residential: ['석사동', '퇴계동'],
  commercial: [],
};

export function getPropertyImageUrl(property: PropertyImageTarget) {
  if (!property.id) return PROPERTY_IMAGE_PLACEHOLDER;
  const group = getDistrictGroup(property.dong);
  const index = stableHash(`${group}:${property.id}`) % PROPERTY_IMAGE_COUNT;
  return `${PROPERTY_IMAGE_BASE}/property_${String(index + 1).padStart(3, '0')}.png`;
}

export function getDistrictGroup(dong?: string) {
  const normalized = dong?.trim() ?? '';
  for (const [group, districts] of Object.entries(districtGroups)) {
    if (districts.some((district) => normalized.includes(district))) {
      return group;
    }
  }
  return 'commercial';
}

function stableHash(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash >>> 0);
}
