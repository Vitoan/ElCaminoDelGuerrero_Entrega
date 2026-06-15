import { Scene } from 'phaser';
import storageManager from '../utils/StorageManager.js';
import { audioManager } from '../utils/AudioManager.js'; // Importamos el singleton de audio

export default class LoginScene extends Scene {
    constructor() {
        super('LoginScene');
    }

    create() {
        // Inicializamos el manager de audio pasándole el contexto de esta escena
        audioManager.init(this);

        // Fondo medieval pixel art generado
        this.add.image(480, 320, 'medieval_login_bg').setDisplaySize(960, 640);

        // Crear e inyectar el DOM Overlay medieval
        const parentElement = document.getElementById('app') || document.body;
        const overlay = document.createElement('div');
        overlay.className = 'medieval-overlay';
        overlay.innerHTML = `
            <div class="medieval-box">
                <div class="medieval-title">El camino del Guerrero</div>
                <div class="medieval-subtitle">TRASCIENDE TUS LÍMITES EN ESTA AVENTURA</div>
                <div class="medieval-form-group">
                    <label class="medieval-label">INTRODUCE TU NOMBRE DE HÉROE:</label>
                    <input type="text" id="username-input" class="medieval-input" placeholder="Nombre de Héroe" maxlength="15" autofocus />
                    <div id="login-error-msg" class="medieval-error">¡El nombre del guerrero no puede estar vacío!</div>
                </div>
                <button id="login-submit-btn" class="medieval-button">INICIAR AVENTURA</button>
            </div>
        `;
        parentElement.appendChild(overlay);

        const input = overlay.querySelector('#username-input');
        const submitBtn = overlay.querySelector('#login-submit-btn');
        const errorMsg = overlay.querySelector('#login-error-msg');

        // Efectos de sonido para interacciones HTML
        submitBtn.addEventListener('mouseenter', () => {
            audioManager.playSFX('click_hover');
        });

        input.addEventListener('mouseenter', () => {
            audioManager.playSFX('click_hover');
        });

        const procesarIngreso = async () => {
            const usernameVal = input.value.trim();
            if (!usernameVal) {
                errorMsg.classList.add('show');
                audioManager.playSFX('jugador_hurt'); // Sonido de advertencia/dolor
                return;
            }
            errorMsg.classList.remove('show');

            // Reanudamos contexto de audio por exigencia del navegador
            if (this.sound.context.state === 'suspended') {
                this.sound.context.resume();
            }

            audioManager.playSFX('click_hover');
            
            // Login en SQLite y guardado de sesión
            await storageManager.loginUser(usernameVal);

            // Eliminar el overlay e iniciar el menú principal
            overlay.remove();
            this.scene.start('MainMenu');
        };

        submitBtn.addEventListener('click', procesarIngreso);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                procesarIngreso();
            }
        });

        // Limpiar overlay si la escena se apaga
        this.events.once('shutdown', () => {
            overlay.remove();
        });
    }
}