import Phaser from 'phaser';
import { gameConfig } from './config/game';
import './style.css';
import { installFullscreen } from './ui/fullscreen';

const game = new Phaser.Game(gameConfig);
installFullscreen(game);

if (import.meta.hot) {
  import.meta.hot.dispose(() => game.destroy(true));
}
