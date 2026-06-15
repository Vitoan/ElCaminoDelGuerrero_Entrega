import Phaser from 'phaser';

export default class Preloader extends Phaser.Scene {
    constructor() {
        super('Preloader');
    }

    preload() {
        this.load.setPath('assets/');

        // --- TILEMAPS (IMPORTANTE: Embed Tilesets en Tiled) ---
        this.load.tilemapTiledJSON('mapa_nivel1', 'maps/nivel1.json');

        // Tilesets
        this.load.image('FloorTiles1', 'images/FloorTiles1.png');
        this.load.image('Decor', 'images/Decor.png');
        this.load.image('OtherTiles1', 'images/OtherTiles1.png');

        // Fondos Parallax
        this.load.image('bg_cielo', 'images/bg/nivel1_cielo.png');
        this.load.image('bg_montanas', 'images/bg/nivel1_montanas.png');
        this.load.image('bg_castillo', 'images/bg/nivel1_castillo.png');
        this.load.image('bg_copas1', 'images/bg/nivel1_copas1.png');
        this.load.image('bg_arboles', 'images/bg/nivel1_arboles.png');

        // Sprites del jugador (estilo Hollow Knight)
        this.load.spritesheet('player', 'sprites/karateca_sheet.png', { 
            frameWidth: 128, frameHeight: 128 
        });

        // Enemigos básicos
        this.load.spritesheet('ninja', 'sprites/ninja_idle.png', { frameWidth: 144, frameHeight: 144 });

        // UI
        this.load.image('medieval_menu_bg', 'images/bg/medieval_menu_bg.png');

        // Audio (más adelante expandiremos)
        this.load.audio('bgm_nivel1', 'audio/bgm_nivel1.mp3');
        this.load.audio('slash', 'audio/ataque_normal.mp3');
        this.load.audio('hurt', 'audio/jugador_hurt.mp3');
    }

    create() {
        // Crear animaciones del jugador aquí (centralizado)
        this.createPlayerAnims();
        this.scene.start('LoginScene');
    }

    createPlayerAnims() {
        const anims = this.anims;

        anims.create({ key: 'idle',   frames: anims.generateFrameNumbers('player', { start: 0, end: 7 }), frameRate: 10, repeat: -1 });
        anims.create({ key: 'run',    frames: anims.generateFrameNumbers('player', { start: 8, end: 15 }), frameRate: 12, repeat: -1 });
        anims.create({ key: 'jump',   frames: anims.generateFrameNumbers('player', { start: 16, end: 19 }), frameRate: 10, repeat: 0 });
        anims.create({ key: 'fall',   frames: anims.generateFrameNumbers('player', { start: 20, end: 23 }), frameRate: 10, repeat: 0 });
        anims.create({ key: 'slash',  frames: anims.generateFrameNumbers('player', { start: 24, end: 31 }), frameRate: 18, repeat: 0 });
        anims.create({ key: 'dash',   frames: anims.generateFrameNumbers('player', { start: 32, end: 37 }), frameRate: 20, repeat: 0 });
    }
}