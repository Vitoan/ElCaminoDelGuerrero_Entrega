import { Scene } from 'phaser';
import audioManager from '../utils/AudioManager.js';
import storageManager from '../utils/StorageManager.js';

export default class PauseScene extends Scene {
    constructor() {
        super('PauseScene');
    }

    async create() {
        // Fondo semi-transparente negro
        this.add.rectangle(480, 320, 960, 640, 0x07040c, 0.85);

        // Borde dorado medieval exterior
        const border = this.add.graphics();
        border.lineStyle(4, 0x9a7238, 0.9);
        border.strokeRect(40, 40, 880, 560);
        
        // Panel izquierdo para Progreso y Highscores
        const leftPanel = this.add.graphics();
        leftPanel.fillStyle(0x180c08, 0.55);
        leftPanel.lineStyle(2, 0x5a3e1a, 0.7);
        leftPanel.strokeRect(60, 60, 400, 520);
        leftPanel.fillRect(60, 60, 400, 520);

        // Panel derecho para Botones e Interacciones
        const rightPanel = this.add.graphics();
        rightPanel.fillStyle(0x180c08, 0.55);
        rightPanel.lineStyle(2, 0x5a3e1a, 0.7);
        rightPanel.strokeRect(500, 60, 400, 520);
        rightPanel.fillRect(500, 60, 400, 520);

        // --- PANEL IZQUIERDO: RESUMEN DE PROGRESO ---
        const escenaGame = this.scene.get('Game');
        const username = storageManager.currentUsername;
        const level = escenaGame.nivelActual;
        const vidas = this.registry.get('vidas') || 0;
        const score = this.registry.get('score') || 0;
        const tiempo = this.registry.get('tiempo') || 0;

        this.add.text(260, 95, '📊 PROGRESO', {
            fontFamily: '"Press Start 2P"', fontSize: '15px', fill: '#ffcc00'
        }).setOrigin(0.5);

        this.add.text(85, 140, `GUERRERO: ${username}`, {
            fontFamily: '"Press Start 2P"', fontSize: '10px', fill: '#ffffff'
        });
        this.add.text(85, 180, `MAPA:     ${level}`, {
            fontFamily: '"Press Start 2P"', fontSize: '10px', fill: '#ffffff'
        });
        this.add.text(85, 220, `VIRTUD:   ${'❤️'.repeat(vidas)}`, {
            fontFamily: '"Press Start 2P"', fontSize: '10px', fill: '#ffffff'
        });
        this.add.text(85, 260, `ORO:      🪙 ${score}`, {
            fontFamily: '"Press Start 2P"', fontSize: '10px', fill: '#ffcc00'
        });
        this.add.text(85, 300, `TIEMPO:   ⌛ ${tiempo}s`, {
            fontFamily: '"Press Start 2P"', fontSize: '10px', fill: '#00ffcc'
        });

        // --- PANEL IZQUIERDO: HIGH SCORES ---
        this.add.text(260, 365, '🏆 MEJORES PUNTAJES', {
            fontFamily: '"Press Start 2P"', fontSize: '13px', fill: '#ffcc00'
        }).setOrigin(0.5);

        this.scoresContainer = this.add.container(0, 0);
        this.cargarTablaPosiciones();

        // --- PANEL DERECHO: ACCIONES ---
        this.tituloAcciones = this.add.text(700, 95, 'MENÚ DE PAUSA', {
            fontFamily: '"Press Start 2P"', fontSize: '15px', fill: '#ffcc00'
        }).setOrigin(0.5);

        this.containerBotonesBase = this.add.container(0, 0);
        this.containerCargarPartida = this.add.container(0, 0).setVisible(false);

        this.crearBotonesBase(escenaGame);
        this.crearBotonesCarga(escenaGame);
    }

    async cargarTablaPosiciones() {
        let yPos = 405;
        const loadingTxt = this.add.text(260, yPos, 'Cargando...', {
            fontFamily: '"Press Start 2P"', fontSize: '9px', fill: '#aaaaaa'
        }).setOrigin(0.5);
        this.scoresContainer.add(loadingTxt);

        const highscores = await storageManager.getHighscores();
        loadingTxt.destroy();

        if (highscores.length === 0) {
            const emptyTxt = this.add.text(260, yPos, 'Sin registros', {
                fontFamily: '"Press Start 2P"', fontSize: '9px', fill: '#888888'
            }).setOrigin(0.5);
            this.scoresContainer.add(emptyTxt);
        } else {
            highscores.forEach((hs, idx) => {
                const namePart = hs.username.substring(0, 10).padEnd(10, ' ');
                const scorePart = String(hs.score).padStart(5, '0');
                const text = `${idx + 1}. ${namePart} ${scorePart} (M${hs.level})`;
                
                const hsTxt = this.add.text(85, yPos, text, {
                    fontFamily: '"Press Start 2P"', fontSize: '9px', fill: idx === 0 ? '#ffcc00' : '#ffffff'
                });
                this.scoresContainer.add(hsTxt);
                yPos += 32;
            });
        }
    }

    crearBotonesBase(escenaGame) {
        const btnReanudar = this.crearBoton(700, 140, 'REANUDAR JUEGO');
        const btnGuardar = this.crearBoton(700, 215, 'GUARDAR PROGRESO');
        const btnCargar = this.crearBoton(700, 290, 'CARGAR AVANCE');
        const btnSalir = this.crearBoton(700, 365, 'ABANDONAR AVENTURA', '#ff4444');

        this.containerBotonesBase.add([btnReanudar, btnGuardar, btnCargar, btnSalir]);

        btnReanudar.on('pointerdown', () => {
            this.scene.resume('Game');
            this.scene.setVisible(true, 'HUDScene');
            this.scene.stop();
        });

        btnGuardar.on('pointerdown', async () => {
            btnGuardar.disableInteractive();
            btnGuardar.setText('GUARDANDO...');
            
            const level = escenaGame.nivelActual;
            const vidas = this.registry.get('vidas');
            const score = this.registry.get('score') || 0;

            await storageManager.guardarEnServidor(escenaGame.slotElegido, level, vidas, score);
            
            btnGuardar.setText('¡AVANCE GUARDADO!');
            audioManager.playSFX('click_hover');

            // Recargar tabla de posiciones en caso de nuevo récord
            this.scoresContainer.removeAll(true);
            this.cargarTablaPosiciones();

            this.time.delayedCall(1500, () => {
                btnGuardar.setText('GUARDAR PROGRESO');
                btnGuardar.setInteractive();
            });
        });

        btnCargar.on('pointerdown', () => {
            this.containerBotonesBase.setVisible(false);
            this.tituloAcciones.setText('SELECCIONAR SLOT');
            this.containerCargarPartida.setVisible(true);
        });

        btnSalir.on('pointerdown', () => {
            this.scene.stop('Game');
            this.scene.stop('HUDScene');
            this.scene.start('MainMenu');
        });
    }

    async crearBotonesCarga(escenaGame) {
        const slots = await storageManager.getSlots();
        let yPos = 135;

        slots.forEach((slot) => {
            const isUsed = slot.level !== null;
            const textSlot = isUsed
                ? `SLOT ${slot.id} [ MAPA ${slot.level} ] - ${slot.score}`
                : `SLOT ${slot.id} [ VACÍO ]`;

            const btnSlot = this.crearBoton(700, yPos, textSlot, isUsed ? '#33ffff' : '#888888');
            this.containerCargarPartida.add(btnSlot);

            if (isUsed) {
                btnSlot.on('pointerdown', () => {
                    this.scene.stop('Game');
                    this.scene.stop('HUDScene');
                    this.scene.start('Game', {
                        slotId: slot.id,
                        isNewGame: false,
                        playerData: slot
                    });
                    this.scene.stop();
                });
            }

            yPos += 55;
        });

        const btnVolver = this.crearBoton(700, 420, 'VOLVER ATRÁS', '#ff4444');
        this.containerCargarPartida.add(btnVolver);

        btnVolver.on('pointerdown', () => {
            this.containerCargarPartida.setVisible(false);
            this.tituloAcciones.setText('MENÚ DE PAUSA');
            this.containerBotonesBase.setVisible(true);
        });
    }

    crearBoton(x, y, texto, colorBase = '#ffcc00') {
        const fixedW = 370;
        const btn = this.add.text(x, y, texto, {
            fontFamily: '"Press Start 2P"', fontSize: '14px', fill: colorBase, 
            fixedWidth: fixedW, align: 'center'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        btn.on('pointerover', () => {
            btn.setStyle({ fill: '#ffffff' });
            audioManager.playSFX('click_hover');
        });
        btn.on('pointerout', () => btn.setStyle({ fill: colorBase }));
        
        return btn;
    }
}
