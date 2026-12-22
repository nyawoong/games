# 백수의 전쟁 — WAR OF BEASTS

NYAWOONG STUDIO의 한국 전통 판타지와 SD 동물 캐릭터를 주제로 한 1대1 실시간 전략 게임입니다. PC 및 모바일 웹, 세로형 한 손 조작을 목표로 합니다.

현재는 개발 3단계로, 시작 화면의 전투 시작 버튼에서 전투 맵과 UI 화면으로 이동합니다. 상단 점수·03:00 타이머·5개 충전된 엽전은 고정 표시입니다. 건물 6개와 체력 게이지, 강과 임시 다리 3개를 표시합니다. 하단 캐릭터 카드 7개는 터치 스와이프 또는 마우스 드래그로 확인하고 클릭·탭으로 선택할 수 있습니다. 드래그 중에는 카드가 선택되지 않습니다.

실제 소환·전투·AI·전직·속성·진법 및 타이머·자원 갱신은 구현하지 않았습니다. 외부 이미지나 추가 패키지를 사용하지 않습니다.

화면 위치·크기와 다리 위치 목록은 `src/config/battleLayout.ts`, 임시 건물 체력 및 표시 값은 `src/data/battlePreview.ts`, 카드 순서·임시 소환 비용은 `src/data/characters.ts`에서 관리합니다. 현재 값은 최종 밸런스가 아닙니다.

## 기술 구성

- Vite / Vanilla TypeScript / Phaser / HTML·CSS
- 540 × 960 기준 해상도(9:16)
- Phaser FIT 및 CENTER_BOTH로 화면 비율을 유지하며 중앙 배치
- 모바일 동적 뷰포트와 안전 영역 대응. 화면 비율이 다르면 여백이 생깁니다.

## 실행

Node.js 22.12 이상을 사용합니다. PowerShell 실행 정책 변경 없이 다음 명령을 실행합니다.

```powershell
npm.cmd ci
npm.cmd run dev
```

터미널에 표시된 로컬 주소(기본 http://127.0.0.1:5173)를 브라우저에서 엽니다.
이미 패키지가 설치되어 있으면 `npm.cmd ci`는 생략합니다.

```powershell
npm.cmd run typecheck
npm.cmd run build
npm.cmd run preview
```

빌드 결과는 `dist/`에 생성되며 preview는 기본 http://127.0.0.1:4173에서 제공합니다.
개발 서버 종료는 Ctrl+C입니다.
실물 모바일에서 확인하려면 같은 네트워크에서 `npm.cmd run dev -- --host 0.0.0.0`으로 실행 후 PC의 LAN 주소로 접속합니다.

## 구조

```text
src/
  config/game.ts             # Phaser 실행 및 화면 설정
  game/scenes/StartScene.ts  # 시작 Scene
  game/scenes/BattleScene.ts # 전투 화면 Scene
  config/battleLayout.ts     # 배치·다리·화면 테마 설정
  data/battlePreview.ts      # UI 검증용 임시 표시 값
  data/characters.ts         # 카드 순서 및 임시 소환 비용
  ui/createBattleHud.ts      # 상단 점수·타이머·엽전
  ui/createBattleMap.ts      # 전장·건물·체력 게이지
  ui/CharacterCardTray.ts    # 카드 스크롤 및 선택 입력
  ui/battlePrimitives.ts     # 공통 텍스트·엽전 도형
  ui/createStartScreen.ts   # 시작 화면 표현
  data/README.md            # 추후 게임 데이터 관리 위치
  main.ts                   # 게임 진입점 및 HMR 정리
  style.css                 # 페이지 레이아웃
index.html
package.json
package-lock.json
tsconfig.json
AGENTS.md
```

캐릭터 능력치와 게임 규칙은 확정 후 `src/data/`에 추가합니다.
`.npmrc`는 캐시 경로를 프로젝트 내부 `.npm-cache/`로 제한합니다.
`node_modules/`, `dist/`, `.npm-cache/`는 Git 추적 대상에서 제외합니다.
상위 저장소 설정은 변경하지 않습니다.

구성 참고: [Vite 공식 가이드](https://vite.dev/guide/), [Phaser Scale Manager](https://phaser.io/oss/docs/phaser/concepts/scale-manager).

### STEP 21-HF 실행 복구

이 패키지는 기존 그래픽과 STEP 21까지 누적된 전체 소스(의존성 설치 파일, 잠금 파일 포함)를 담고 있습니다. 기존 프로젝트와 별도의 폴더에 압축을 풀고 해당 폴더에서 실행해 주세요. `node_modules`는 포함되지 않습니다.

```powershell
npm.cmd ci
npm.cmd run dev -- --force
```

개발 서버가 알려 주는 주소(기본 http://127.0.0.1:5173/)로 접속합니다. 기존 Vite 개발 서버가 실행 중이면 먼저 Ctrl+C로 종료합니다. 화면이 정상적으로 나오지 않는다면 F12 → Console 오류 메시지를 확인합니다.

### STEP 22 연속 도전

- 게임 시작: STAGE 01 덱 구성 또는 저장된 스테이지 이어하기.
- 승리하면 다음 스테이지로 자동 저장됩니다. 게임 도중 종료하면 해당 스테이지의 덱 구성부터 다시 시작합니다.
- 기록은 동일 브라우저, 동일 주소에서 유지됩니다. 개발 확인용 난이도 선택: http://127.0.0.1:5173/?devDifficulty=1
- 기존 프로젝트 업데이트 시 개발 서버를 종료한 다음 ZIP 내부의 모든 폴더와 파일을 `war-of-beasts` 루트에 덮어쓰고 `npm.cmd run dev -- --force`로 실행합니다. `package.json` 의존성은 이전 단계와 동일하므로 이미 설치되어 있다면 재설치할 필요는 없습니다. 로컬 변경은 먼저 백업하세요.
