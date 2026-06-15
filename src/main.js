import Boot from './scenes/Boot.js';
import Game from './scenes/Game.js';
import GameOver from './scenes/GameOver.js';
import MainMenu from './scenes/MainMenu.js';
import Preloader from './scenes/Preloader.js'; 
import LoginScene from './scenes/LoginScene.js';
import PauseScene from './scenes/PauseScene.js';
import HUDScene from './scenes/HUDScene.js';
import CreditsScene from './scenes/CreditsScene.js';   
import LevelCompleted from './scenes/LevelCompleted.js'; 

const config = {
    type: Phaser.AUTO, 
    width: 960,        
    height: 640,       
    parent: 'game-container',
    backgroundColor: '#020202', 
    scale: {
        mode: Phaser.Scale.FIT, 
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
        default: 'arcade', 
        arcade: {
            gravity: { y: 1200 }, 
            debug: false 
        }
    },
    scene: [
        Boot,
        Preloader, 
        LoginScene,
        MainMenu,
        Game,
        PauseScene,
        HUDScene,
        GameOver,
        CreditsScene,    
        LevelCompleted   
    ]
};

export default new Phaser.Game(config);