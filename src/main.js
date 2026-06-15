import Phaser from 'phaser';
import config from './config.js';

import BootScene from './scenes/BootScene.js';
import Preloader from './scenes/Preloader.js';
import LoginScene from './scenes/LoginScene.js';
import MainMenu from './scenes/MainMenu.js';
import GameScene from './scenes/GameScene.js';
import HUDScene from './scenes/HUDScene.js';
import PauseScene from './scenes/PauseScene.js';
import LevelCompleted from './scenes/LevelCompleted.js';
import GameOver from './scenes/GameOver.js';

new Phaser.Game({
    ...config,
    scene: [BootScene, Preloader, LoginScene, MainMenu, GameScene, HUDScene, PauseScene, LevelCompleted, GameOver],
    parent: 'game',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    }
});