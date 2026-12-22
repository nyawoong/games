// 요청된 고정 표시 순서와 임시 소환 비용. 전투 능력치는 아직 정의하지 않습니다.
export const characters = [
  { id: 'bear', name: '웅백', job: '수문장', cost: 3, color: 0xbca082 },
  { id: 'tiger', name: '산군', job: '무사', cost: 3, color: 0xd9a367 },
  { id: 'rabbit', name: '비월', job: '궁수', cost: 3, color: 0xd6cdc1 },
  { id: 'fox', name: '미호', job: '도사', cost: 4, color: 0xd68e73 },
  { id: 'cat', name: '야묘', job: '자객', cost: 4, color: 0xa5a1c6 },
  { id: 'owl', name: '약손', job: '의원', cost: 3, color: 0x91b49a },
  { id: 'boar', name: '파군', job: '공성병', cost: 3, color: 0xa39588 },
  { id: 'deer', name: '녹선', job: '주술사', cost: 3, color: 0xc5a9d9 },
] as const;
