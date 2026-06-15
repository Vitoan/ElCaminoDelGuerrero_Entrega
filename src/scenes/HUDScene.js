import { Scene } from 'phaser';

export default class HUDScene extends Scene {
    constructor() {
        super('HUDScene');
    }

    create() {
        const vidasIniciales = this.registry.get('vidas') || 3;
        const scoreInicial = this.registry.get('score') || 0;
        const tiempoInicial = this.registry.get('tiempo') || 0;

        // --- CONTENEDOR ESTÉTICO SUPERIOR DE INTERFAZ (Estilo Medieval) ---
        const panelUI = this.add.graphics();
        panelUI.fillStyle(0x180c08, 0.65); // Fondo marrón oscuro semi-transparente
        panelUI.lineStyle(2, 0x9a7238, 0.9); // Borde de madera/bronce pixelado
        panelUI.strokeRect(10, 10, 310, 95);
        panelUI.fillRect(10, 10, 310, 95);

        // Textos del HUD con fuente Press Start 2P
        this.vidasText = this.add.text(22, 22, `VITALIDAD: ${'❤️'.repeat(vidasIniciales)}`, { 
            fontFamily: '"Press Start 2P"', fontSize: '11px', fill: '#ffffff' 
        });

        this.scoreText = this.add.text(22, 50, `🪙 ORO: ${String(scoreInicial).padStart(5, '0')}`, { 
            fontFamily: '"Press Start 2P"', fontSize: '10px', fill: '#ffcc00' 
        });

        this.tiempoText = this.add.text(22, 76, `⌛ TIEMPO: ${tiempoInicial}s`, { 
            fontFamily: '"Press Start 2P"', fontSize: '10px', fill: '#00ffcc' 
        });

        // Marcador de Nivel separado en la esquina derecha
        this.nivelText = this.add.text(940, 20, `MAPA ${this.registry.get('nivelActual') || 1}`, { 
            fontFamily: '"Press Start 2P"', fontSize: '13px', fill: '#ffcc00' 
        }).setOrigin(1, 0);

        // --- REGISTRO DE ESCUCHADORES (Sincronización del Game Loop) ---
        this.registry.events.on('changedata-vidas', this.actualizarVidas, this);
        this.registry.events.on('changedata-score', this.actualizarScore, this);
        this.registry.events.on('changedata-tiempo', this.actualizarTiempo, this);

        // --- GESTIÓN DE OYENTES ZOMBIS ---
        this.events.once('shutdown', () => {
            this.registry.events.off('changedata-vidas', this.actualizarVidas, this);
            this.registry.events.off('changedata-score', this.actualizarScore, this);
            this.registry.events.off('changedata-tiempo', this.actualizarTiempo, this);
        });
    }

    actualizarVidas(parent, nuevaCantidad) {
        if (this.vidasText && this.vidasText.scene) {
            this.vidasText.setText(`VITALIDAD: ${'❤️'.repeat(Math.max(0, nuevaCantidad))}`);
        }
    }

    actualizarScore(parent, nuevoScore) {
        if (this.scoreText && this.scoreText.scene) {
            this.scoreText.setText(`🪙 ORO: ${String(nuevoScore).padStart(5, '0')}`);
        }
    }

    actualizarTiempo(parent, nuevoTiempo) {
        if (this.tiempoText && this.tiempoText.scene) {
            this.tiempoText.setText(`⌛ TIEMPO: ${nuevoTiempo}s`);
        }
    }
}