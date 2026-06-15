import { Scene } from 'phaser';
import storageManager from '../utils/StorageManager.js';
import { audioManager } from '../utils/AudioManager.js'; // <--- CORREGIDO CON LLAVES

export default class MainMenu extends Scene {
    constructor() {
        super('MainMenu');
    }

    async create() {
        const currentUser = localStorage.getItem('current_player') || "Guerrero";
        
        // Fondo medieval pixel art del menú
        this.add.image(480, 320, 'medieval_menu_bg').setDisplaySize(960, 640);

        // Overlay oscuro para mejorar contraste de textos
        this.add.rectangle(480, 320, 960, 640, 0x000000, 0.4);

        // Título Principal
        this.add.text(480, 70, `¡Aventura Activa: ${currentUser}!`, {
            fontFamily: '"MedievalSharp"', fontSize: '38px', fontStyle: 'bold', fill: '#ffcc00',
            stroke: '#000000', strokeThickness: 5
        }).setOrigin(0.5);

        this.add.text(480, 120, 'SELECCIONÁ UNA RANURA DE AVENTURA', {
            fontFamily: '"Press Start 2P"', fontSize: '11px', fill: '#ffffff',
            stroke: '#000000', strokeThickness: 3
        }).setOrigin(0.5);

        // Recuperamos los slots de forma asíncrona (SQLite/Fallback)
        const slots = await storageManager.getSlots();

        let startY = 190;
        
        slots.forEach((slot, index) => {
            const isUsed = slot.level !== null;
            const textoSlot = isUsed 
                ? `RANURA ${slot.id} [ MAPA ${slot.level} ] - SCORE: ${String(slot.score).padStart(5, '0')}`
                : `RANURA ${slot.id} [ VACÍA - NUEVA AVENTURA ]`;

            // --- REDISEÑO UX/UI: Caja contenedora interactiva ---
            const cajaBoton = this.add.graphics();
            // Borde y fondo de madera medieval/bronce
            cajaBoton.fillStyle(isUsed ? 0x27150c : 0x180b06, 0.95);
            cajaBoton.lineStyle(2, 0x9a7238, 0.85);
            cajaBoton.strokeRoundedRect(230, startY - 25, 500, 50, 4);
            cajaBoton.fillRoundedRect(230, startY - 25, 500, 50, 4);
            
            const txtBtn = this.add.text(480, startY, textoSlot, {
                fontFamily: '"Press Start 2P"', fontSize: '10px', 
                fill: isUsed ? '#ffcc00' : '#888888',
                align: 'center'
            }).setOrigin(0.5).setInteractive({ useHandCursor: true });

            // Eventos acústicos y visuales interactivos
            txtBtn.on('pointerover', () => {
                txtBtn.setStyle({ fill: '#ffffff' });
                audioManager.playSFX('click_hover'); // SFX Singleton
            });

            txtBtn.on('pointerout', () => {
                txtBtn.setStyle({ fill: isUsed ? '#ffcc00' : '#888888' });
            });

            txtBtn.on('pointerdown', () => {
                this.scene.start('Game', { 
                    slotId: slot.id, 
                    isNewGame: !isUsed,
                    playerData: slot 
                });
            });

            startY += 70; // Desplazamiento proporcional (Ley de Proximidad)
        });

        // Botón de Créditos apartado
        const creditsBtn = this.add.text(480, 575, '📜 CRÉDITOS Y CONTROLES', {
            fontFamily: '"Press Start 2P"', fontSize: '11px', fill: '#00ffcc'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        creditsBtn.on('pointerover', () => audioManager.playSFX('click_hover'));
        creditsBtn.on('pointerdown', () => {
            this.scene.start('Game', { 
                slotId: 99, 
                isNewGame: true,
                playerData: { level: 1, vidas: 99, score: 0, isCreditsMode: true } 
            });
        });
    }
}