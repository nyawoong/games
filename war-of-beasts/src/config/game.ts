import Phaser from 'phaser';
import { StartScene } from '../game/scenes/StartScene';
import { BattleScene } from '../game/scenes/BattleScene';

import { PauseScene } from '../game/scenes/PauseScene';

export const GAME_WIDTH = 540;
export const GAME_HEIGHT = 960;

export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#142c31',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
  },
  scene: [StartScene, BattleScene, PauseScene],
};
