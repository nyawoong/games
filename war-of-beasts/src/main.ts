import Phaser from 'phaser';
import { gameConfig } from './config/game';
import './style.css';
import { installFullscreen } from './ui/fullscreen';

const game = new Phaser.Game(gameConfig);
// 시작 화면의 create가 끝난 후에만 로딩 안내를 제거한다.
const markReady = () => {
  if (!game.scene.isActive('StartScene')) return;
  const scene = game.scene.getScene('StartScene');
  if (!scene || scene.sys.settings.status !== Phaser.Scenes.RUNNING) return;
  document.getElementById('wob-boot')?.remove();
  game.events.off(Phaser.Core.Events.STEP, markReady);
};
game.events.on(Phaser.Core.Events.STEP, markReady);
installFullscreen(game);

if (import.meta.hot) {
  import.meta.hot.dispose(() => game.destroy(true));
}
