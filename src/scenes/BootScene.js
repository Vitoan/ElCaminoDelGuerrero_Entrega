import Phaser from 'phaser';

export default class BootScene extends Phaser.Scene {
    constructor() {
        super('BootScene');
    }

    create() {
        // Escena de arranque mínima - solo configura globals y pasa al preloader
        this.registry.set('vidas', 3);
        this.registry.set('score', 0);
        this.registry.set('tiempo', 0);
        
        console.log('%c BootScene → Iniciando juego...', 'color:#ffcc00; font-weight:bold');
        this.scene.start('Preloader');
    }
}   