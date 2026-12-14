// 개발 3-1단계 임시 배치 수치. 모두 540×960 논리 좌표계입니다.
// 향후 이동/충돌 판정도 아래 건물 중심과 크기를 참조해야 합니다.
const screen = { width: 540, height: 960 };
const regionRatios = { header: 0.12, field: 0.70, cards: 0.18 };
const headerHeight = Math.round(screen.height * regionRatios.header);
const fieldHeight = Math.round(screen.height * regionRatios.field);
const fieldBottom = headerHeight + fieldHeight;
const fieldCenterY = headerHeight + fieldHeight / 2;
const palaceInset = 68;
const towerInset = 98;
const riverHeight = 56;

export const battleLayout = {
  ...screen,
  regionRatios,
  regions: {
    header: { y: 0, height: headerHeight },
    field: { y: headerHeight, height: fieldHeight },
    cards: { y: fieldBottom, height: screen.height - fieldBottom },
  },
  header: { height: headerHeight, labelY: 17, scoreY: 41, scoreOffsetY: 3, coinY: 89, coinGap: 43 },
  field: { x: 18, y: headerHeight, width: 504, height: fieldHeight },
  river: { y: fieldCenterY - riverHeight / 2, height: riverHeight, bridgeXs: [108, 432], bridgeWidth: 84, bridgeOverhang: 10 },
  buildings: {
    enemy: { palace: { x: 270, y: headerHeight + palaceInset }, towers: [{ x: 78, y: headerHeight + towerInset }, { x: 462, y: headerHeight + towerInset }] },
    ally: { palace: { x: 270, y: fieldBottom - palaceInset }, towers: [{ x: 78, y: fieldBottom - towerInset }, { x: 462, y: fieldBottom - towerInset }] },
    palaceSize: { width: 104 * 0.8, height: 62 * 0.8 },
    towerSize: { width: 66 * 0.75, height: 54 * 0.75 },
    decoration: { roofOverhangRatio: 9 / 66, roofRiseRatio: 16 / 54, roofBaseRatio: 6 / 54, shadowHeight: 12, healthGap: 4, healthHeight: 18 },
  },
  cards: { x: 18, y: fieldBottom + 20, width: 504, height: 140, gap: 8, visible: 4, dragThreshold: 10, hintY: fieldBottom + 9, scrollbarY: fieldBottom + 167 },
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
