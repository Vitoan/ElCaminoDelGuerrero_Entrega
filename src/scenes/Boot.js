import { Scene } from 'phaser';

export default class Boot extends Scene {
    constructor() {
        super('Boot');
    }

    create() {
        // Aquí luego configuraremos cosas iniciales. Por ahora, pasamos al Preloader.
        this.scene.start('Preloader');
    }
}