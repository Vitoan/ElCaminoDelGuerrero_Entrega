class StorageManager {
    constructor() {
        this.baseUrl = "http://localhost:3000/api";
        this.currentUsername = localStorage.getItem('current_player') || "Victor_Player";
    }

    async loginUser(username) {
        this.currentUsername = username;
        localStorage.setItem('current_player', username);

        try {
            await fetch(`${this.baseUrl}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username })
            });
            console.log("Logueado en servidor SQLite");
        } catch (error) {
            console.warn("Servidor offline. Usando login local para:", username);
        }
    }

    // GUARDAR PARTIDA (SQLite con respaldo LocalStorage)
    async guardarEnServidor(slotId, level, vidas, score) {
        const datos = { slot: slotId, username: this.currentUsername, level, vidas, score };

        try {
            const respuesta = await fetch(`${this.baseUrl}/save`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });
            const resData = await respuesta.json();
            if (resData.status === "success") {
                console.log("Guardado exitoso en SQLite");
                return true;
            }
        } catch (error) {
            console.warn("Servidor offline. Respaldando en LocalStorage...");
        }

        // --- RESPALDO (FALLBACK) ---
        let partidasLocal = JSON.parse(localStorage.getItem(`karateca_users_${this.currentUsername}`)) || {};
        partidasLocal[slotId] = { level, vidas, score };
        localStorage.setItem(`karateca_users_${this.currentUsername}`, JSON.stringify(partidasLocal));
        return true; 
    }

    // CARGAR PARTIDA (SQLite con respaldo LocalStorage)
    async cargarDesdeServidor(slotId) {
        try {
            const respuesta = await fetch(`${this.baseUrl}/load/${this.currentUsername}/${slotId}`);
            const data = await respuesta.json();
            if (data && data.slot !== undefined) return data;
        } catch (error) {
            console.warn("Servidor offline. Cargando desde LocalStorage...");
        }

        // --- RESPALDO (FALLBACK) ---
        let partidasLocal = JSON.parse(localStorage.getItem(`karateca_users_${this.currentUsername}`)) || {};
        return partidasLocal[slotId] || null;
    }

    // Genera el listado asíncrono de las 5 ranuras requeridas por la consigna
    async getSlots() {
        let slots = [];
        for (let i = 1; i <= 5; i++) {
            let slotData = await this.cargarDesdeServidor(i);
            if (slotData) {
                slots.push({ id: i, ...slotData });
            } else {
                slots.push({ id: i, level: null, vidas: null, score: null });
            }
        }
        return slots;
    }

    // Obtiene los 5 mejores puntajes (High Scores) de la DB o LocalStorage
    async getHighscores() {
        try {
            const respuesta = await fetch(`${this.baseUrl}/highscores`);
            const data = await respuesta.json();
            if (Array.isArray(data)) return data;
        } catch (error) {
            console.warn("Servidor offline. Obteniendo highscores locales...");
        }

        // Fallback local: buscamos en todas las claves de jugadores en LocalStorage
        let localScores = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('karateca_users_')) {
                const username = key.replace('karateca_users_', '');
                const slots = JSON.parse(localStorage.getItem(key)) || {};
                for (const slotId in slots) {
                    const slot = slots[slotId];
                    if (slot && slot.score !== null && slot.score !== undefined) {
                        localScores.push({
                            username: username,
                            score: slot.score,
                            level: slot.level
                        });
                    }
                }
            }
        }
        localScores.sort((a, b) => b.score - a.score);
        return localScores.slice(0, 5);
    }
}

// Cambiamos a export default para que coincida perfectamente con tus imports de escenas
const storageManager = new StorageManager();
export default storageManager;