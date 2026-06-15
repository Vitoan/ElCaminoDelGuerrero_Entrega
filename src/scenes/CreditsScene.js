import { Scene } from 'phaser';
import audioManager from '../utils/AudioManager.js';

export default class CreditsScene extends Scene {
    constructor() {
        super('CreditsScene');
    }

    init(data) {
        this.isOverlay = data.overlay || false;
    }

    create() {
        if (this.isOverlay) {
            this.add.text(480, 150, 'EL CAMINO DEL GUERRERO', {
                fontFamily: '"MedievalSharp"', fontSize: '32px', fill: '#ffffff', fontStyle: 'bold',
                stroke: '#000000', strokeThickness: 6
            }).setOrigin(0.5);

            this.add.text(480, 220, 'Desarrollado por: Víctor\nMateria: Videojuegos en JS\nULP (2026)', {
                fontFamily: '"Press Start 2P"', fontSize: '10px', fill: '#ffffff', align: 'center', lineSpacing: 12,
                stroke: '#000000', strokeThickness: 4
            }).setOrigin(0.5);

            this.add.text(480, 380, 'CONTROLES:\n\n← / → : MOVERSE\n↑ : SALTAR\nZ : ATAQUE COMÚN\nX : ATAQUE AÉREO\nESC : MENÚ PAUSA', {
                fontFamily: '"Press Start 2P"', fontSize: '10px', fill: '#ffffff', align: 'center', lineSpacing: 10,
                stroke: '#000000', strokeThickness: 4
            }).setOrigin(0.5);

            // Botón para volver al menú principal en la esquina superior derecha
            const btnVolver = this.add.text(820, 60, 'VOLVER', {
                fontFamily: '"Press Start 2P"', fontSize: '10px', fill: '#ff4444',
                stroke: '#000000', strokeThickness: 4
            }).setOrigin(0.5).setInteractive({ useHandCursor: true });

            btnVolver.on('pointerover', () => btnVolver.setStyle({ fill: '#ffffff' }));
            btnVolver.on('pointerout', () => btnVolver.setStyle({ fill: '#ff4444' }));
            btnVolver.on('pointerdown', () => {
                this.scene.stop('Game');
                this.scene.stop('HUDScene');
                this.scene.stop();
                this.scene.start('MainMenu');
            });

        } else {
            // Fondo medieval pixel art de biblioteca (para créditos tradicionales)
            this.add.image(480, 320, 'medieval_credits_bg').setDisplaySize(960, 640);
            
            // Capa oscura
            this.add.rectangle(480, 320, 960, 640, 0x000000, 0.65);

            // Borde exterior
            const border = this.add.graphics();
            border.lineStyle(4, 0x9a7238, 0.9);
            border.strokeRect(40, 40, 880, 560);

            this.add.text(480, 150, 'CRÉDITOS', {
                fontFamily: '"MedievalSharp"', fontSize: '54px', fontStyle: 'bold', fill: '#ffcc00',
                stroke: '#000000', strokeThickness: 5
            }).setOrigin(0.5);

            // --- DATOS DEL ALUMNO ---
            this.add.text(480, 270, 'Desarrollado por: Víctor', {
                fontFamily: '"Press Start 2P"', fontSize: '12px', fill: '#ffffff',
                stroke: '#000000', strokeThickness: 2
            }).setOrigin(0.5);

            this.add.text(480, 320, 'Materia: Desarrollo de Videojuegos en JavaScript', {
                fontFamily: '"Press Start 2P"', fontSize: '10px', fill: '#aaaaaa',
                stroke: '#000000', strokeThickness: 2
            }).setOrigin(0.5);

            this.add.text(480, 370, 'Tecnicatura en Desarrollo de Software - ULP (2026)', {
                fontFamily: '"Press Start 2P"', fontSize: '9px', fill: '#888888',
                stroke: '#000000', strokeThickness: 2
            }).setOrigin(0.5);

            // Botón para volver al menú
            const btnVolver = this.add.text(480, 500, 'VOLVER AL MENÚ', {
                fontFamily: '"Press Start 2P"', fontSize: '11px', fill: '#ff4444',
                backgroundColor: '#1c100b', padding: { x: 20, y: 12 }
            }).setOrigin(0.5).setInteractive({ useHandCursor: true });

            // Borde del botón
            const buttonBorder = this.add.graphics();
            buttonBorder.lineStyle(2, 0x9a7238, 0.85);
            buttonBorder.strokeRect(480 - btnVolver.width/2 - 2, 500 - btnVolver.height/2 - 2, btnVolver.width + 4, btnVolver.height + 4);

            btnVolver.on('pointerover', () => {
                btnVolver.setStyle({ fill: '#ffffff' });
                audioManager.playSFX('click_hover');
            });
            btnVolver.on('pointerout', () => btnVolver.setStyle({ fill: '#ff4444' }));
            btnVolver.on('pointerdown', () => this.scene.start('MainMenu'));

            btnVolver.once('destroy', () => buttonBorder.destroy());
        }
    }
}