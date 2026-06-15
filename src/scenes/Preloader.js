import Phaser from 'phaser';

export default class Preloader extends Phaser.Scene {
    constructor() {
        super('Preloader');
    }

    preload() {
        this.load.setPath('/assets/');

        const anchoPantalla = this.cameras.main.width;
        const altoPantalla = this.cameras.main.height;

        const loadingText = this.add.text(anchoPantalla / 2, altoPantalla / 2, 'Preparando el Castillo...', {
            fontFamily: 'Arial', fontSize: '24px', fill: '#ffffff'
        }).setOrigin(0.5);

        this.load.on('progress', (value) => {
            loadingText.setText(`Preparando el Castillo: ${Math.floor(value * 100)}%`);
        });

        // --- 1. CARGA DE AUDIO ---
        for (let i = 1; i <= 3; i++) {
            this.load.audio(`musica_nivel${i}`, `audio/bgm_nivel${i}.mp3`);
        }
        this.load.audio('musica_defeat', 'audio/game_over.mp3');
        this.load.audio('click_hover', 'audio/click_hover.mp3');
        this.load.audio('ataque_hit', 'audio/ataque_hit.mp3');
        this.load.audio('jugador_hurt', 'audio/jugador_hurt.mp3');
        this.load.audio('ataque_normal', 'audio/ataque_normal.mp3');
        this.load.audio('musica_creditos', 'audio/musica_creditos.mp3');

        // --- 2. TILESETS Y MAPAS JSON ---
        this.load.image('Floor', 'images/FloorTiles1.png');
        this.load.image('Decor', 'images/Decor.png');
        this.load.image('Ground', 'images/OtherTiles1.png');

        for (let i = 1; i <= 3; i++) {
            this.load.tilemapTiledJSON(`mapa_nivel${i}`, `maps/nivel${i}.json`);
        }

        // --- 3. FONDOS PARALLAX DINÁMICOS ---
        for (let i = 1; i <= 3; i++) {
            this.load.image(`sky_${i}`, `images/bg/nivel${i}_cielo.png`);
            this.load.image(`mountains_${i}`, `images/bg/nivel${i}_montanas.png`);
            this.load.image(`castillo_${i}`, `images/bg/nivel${i}_castillo.png`);
            this.load.image(`copas1_${i}`, `images/bg/nivel${i}_copas1.png`);
            this.load.image(`copas2_${i}`, `images/bg/nivel${i}_copas2.png`);
            this.load.image(`arboles_${i}`, `images/bg/nivel${i}_arboles.png`);
        }
        this.load.image('medieval_login_bg', 'images/bg/medieval_login_bg.png');
        this.load.image('medieval_menu_bg', 'images/bg/medieval_menu_bg.png');
        this.load.image('medieval_gameover_bg', 'images/bg/medieval_gameover_bg.png');
        this.load.image('medieval_credits_bg', 'images/bg/medieval_credits_bg.png');

        // --- 4. SPRITESHEETS Y PERSONAJES ---
        this.load.spritesheet('ninja_salto', 'sprites/ninja_jump.png', { frameWidth: 144, frameHeight: 144 });
        this.load.spritesheet('ninja_caida', 'sprites/ninja_fall.png', { frameWidth: 144, frameHeight: 144 });
        this.load.spritesheet('ninja_reposo', 'sprites/ninja_idle.png', { frameWidth: 144, frameHeight: 144 });
        this.load.spritesheet('ninja_dmg', 'sprites/ninja_hurt.png', { frameWidth: 144, frameHeight: 144 });
        // --- ENEMIGO 2: EL PATRULLERO ---
        // (Ajustamos los frameWidth y frameHeight exactamente a tu cálculo)
        this.load.spritesheet('patrullero_idle', 'sprites/patrullero_idle.png', { frameWidth: 24, frameHeight: 32 });
        this.load.spritesheet('patrullero_walk', 'sprites/patrullero_walk.png', { frameWidth: 22, frameHeight: 33 });
        this.load.spritesheet('patrullero_ataque', 'sprites/patrullero_ataque.png', { frameWidth: 43, frameHeight: 37 });
        this.load.spritesheet('patrullero_hurt', 'sprites/patrullero_hurt.png', { frameWidth: 30, frameHeight: 32 });
        
this.load.spritesheet('enemy_jefe', 'sprites/gran_jefe.png', { frameWidth: 140, frameHeight: 93 });        
        this.load.spritesheet('player', 'sprites/karateca_sheet.png', { frameWidth: 128, frameHeight: 128 });
    }

    create() {
        this.scene.start('LoginScene');
    }
}