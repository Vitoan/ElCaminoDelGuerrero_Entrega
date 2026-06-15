import { Scene } from 'phaser';
import storageManager from '../utils/StorageManager.js';
import audioManager from '../utils/AudioManager.js';

export default class LevelCompleted extends Scene {
    constructor() {
        super('LevelCompleted');
    }

    init(data) {
        this.slotElegido = data.slotId;
        this.siguienteNivel = data.nextLevel;
        this.scoreActual = data.score;
        this.vidasActuales = data.vidas;
        this.isCreditsMode = data.isCreditsMode || false;
        this.isNGPlus = data.isNGPlus || false;
    }

    create() {
        // Reproducir música de créditos durante la pantalla de paso de nivel
        audioManager.playBGM('musica_creditos', 0.4);

        // Fondo medieval
        this.add.image(480, 320, 'medieval_menu_bg').setDisplaySize(960, 640);
        this.add.rectangle(480, 320, 960, 640, 0x000000, 0.75);

        // Borde exterior
        const border = this.add.graphics();
        border.lineStyle(4, 0x9a7238, 0.9);
        border.strokeRect(40, 40, 880, 560);

        // Si completó el nivel 3 (siguiente nivel es 4)
        const juegoFinalizado = this.siguienteNivel > 3;

        const tituloTexto = juegoFinalizado
            ? (this.isCreditsMode ? '¡EXPLORACIÓN FINALIZADA!' : '¡VICTORIA TOTAL!')
            : `MAPA ${this.siguienteNivel - 1} COMPLETADO`;

        this.add.text(480, 150, tituloTexto, {
            fontFamily: '"MedievalSharp"', fontSize: '52px', fontStyle: 'bold', fill: '#ffcc00',
            stroke: '#000000', strokeThickness: 5
        }).setOrigin(0.5);

        this.add.text(480, 230, `PUNTAJE ACUMULADO: ${String(this.scoreActual).padStart(5, '0')} PTS`, {
            fontFamily: '"Press Start 2P"', fontSize: '11px', fill: '#ffffff',
            stroke: '#000000', strokeThickness: 3
        }).setOrigin(0.5);

        // Lógica de botones al finalizar la aventura completa
        if (juegoFinalizado) {
            // Guardar puntaje final en SQLite/LocalStorage de forma automática al ganar
            if (!this.isCreditsMode) {
                storageManager.guardarEnServidor(this.slotElegido, 3, this.vidasActuales, this.scoreActual);
            }

            if (this.isCreditsMode) {
                const btnVolverMenu = this.crearBoton(480, 380, 'VOLVER AL MENÚ PRINCIPAL', '#ff4444');
                btnVolverMenu.on('pointerdown', () => {
                    audioManager.stopBGM();
                    this.scene.start('MainMenu');
                });
            } else {
                const btnNGPlus = this.crearBoton(480, 330, 'REJUGAR MODO NG+ (ENEMIGOS CON 2 VIDAS Y MÁS CANTIDAD)', '#00ffcc');
                const btnCreds = this.crearBoton(480, 400, 'VER CRÉDITOS EXPLORANDO LOS MAPAS', '#ffcc00');
                const btnVolver = this.crearBoton(480, 470, 'VOLVER AL MENÚ PRINCIPAL', '#ff4444');

                btnNGPlus.on('pointerdown', () => {
                    this.scene.start('Game', {
                        slotId: this.slotElegido,
                        isNewGame: true,
                        playerData: {
                            level: 1,
                            vidas: 3,
                            score: 0,
                            isNGPlus: true // Activa New Game Plus
                        }
                    });
                });

                btnCreds.on('pointerdown', () => {
                    this.scene.start('Game', {
                        slotId: 99,
                        isNewGame: true,
                        playerData: {
                            level: 1,
                            vidas: 99,
                            score: 0,
                            isCreditsMode: true
                        }
                    });
                });

                btnVolver.on('pointerdown', () => {
                    audioManager.stopBGM();
                    this.scene.start('MainMenu');
                });
            }
        } else {
            // Flujo normal entre niveles (Nivel 1 -> 2, Nivel 2 -> 3)
            const textoBoton = this.isCreditsMode ? 'CONTINUAR EXPLORACIÓN' : 'CONTINUAR AL SIGUIENTE MAPA';
            const btnSiguiente = this.crearBoton(480, 380, textoBoton, '#ffcc00');

            btnSiguiente.on('pointerdown', () => {
                this.scene.start('Game', {
                    slotId: this.slotElegido,
                    isNewGame: false,
                    playerData: {
                        level: this.siguienteNivel,
                        vidas: this.vidasActuales,
                        score: this.scoreActual,
                        isCreditsMode: this.isCreditsMode,
                        isNGPlus: this.isNGPlus
                    }
                });
            });
        }
    }

    crearBoton(x, y, texto, colorBase = '#ffcc00') {
        const btn = this.add.text(x, y, texto, {
            fontFamily: '"Press Start 2P"', fontSize: '9px', fill: colorBase,
            backgroundColor: '#1c100b', padding: { x: 20, y: 12 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        const buttonBorder = this.add.graphics();
        buttonBorder.lineStyle(2, 0x9a7238, 0.85);
        buttonBorder.strokeRect(x - btn.width/2 - 2, y - btn.height/2 - 2, btn.width + 4, btn.height + 4);

        btn.on('pointerover', () => btn.setStyle({ fill: '#ffffff' }));
        btn.on('pointerout', () => btn.setStyle({ fill: colorBase }));
        btn.once('destroy', () => buttonBorder.destroy());

        return btn;
    }
}