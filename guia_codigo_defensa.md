# Guía de Código y Defensa Técnica (Versión Final) - El camino del Guerrero

Esta guía contiene la disección técnica de cada archivo de programación del proyecto con su correspondiente ruta física, acompañada de porciones de código relevantes y explicaciones de cómo funcionan. Además, incluye respuestas detalladas para las **preguntas trampa** más frecuentes de los profesores durante la evaluación.

---

## 1. Configuración del Motor: [main.js](file:///c:/Users/SGB3/Documents/GitHub/ShorynFighter/src/main.js)
**Ruta del archivo:** `src/main.js`

### 💻 Código Clave
```javascript
const config = {
    type: Phaser.AUTO, 
    width: 960,        
    height: 640,       
    parent: 'game-container',
    physics: {
        default: 'arcade', 
        arcade: {
            gravity: { y: 1200 }, 
            debug: false 
        }
    },
    scene: [ Boot, Preloader, LoginScene, MainMenu, Game, PauseScene, HUDScene, GameOver, CreditsScene, LevelCompleted ]
};
export default new Phaser.Game(config);
```

### 🧠 Explicación Técnica (Motor y Físicas)
* **Phaser.AUTO**: Phaser determina de forma automática si utiliza WebGL (aceleración gráfica 3D en el navegador) o un Canvas 2D plano para pintar los gráficos, optimizando el rendimiento.
* **Arcade Physics**: Elegido porque es un motor extremadamente optimizado para juegos de plataformas 2D. Utiliza cajas delimitadoras sin rotación (AABB) lo que reduce a operaciones aritméticas muy simples las comprobaciones de colisiones.

### ❓ Pregunta Trampa del Profesor (Gravedad y Físicas)
* **Pregunta**: *"Si en tu archivo de configuración (config) cambias la gravedad de `gravity: { y: 1200 }` a `gravity: { y: 1800 }`, ¿qué efecto inmediato veré al jugar?"*
* **Respuesta**: El personaje caerá de forma mucho más abrupta y veloz tras alcanzar el punto máximo del salto. Al verse afectado por una fuerza de gravedad mayor, el guerrero requerirá una mayor velocidad de impulso inicial (`velocityY` más negativa) para alcanzar las plataformas altas, acortándose sus saltos parabólicos en distancia y altura.

---

## 2. Inicialización del Motor: [Boot.js](file:///c:/Users/SGB3/Documents/GitHub/ShorynFighter/src/scenes/Boot.js)
**Ruta del archivo:** `src/scenes/Boot.js`

### 💻 Código Clave
```javascript
export default class Boot extends Phaser.Scene {
    constructor() {
        super('Boot');
    }
    preload() {
        this.load.image('logo', 'assets/logo.png'); // Asset ligero
    }
    create() {
        this.scene.start('Preloader');
    }
}
```

### 🧠 Explicación Técnica
Es la escena de entrada del ciclo de vida de Phaser. Carga rápidamente un logo o barra inicial para que el jugador no vea una pantalla negra mientras se cargan los megabytes de música y hojas de sprites de la siguiente escena.

---

## 3. Carga Masiva de Recursos: [Preloader.js](file:///c:/Users/SGB3/Documents/GitHub/ShorynFighter/src/scenes/Preloader.js)
**Ruta del archivo:** `src/scenes/Preloader.js`

### 💻 Código Clave
```javascript
export default class Preloader extends Phaser.Scene {
    preload() {
        this.load.setPath('/assets/');
        this.load.audio('musica_creditos', 'audio/musica_creditos.mp3');
        this.load.spritesheet('enemy_jefe', 'sprites/gran_jefe.png', { frameWidth: 140, frameHeight: 93 });        
        this.load.spritesheet('player', 'sprites/karateca_sheet.png', { frameWidth: 128, frameHeight: 128 });
    }
}
```

### 🧠 Explicación Técnica (Spritesheets)
* **frameWidth y frameHeight**: Indican las dimensiones exactas de cada fotograma individual en la hoja de sprites. Phaser divide la imagen completa usando estas medidas para generar las animaciones ordenadas por índices.

### ❓ Pregunta Trampa del Profesor (Carga de Assets en WebGL)
* **Pregunta**: *"Veo que cargaste una imagen llamada `medieval_login_bg.png`. ¿Qué pasa si en tu código pusiste `this.load.image('login_bg', 'images/bg/Medieval_login_bg.png')` con la 'M' en mayúscula pero el archivo real está todo en minúscula?"*
* **Respuesta**: Vite y los servidores de producción corren sobre sistemas Unix/Linux o entornos que son **Case-Sensitive** (sensibles a mayúsculas y minúsculas). Esto causará que el servidor responda con un **error 404 (File Not Found)**.
* **La trampa de WebGL**: Phaser no crasheará el juego. En su lugar, el motor de renderizado de WebGL pintará un rectángulo de color **verde neón o rosa fosforescente** en lugar del fondo para alertar visualmente al programador que hay una textura cargada en la caché pero con datos faltantes.

---

## 4. Pantalla de Entrada de Usuario: [LoginScene.js](file:///c:/Users/SGB3/Documents/GitHub/ShorynFighter/src/scenes/LoginScene.js)
**Ruta del archivo:** `src/scenes/LoginScene.js`

### 💻 Código Clave
```javascript
const htmlElement = this.add.dom(480, 320).createFromHTML(`
    <div class="medieval-panel">
        <input type="text" id="username" placeholder="Tu Nombre de Guerrero..." />
        <button id="loginBtn">INGRESAR AL CASTILLO</button>
    </div>
`);
```

### 🧠 Explicación Técnica (DOM Overlays)
Como el elemento `<canvas>` de Phaser no dibuja de forma nativa cajas de texto complejas, inyectamos elementos HTML reales del navegador (un input y un botón) directamente sobre el juego usando **DOM Overlays**, estilizándolos externamente en [style.css](file:///c:/Users/SGB3/Documents/GitHub/ShorynFighter/public/style.css).

---

## 5. Selector de Partidas: [MainMenu.js](file:///c:/Users/SGB3/Documents/GitHub/ShorynFighter/src/scenes/MainMenu.js)
**Ruta del archivo:** `src/scenes/MainMenu.js`

### 💻 Código Clave
```javascript
const slots = await storageManager.getSlots();
slots.forEach((slot) => {
    const isUsed = slot.level !== null;
    const txtBtn = this.add.text(480, startY, textoSlot, { ... })
        .setOrigin(0.5).setInteractive({ useHandCursor: true });

    txtBtn.on('pointerdown', () => {
        this.scene.start('Game', { slotId: slot.id, isNewGame: !isUsed, playerData: slot });
    });
});
```

### 🧠 Explicación Técnica (Eventos y Contexto)
Muestra los slots leyendo asíncronamente del servidor.
* **Funciones Flecha `()` =>**: Usamos funciones flecha en las callbacks de eventos (como `.on('pointerdown', () => { ... })`) para **conservar el contexto de la palabra clave `this`**. Una función tradicional redefine su propio `this`, pero la función flecha hereda léxicamente el `this` del ámbito superior (la escena de Phaser), permitiéndonos llamar a métodos de la escena como `this.scene.start()` sin perder la referencia.

---

## 6. Lógica del Juego y Combate: [Game.js](file:///c:/Users/SGB3/Documents/GitHub/ShorynFighter/src/scenes/Game.js)
**Ruta del archivo:** `src/scenes/Game.js`

### 💻 Código Clave

**A. Colisiones de Ataques (Overlap vs Collider):**
```javascript
this.physics.add.overlap(this.player, this.enemiesGroup, this.manejarImpacto, null, this);
```
### ❓ Pregunta Trampa del Profesor (Físicas de Combate)
* **Pregunta**: *"Quiero que al golpear al enemigo con la espada, este reciba daño. ¿Debería usar un collider (colisionador) para detectar el golpe de la espada?"*
* **Respuesta**: **No, se debe utilizar un overlap**. Si usáramos un `collider`, el motor de física Arcade interpretaría la colisión de la espada como un choque entre dos cuerpos sólidos rígidos. Esto provocaría que el guerrero rebotara físicamente contra el enemigo o que lo empujara bruscamente, arruinando la sensación fluida del combate. El `overlap` solo verifica si los límites de los cuerpos físicos se cruzan en el espacio para disparar el descuento de vida, pero sin afectar las trayectorias o velocidades de los personajes.

**B. Parallax Scrolling & Illusion:**
```javascript
this.bgCielo = this.add.tileSprite(0, 0, ancho, 346, `sky_${this.nivelActual}`).setScrollFactor(0);
// ... en el update()
this.bgMontanas.tilePositionX = camX * 0.15;
```
### ❓ Pregunta Trampa del Profesor (Parallax Scrolling)
* **Pregunta**: *"¿Cómo lograste el efecto de profundidad en los fondos si la cámara de Phaser se está moviendo constantemente a la derecha?"*
* **Respuesta**: Se utilizan **`TileSprite`** en lugar de imágenes estáticas y se les asigna **`setScrollFactor(0)`**. Este factor obliga al fondo a ignorar la cámara física y quedarse fijo en la pantalla, y en el update() se le modifica internamente el `tilePositionX` multiplicándolo por un coeficiente menor a 1 (ej: `0.15` para montañas). Esto desplaza la textura más lento que el escenario principal, creando la ilusión óptica de profundidad 3D en 2D.

**C. Gestión de Rendimiento (Object Pooling):**
### ❓ Pregunta Trampa del Profesor (Object Pooling)
* **Pregunta**: *"Si tuviéramos un arquero que dispara flechas constantemente, ¿es recomendable usar `create()` para instanciar una flecha y `destroy()` cuando sale de la pantalla?"*
* **Respuesta**: **No, es una mala práctica de rendimiento**. Crear y destruir objetos dinámicamente en JavaScript obliga al recolector de basura (Garbage Collector) a ejecutarse continuamente para liberar memoria RAM, lo que causa pequeños tirones ("stuttering") en el juego. La solución correcta es el **Object Pooling** (Agrupación de Objetos): creamos un pool (grupo) de flechas desactivadas al inicio. Al disparar, reciclamos una flecha inactiva posicionándola y activándola (`setActive(true).setVisible(true)`). Cuando sale de la pantalla, simplemente la desactivamos para dejarla disponible para el siguiente disparo, consumiendo cero costo de memoria en tiempo de ejecución.

**D. Control de Caídas al Vacío y Mutación de Arrays (Abyss Logic):**
```javascript
this.enemiesGroup.getChildren().slice().forEach((ene) => {
  if (ene.y > this.mapaAlto) {
      ene.destroy();
      return;
  }
});
```
### ❓ Pregunta Trampa del Profesor (Caídas al Vacío e Iteración)
* **Pregunta**: *"Si un enemigo cae al vacío en tu juego, ¿cómo evitas que se bloquee la progresión para luchar con el jefe o pasar de nivel? ¿Y por qué usaste `.slice()` al iterar sobre los enemigos para destruirlos?"*
* **Respuesta**:
  1. **Evitación de Bloqueos**: En Arcade Physics, si un objeto cae libremente y no tiene una colisión en el borde inferior del mundo, el motor de física continúa calculando sus coordenadas de gravedad de manera infinita. Esto mantiene al enemigo como "activo" en el grupo. Como el avance de nivel (y la aparición del jefe final en el Nivel 3) dependen de que no queden enemigos activos (`enemiesGroup.countActive(true) === 0`), el juego se bloquearía permanentemente. Al comprobar `ene.y > this.mapaAlto` en el `update()` y llamar a `ene.destroy()`, lo eliminamos definitivamente del grupo y de la memoria física de Phaser, permitiendo que el contador se reduzca y la progresión continúe normalmente.
  2. **Uso de `.slice()` (Mutación segura)**: Al llamar a `ene.destroy()`, Phaser elimina ese elemento del array interno de hijos de `enemiesGroup`. Si estuviéramos iterando directamente sobre ese array con un `.forEach()` común, estaríamos mutando la estructura de la colección sobre la cual estamos iterando en caliente. Esto causaría que el motor se salte elementos en la iteración actual debido al desplazamiento de índices, provocando bugs o excepciones. Al usar `.slice()`, creamos una copia superficial del array en ese instante. Iteramos sobre la copia pero modificamos el original de forma segura, garantizando la estabilidad del ciclo del juego.

---

## 7. Panel de Estadísticas: [HUDScene.js](file:///c:/Users/SGB3/Documents/GitHub/ShorynFighter/src/scenes/HUDScene.js)
**Ruta del archivo:** `src/scenes/HUDScene.js`

### 💻 Código Clave
```javascript
update() {
    const vidas = this.registry.get('vidas');
    const score = this.registry.get('score');
    this.vidasText.setText(`❤️ VIDAS: ${vidas} | 🪙 ORO: ${score}`);
}
```

### 🧠 Explicación Técnica (UX/UI)
La escena del HUD lee las variables del registro global (`this.registry`). Esto desacopla la lógica del juego de la lógica de interfaz: `Game.js` no tiene que enterarse de cómo o dónde se dibuja el texto del puntaje.

---

## 8. Menú de Pausa: [PauseScene.js](file:///c:/Users/SGB3/Documents/GitHub/ShorynFighter/src/scenes/PauseScene.js)
**Ruta del archivo:** `src/scenes/PauseScene.js`

### 💻 Código Clave
```javascript
btnReanudar.on('pointerdown', () => {
    this.scene.resume('Game');
    this.scene.setVisible(true, 'HUDScene');
    this.scene.stop();
});
```

### 🧠 Explicación Técnica (UX/UI)
* **Halting**: Al presionar pausa, invocamos `this.scene.pause('Game')`, lo que congela el tiempo del motor de físicas, animaciones e IA en el fondo. El HUD se oculta temporalmente para evitar distracciones en el menú. Al reanudar, se descongela la física y se reactiva la visibilidad del HUD.

---

## 9. Fin del Juego (Derrota): [GameOver.js](file:///c:/Users/SGB3/Documents/GitHub/ShorynFighter/src/scenes/GameOver.js)
**Ruta del archivo:** `src/scenes/GameOver.js`

### 💻 Código Clave
```javascript
btnReiniciar.on('pointerdown', () => {
    this.scene.start('Game', { slotId: this.slotElegido, isNewGame: true, playerData: { level: 1, vidas: 3, score: 0 } });
});
```

### 🧠 Explicación Técnica
Detiene la música del juego, reproduce el SFX de derrota y ofrece botones con estilos retro para cargar el último avance guardado de la ranura activa o reiniciar la campaña desde el Mapa 1.

---

## 10. Pantalla de Paso de Nivel: [LevelCompleted.js](file:///c:/Users/SGB3/Documents/GitHub/ShorynFighter/src/scenes/LevelCompleted.js)
**Ruta del archivo:** `src/scenes/LevelCompleted.js`

### 💻 Código Clave
```javascript
if (juegoFinalizado) {
    storageManager.guardarEnServidor(this.slotElegido, 3, this.vidasActuales, this.scoreActual);
}
```

### 🧠 Explicación Técnica (Progresión / New Game Plus)
Maneja el paso al siguiente nivel. Si es el final del juego, guarda automáticamente el récord definitivo en el servidor y ofrece la opción de activar el modo **New Game Plus (NG+)**, el cual incrementa la dificultad de la campaña aumentando el número de enemigos de forma aleatoria y otorgándoles 2 vidas a cada uno.

---

## 11. Escena de Créditos y Exploración: [CreditsScene.js](file:///c:/Users/SGB3/Documents/GitHub/ShorynFighter/src/scenes/CreditsScene.js)
**Ruta del archivo:** `src/scenes/CreditsScene.js`

### 💻 Código Clave
```javascript
if (this.isOverlay) {
    this.add.text(480, 150, 'EL CAMINO DEL GUERRERO', {
        fontFamily: '"MedievalSharp"', fontSize: '32px', fill: '#ffffff', fontStyle: 'bold',
        stroke: '#000000', strokeThickness: 6
    }).setOrigin(0.5);
}
```

### 🧠 Explicación Técnica
En modo créditos interactivos, los textos de controles y autores se dibujan como texto blanco con un contorno negro grueso (`strokeThickness: 6`). Esto asegura la legibilidad del texto en cualquier parte del mapa que el usuario decida explorar sin necesidad de usar recuadros opacos de fondo.

---

## 12. Gestor de Audio: [AudioManager.js](file:///c:/Users/SGB3/Documents/GitHub/ShorynFighter/src/utils/AudioManager.js)
**Ruta del archivo:** `src/utils/AudioManager.js`

### 💻 Código Clave
```javascript
class AudioManager {
    playBGM(key, volume = 0.5) {
        this.stopBGM();
        this.bgm = this.scene.sound.add(key, { loop: true, volume: volume });
        this.bgm.play();
    }
}
const audioManager = new AudioManager();
export default audioManager;
```

### 🧠 Explicación Técnica (Patrón Singleton)
* **Singleton**: Garantiza que **exista una única instancia de `AudioManager` en todo el ciclo de vida de la aplicación**. Si no se aplicara, al transicionar entre escenas de Phaser se crearían múltiples instancias duplicadas, provocando que varias canciones se reprodujeran simultáneamente de forma caótica. Al usar una instancia centralizada, la música vieja se apaga de forma limpia al iniciar un nuevo tema.

---

## 13. Capa de Datos Híbrida: [StorageManager.js](file:///c:/Users/SGB3/Documents/GitHub/ShorynFighter/src/utils/StorageManager.js)
**Ruta del archivo:** `src/utils/StorageManager.js`

### 💻 Código Clave
```javascript
// LocalStorage Fallback con prefijo dinámico por usuario
let partidasLocal = JSON.parse(localStorage.getItem(`karateca_users_${this.currentUsername}`)) || {};
partidasLocal[slotId] = { level, vidas, score };
localStorage.setItem(`karateca_users_${this.currentUsername}`, JSON.stringify(partidasLocal));
```

### 🧠 Explicación Técnica (Persistencia Local)
Convierte los objetos de juego en String plano de texto a través de `JSON.stringify` para poder almacenarlos en el navegador del cliente. Al cargarlos, los vuelve a parsear a objeto usando `JSON.parse`.

### ❓ Pregunta Trampa del Profesor (Limitación de LocalStorage)
* **Pregunta**: *"Si guardas la partida del juego utilizando LocalStorage, ¿qué pasa si el jugador abre el juego desde otra computadora o desde su celular?"*
* **Respuesta**: **La partida no estará disponible en el nuevo dispositivo**. `LocalStorage` almacena los datos localmente en el directorio de perfil del navegador de la máquina cliente específica. Si el jugador cambia de dispositivo o limpia la caché del navegador, sus datos se pierden. Por ello, implementamos una base de datos centralizada (SQLite) en nuestro servidor backend, lo que permite guardar el avance de forma independiente del cliente y acceder a él desde cualquier dispositivo conectado a la red.

---

## 14. Servidor y Base de Datos: [server.js](file:///c:/Users/SGB3/Documents/GitHub/ShorynFighter/server.js)
**Ruta del archivo:** `server.js`

### 💻 Código Clave
```javascript
const db = new sqlite3.Database('./shorynfighter.db');

app.post('/api/save', async (req, res) => {
    const { slot, username, level, vidas, score } = req.body;
    const query = `INSERT OR REPLACE INTO partidas (slot, username, level, vidas, score) VALUES (?, ?, ?, ?, ?)`;
    await runAsync(query, [slot, username, level, vidas, score]);
    res.json({ status: "success" });
});
```

### 🧠 Explicación Técnica (SQLite / Servidor)
* **Express & SQLite**: Levanta la API REST en el puerto 3000. Utiliza SQLite como base de datos embebida (los datos se escriben directamente en el archivo `shorynfighter.db`). La instrucción `INSERT OR REPLACE` sobrescribe la ranura de guardado si ya existe para ese usuario, o la crea si es una nueva partida.

---

## 💡 Preguntas Adicionales de Examen: Ejecución y Funcionamiento del Servidor Backend

### ❓ Pregunta: *"¿Por qué ejecutas `node server.js` en una consola separada? ¿Cómo funciona este comando y qué pasa si no lo corres?"*

#### 🧠 Respuesta / Knowhow
* **`node`**: Es el entorno de ejecución (runtime) que permite correr código JavaScript en el servidor (fuera del navegador web). Está construido sobre el motor V8 de Google Chrome.
* **`server.js`**: Es nuestro script de backend que inicializa la aplicación web utilizando el framework **Express** y conecta la base de datos relacional **SQLite**.
* **Arquitectura Desacoplada (Decoupled Architecture)**: En el desarrollo web moderno, las responsabilidades se separan:
  1. **El Cliente (Puerto 5173 - Vite)**: Solo se encarga de compilar y servir la interfaz gráfica (Phaser 3), procesar la entrada de teclado del jugador y renderizar las físicas.
  2. **El Servidor (Puerto 3000 - Express/Node)**: Se encarga exclusivamente de recibir peticiones de datos de forma segura, escribir y leer de la base de datos física `shorynfighter.db`, y devolver respuestas JSON.
* **Consecuencia de no correrlo**: Si no ejecutamos `node server.js`, el cliente de Phaser no tendrá un backend con el cual comunicarse. Al intentar guardar la partida o solicitar los High Scores, la API del navegador lanzará un error de conexión (`Failed to Fetch`). Gracias al mecanismo de resiliencia híbrido programado en `StorageManager.js`, el juego continuará funcionando guardando los slots de forma local en el `LocalStorage` del navegador, pero se perderá la capacidad de almacenar los datos de forma permanente en la base de datos centralizada de la computadora.
