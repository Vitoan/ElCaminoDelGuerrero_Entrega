import Phaser from 'phaser';

class AudioManager {
    constructor() {
        this.scene = null;
        this.bgm = null;
    }

    init(scene) {
        this.scene = scene;
    }

    playBGM(key, volume = 0.5) {
        if (!this.scene) return;
        
        // Control de resiliencia: si el archivo no existe en la caché, aborta sin crashear
        if (!this.scene.sys.cache.audio.exists(key)) {
            console.warn(`AudioManager: El archivo "${key}" no existe en la caché.`);
            return;
        }

        this.stopBGM();
        this.bgm = this.scene.sound.add(key, { loop: true, volume: volume });
        this.bgm.play();
    }

    playSFX(key, volume = 0.6) {
        if (!this.scene) return;
        if (!this.scene.sys.cache.audio.exists(key)) return;

        this.scene.sound.play(key, { volume: volume });
    }

    stopBGM() {
        if (this.bgm) {
            this.bgm.stop();
            this.bgm = null;
        }
    }
}

// Creamos la instancia única (Singleton)
const audioManager = new AudioManager();

// --- SOLUCIÓN DE COMPATIBILIDAD DOBLE ---
export { audioManager };          // Permite: import { audioManager } from ...
export default audioManager;      // Permite: import audioManager from ...