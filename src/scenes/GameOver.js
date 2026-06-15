import { Scene } from 'phaser';
import audioManager from '../utils/AudioManager.js';
import storageManager from '../utils/StorageManager.js';

export default class GameOver extends Scene {
    constructor() {
        super('GameOver');
    }

    init(data) {
        this.slotElegido = data.slotId || 1;
    }

    create() {
        // Fondo medieval pixel art de derrota
        this.add.image(480, 320, 'medieval_gameover_bg').setDisplaySize(960, 640);
        
        // Capa oscura semi-transparente
        this.add.rectangle(480, 320, 960, 640, 0x000000, 0.6);
        
        audioManager.playSFX('musica_defeat');

        // --- EFECTO CINEMÁTICO: SPOTLIGHT ---
        const personajeDerrotado = this.add.text(480, 240, '💀 [GUERRERO DERROTADO] 💀', {
            fontFamily: '"Press Start 2P"', fontSize: '13px', fill: '#ff4444',
            stroke: '#000000', strokeThickness: 4
        }).setOrigin(0.5);

        // Círculo del reflector (luz roja de derrota)
        const spotlight = this.add.circle(480, 240, 160, 0xff0000, 0.18);

        // Animación de escala y desvanecimiento (Fade Out) del reflector
        this.tweens.add({
            targets: spotlight,
            radius: 0,          
            alpha: 0,           
            duration: 2500,     
            ease: 'Cubic.easeOut',
            onComplete: () => {
                this.mostrarMenuOpciones();
            }
        });

        // Título principal oculto al inicio
        this.titulo = this.add.text(480, 100, 'GAME OVER', {
            fontFamily: '"MedievalSharp"', fontSize: '64px', fontStyle: 'bold', fill: '#ff0000',
            stroke: '#000000', strokeThickness: 6
        }).setOrigin(0.5).setAlpha(0);
    }

    mostrarMenuOpciones() {
        this.titulo.setAlpha(1);

        // --- BOTONES DE FLUJO ---
        const btnReiniciar = this.crearBoton(480, 280, 'EMPEZAR DESDE NIVEL 1');
        const btnCargar = this.crearBoton(480, 365, 'CARGAR ÚLTIMO GUARDADO');
        const btnSalir = this.crearBoton(480, 450, 'SALIR AL MENÚ PRINCIPAL', '#ff4444');

        // --- INTERACCIONES ---
        btnReiniciar.on('pointerdown', () => {
            this.scene.start('Game', { 
                slotId: this.slotElegido, 
                isNewGame: true, 
                playerData: { level: 1, vidas: 3, score: 0 } 
            });
        });

        btnCargar.on('pointerdown', async () => {
            btnCargar.disableInteractive();
            btnCargar.setText('CARGANDO...');
            let datosSlot = await storageManager.cargarDesdeServidor(this.slotElegido);

            if (datosSlot) {
                this.scene.start('Game', { 
                    slotId: this.slotElegido, 
                    isNewGame: false, 
                    playerData: datosSlot 
                });
            } else {
                btnCargar.setText('NO HAY DATOS EN ESTE SLOT');
                btnCargar.setInteractive();
                this.time.delayedCall(1500, () => btnCargar.setText('CARGAR ÚLTIMO GUARDADO'));
            }
        });

        btnSalir.on('pointerdown', () => {
            this.scene.start('MainMenu');
        });
    }

    crearBoton(x, y, texto, colorBase = '#ffcc00') {
        const btn = this.add.text(x, y, texto, {
            fontFamily: '"Press Start 2P"', fontSize: '10px', fill: colorBase,
            backgroundColor: '#1c100b', padding: { x: 20, y: 12 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        // Gráfico para el borde pixel-art sutil alrededor del botón
        const buttonBorder = this.add.graphics();
        buttonBorder.lineStyle(2, 0x9a7238, 0.85);
        buttonBorder.strokeRect(x - btn.width/2 - 2, y - btn.height/2 - 2, btn.width + 4, btn.height + 4);

        btn.on('pointerover', () => {
            btn.setStyle({ fill: '#ffffff' });
            audioManager.playSFX('click_hover');
        });
        btn.on('pointerout', () => btn.setStyle({ fill: colorBase }));
        
        btn.once('destroy', () => buttonBorder.destroy());
        return btn;
    }
}