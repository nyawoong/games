// 개발 3-1단계 임시 배치 수치. 모두 540×960 논리 좌표계입니다.
// 향후 이동/충돌 판정도 아래 건물 중심과 크기를 참조해야 합니다.
const screen = { width: 540, height: 960 };
const regionRatios = { header: 0, field: 0.79, cards: 0.21 };
const headerHeight = Math.round(screen.height * regionRatios.header);
const fieldHeight = Math.round(screen.height * regionRatios.field);
const fieldBottom = headerHeight + fieldHeight;
const riverHeight = 31;

export const battleLayout = {
  ...screen,
  regionRatios,
  regions: {
    header: { y: 0, height: headerHeight },
    field: { y: headerHeight, height: fieldHeight },
    cards: { y: fieldBottom, height: screen.height - fieldBottom },
  },
  header: { height: headerHeight, labelY: 17, scoreY: 41, scoreOffsetY: 3, coinY: fieldBottom + 20, coinGap: 43 },
  field: { x: 0, y: headerHeight, width: 540, height: fieldHeight },
  river: { y: headerHeight + 395, height: riverHeight, bridgeXs: [115, 424], bridgeWidth: 72, bridgeOverhang: 12 },
  buildings: {
    enemy: { palace: { x: 269, y: headerHeight + 144 }, towers: [{ x: 85, y: headerHeight + 198 }, { x: 455, y: headerHeight + 198 }] },
    ally: { palace: { x: 270, y: headerHeight + 708 }, towers: [{ x: 86, y: headerHeight + 639 }, { x: 456, y: headerHeight + 639 }] },
    palaceSize: { width: 240, height: 52 },
    towerSize: { width: 94, height: 48 },
    decoration: { roofOverhangRatio: 9 / 66, roofRiseRatio: 16 / 54, roofBaseRatio: 6 / 54, shadowHeight: 12, healthGap: -12, healthHeight: 18 },
  },
  cards: { x: 18, y: fieldBottom + 40, width: 504, height: 140, gap: 8, visible: 4, dragThreshold: 10, hintY: fieldBottom + 9, scrollbarY: fieldBottom + 167 },
  startButton: { x: 270, y: 664, width: 260, height: 66 },
} as const;

export const battleTheme = {
  font: '"Malgun Gothic", "Apple SD Gothic Neo", sans-serif',
  background: 0x101f25,
  panel: 0x192f36,
  gold: 0xd7bb72,
  enemy: 0xd9847d,
  ally: 0x7dbdb4,
  text: '#f1e8cf',
};
