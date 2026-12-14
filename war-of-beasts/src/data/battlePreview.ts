// UI 검증용 임시 값입니다. 실제 경기 상태나 최종 밸런스가 아닙니다.
export const battlePreview = {
  enemyName: 'COM', allyName: 'PLAYER', enemyScore: 0, allyScore: 0, timer: '03:00',
  coinCapacity: 10, chargedCoins: 5,
  buildingHealth: { palace: 5000, tower: 2500 },
} as const;
