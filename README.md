# El camino del Guerrero - Instrucciones de Ejecución

¡Bienvenido a **El camino del Guerrero**! Este es un videojuego retro de acción y plataformas desarrollado en JavaScript utilizando el motor **Phaser 3** en el frontend, y un servidor **Express** con **SQLite 3** en el backend para la persistencia híbrida de datos.

---

## 📋 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado en tu sistema:
1. **Node.js** (versión 16 o superior recomendada).
2. **NPM** (incluido con la instalación de Node.js).

---

## ⚙️ Instalación

1. Descomprime la carpeta del proyecto en tu computadora.
2. Abre una terminal (o consola de comandos) en la raíz del proyecto.
3. Instala las dependencias necesarias ejecutando:
   ```bash
   npm install
   ```

---

## 🚀 Cómo Correr el Juego

El proyecto consta de dos partes: el servidor backend (puerto 3000) y el servidor de desarrollo del cliente Phaser (puerto 5173). Debes correr ambos para poder disfrutar de la experiencia completa de guardado e historiales de puntuación.

### Paso 1: Iniciar el Servidor Backend (Base de Datos SQLite)
En una terminal en la raíz del proyecto, ejecuta:
```bash
node server.js
```
*Esto levantará el servidor backend en `http://localhost:3000` y creará automáticamente el archivo de base de datos `shorynfighter.db` si no existe.*

### Paso 2: Iniciar el Cliente de Phaser (Vite Dev Server)
Abre una **segunda terminal** en la raíz del proyecto y ejecuta:
```bash
npm run dev
```
*(O bien `npm run dev-nolog` si deseas una salida de terminal más limpia).*

*Esto iniciará el servidor de Vite y te proporcionará una dirección local, usualmente `http://localhost:5173`, abriendo automáticamente el juego en tu navegador web predeterminado.*

---

## 🎮 Controles del Juego

* **← / → (Flechas de dirección)**: Caminar a la izquierda o derecha.
* **↑ (Flecha arriba)**: Saltar.
* **Z**: Ataque Normal (golpe de puño con sonido).
* **X**: Ataque Aéreo Especial (salto con impulso diagonal rápido hacia adelante).
* **ESC**: Abrir/Cerrar el Menú de Pausa (donde podrás ver estadísticas, guardar tu avance, cargar otras partidas y ver los mejores puntajes del servidor).

---

## 💾 Características Principales

* **Pantalla de Inicio de Sesión**: Ingresa tu nombre de guerrero para cargar tus ranuras de guardado individuales.
* **5 Slots Independientes**: Cada jugador dispone de 5 ranuras autónomas para guardar su avance (nivel, vidas y puntaje).
* **Persistencia Tolerante a Fallas**: Si el servidor se apaga, el juego respaldará tus datos en el `LocalStorage` de tu navegador de forma transparente y sin interrumpir la partida.
* **Menú de Pausa Completo**: Muestra tus estadísticas actuales, te permite guardar tu progreso en la ranura activa o cargar otro avance, y lista los 5 mejores puntajes históricos del juego.
* **Modo Créditos (Exploración)**: Al hacer clic en Créditos en el menú principal, podrás explorar los tres mapas de la aventura a tu propio ritmo, sin enemigos en pantalla, con una canción única y visualizando los créditos en el centro.
* **Modo New Game Plus (NG+)**: Al finalizar exitosamente la campaña en el Mapa 3, desbloquearás la opción de jugar la campaña completa nuevamente. En el modo NG+, los enemigos comunes tienen más vidas (2 vidas) y aparecen en mayor cantidad, y el jefe final se vuelve más ágil con 3 vidas.
