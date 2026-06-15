import Phaser from "phaser";
import audioManager from "../utils/AudioManager.js";
import storageManager from "../utils/StorageManager.js";

export default class Game extends Phaser.Scene {
  constructor() {
    super({ key: "Game" });
  }

  init(data) {
    this.slotElegido = data.slotId || 1;
    this.nivelActual = data.playerData?.level || 1;
    this.vidasIniciales = data.playerData?.vidas || 3;
    this.scoreInicial = data.playerData?.score || 0;
    this.nivelTiempo = 0;
    this.isCreditsMode = data.playerData?.isCreditsMode || data.isCreditsMode || false;
    this.isNGPlus = data.playerData?.isNGPlus || data.isNGPlus || false;

    this.registry.set("nivelActual", this.nivelActual);
    this.registry.set("vidas", this.vidasIniciales);
    this.registry.set("score", this.scoreInicial);
    this.registry.set("tiempo", this.nivelTiempo);
    this.registry.set("isCreditsMode", this.isCreditsMode);
    this.registry.set("isNGPlus", this.isNGPlus);
  }

  create() {
    this.isGameOver = false;
    this.isCompletingLevel = false;

    // --- 1. AUDIO ---
    audioManager.init(this);
    if (this.isCreditsMode) {
        // En modo créditos, una sola canción constante para todos los mapas
        audioManager.playBGM('musica_creditos', 0.4);
        
        // Lanzamos la escena de créditos como overlay flotante en el centro
        this.scene.launch('CreditsScene', { overlay: true });
    } else {
        audioManager.playBGM(`musica_nivel${this.nivelActual}`, 0.4);
    }

    // --- 2. PARALLAX SCROLLING ---
    const anchoPantalla = this.cameras.main.width;
    const altoPantalla = this.cameras.main.height;
    const escalaY = altoPantalla / 346;

    this.bgCielo = this.add.tileSprite(0, 0, anchoPantalla, 346, `sky_${this.nivelActual}`).setOrigin(0, 0).setScale(1, escalaY).setScrollFactor(0);
    this.bgMontanas = this.add.tileSprite(0, 0, anchoPantalla, 346, `mountains_${this.nivelActual}`).setOrigin(0, 0).setScale(1, escalaY).setScrollFactor(0);
    this.bgCastillo = this.add.tileSprite(0, 0, anchoPantalla, 346, `castillo_${this.nivelActual}`).setOrigin(0, 0).setScale(1, escalaY).setScrollFactor(0);
    this.bgCopas1 = this.add.tileSprite(0, 0, anchoPantalla, 346, `copas1_${this.nivelActual}`).setOrigin(0, 0).setScale(1, escalaY).setScrollFactor(0);
    this.bgCopas2 = this.add.tileSprite(0, 0, anchoPantalla, 346, `copas2_${this.nivelActual}`).setOrigin(0, 0).setScale(1, escalaY).setScrollFactor(0);
    this.bgArboles = this.add.tileSprite(0, 0, anchoPantalla, 346, `arboles_${this.nivelActual}`).setOrigin(0, 0).setScale(1, escalaY).setScrollFactor(0);

    // --- 3. MAPAS TILEMAP ---
    const map = this.make.tilemap({ key: `mapa_nivel${this.nivelActual}` });
    const tilesetFloor = map.addTilesetImage("FloorTiles1", "Floor");
    const tilesetDecor = map.addTilesetImage("Decor", "Decor");
    const tilesetGround = map.addTilesetImage("OtherTiles1", "Ground");

    const todosLosTilesets = [tilesetFloor, tilesetDecor, tilesetGround];

    const capaFondo = map.createLayer("Fondo", todosLosTilesets, 0, 0);
    this.plataformas = map.createLayer("Plataformas", todosLosTilesets, 0, 0);
    this.plataformas.setCollisionByExclusion([-1]);

    this.mapaAlto = map.heightInPixels;
    this.mapaAnchoTotal = map.widthInPixels;
    this.physics.world.setBounds(0, 0, this.mapaAnchoTotal, this.mapaAlto, true, true, true, false);

    // --- 5. JUGADOR ---
    this.player = this.physics.add.sprite(100, 300, "player");
    this.player.setCollideWorldBounds(true);
    this.player.setBounce(0);
    this.player.body.setSize(35, 40).setOffset(44, 37);

    // --- 6. GRUPO DE ENEMIGOS ---
    this.enemiesGroup = this.physics.add.group();
    this.spawnEnemigos();

    // --- 7. FÍSICAS ---
    this.physics.add.collider(this.player, this.plataformas);
    this.physics.add.collider(this.enemiesGroup, this.plataformas);
    this.physics.add.collider(this.enemiesGroup, this.enemiesGroup); // Evitar que se empalmen/choquen
    this.physics.add.overlap(this.player, this.enemiesGroup, this.manejarImpacto, null, this);

    // --- 8. CONTROLES Y ANIMACIONES JUGADOR ---
    this.cursors = this.input.keyboard.createCursorKeys();
    this.teclaAtaqueComun = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
    this.teclaAtaqueEspecial = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X);
    
    this.isAttacking = false;
    this.isInvulnerable = false;

    if (!this.anims.exists("idle")) this.anims.create({ key: "idle", frames: this.anims.generateFrameNumbers("player", { start: 10, end: 19 }), frameRate: 8, repeat: -1 });
    if (!this.anims.exists("run")) this.anims.create({ key: "run", frames: this.anims.generateFrameNumbers("player", { start: 30, end: 39 }), frameRate: 14, repeat: -1 });
    if (!this.anims.exists("jump")) this.anims.create({ key: "jump", frames: this.anims.generateFrameNumbers("player", { start: 40, end: 45 }), frameRate: 10, repeat: 0 });
    if (!this.anims.exists("fall")) this.anims.create({ key: "fall", frames: this.anims.generateFrameNumbers("player", { start: 50, end: 52 }), frameRate: 8, repeat: -1 });
    if (!this.anims.exists("attack")) this.anims.create({ key: "attack", frames: this.anims.generateFrameNumbers("player", { start: 60, end: 62 }), frameRate: 15, repeat: 0 });
    if (!this.anims.exists("special_attack")) this.anims.create({ key: "special_attack", frames: this.anims.generateFrameNumbers("player", { start: 70, end: 72 }), frameRate: 12, repeat: 0 });

    const resetearAtaque = () => {
      this.isAttacking = false;
      this.player.body.setSize(35, 40).setOffset(44, 37);
      this.player.setVelocityX(0);
    };

    this.player.on("animationcomplete-attack", resetearAtaque);
    this.player.on("animationcomplete-special_attack", resetearAtaque);

    // --- 8.B ANIMACIONES ENEMIGOS ---
    // Saltarín Base (Ninja 144x144)
    if (!this.anims.exists('ninja_idle')) this.anims.create({ key: 'ninja_idle', frames: this.anims.generateFrameNumbers('ninja_reposo'), frameRate: 10, repeat: -1 });
    if (!this.anims.exists('ninja_hurt')) this.anims.create({ key: 'ninja_hurt', frames: this.anims.generateFrameNumbers('ninja_dmg'), frameRate: 15, repeat: 0 });
    if (!this.anims.exists('ninja_jump')) this.anims.create({ key: 'ninja_jump', frames: this.anims.generateFrameNumbers('ninja_salto'), frameRate: 10, repeat: 0 });
    if (!this.anims.exists('ninja_fall')) this.anims.create({ key: 'ninja_fall', frames: this.anims.generateFrameNumbers('ninja_caida'), frameRate: 10, repeat: -1 });

    // Patrullero
    if (!this.anims.exists('pat_idle')) this.anims.create({ key: 'pat_idle', frames: this.anims.generateFrameNumbers('patrullero_idle'), frameRate: 11, repeat: -1 });
    if (!this.anims.exists('pat_walk')) this.anims.create({ key: 'pat_walk', frames: this.anims.generateFrameNumbers('patrullero_walk'), frameRate: 13, repeat: -1 });
    if (!this.anims.exists('pat_hurt')) this.anims.create({ key: 'pat_hurt', frames: this.anims.generateFrameNumbers('patrullero_hurt'), frameRate: 15, repeat: 0 });
    if (!this.anims.exists('pat_attack')) this.anims.create({ key: 'pat_attack', frames: this.anims.generateFrameNumbers('patrullero_ataque'), frameRate: 15, repeat: 0 });

    // NUEVO: Animaciones del Jefe Final (Matriz de 8x8 frames en 'enemy_jefe')
    if (!this.anims.exists('boss_idle')) this.anims.create({ key: 'boss_idle', frames: this.anims.generateFrameNumbers('enemy_jefe', { start: 0, end: 7 }), frameRate: 8, repeat: -1 });
    if (!this.anims.exists('boss_walk')) this.anims.create({ key: 'boss_walk', frames: this.anims.generateFrameNumbers('enemy_jefe', { start: 8, end: 15 }), frameRate: 10, repeat: -1 });
    if (!this.anims.exists('boss_attack')) this.anims.create({ key: 'boss_attack', frames: this.anims.generateFrameNumbers('enemy_jefe', { start: 16, end: 23 }), frameRate: 12, repeat: 0 });
    if (!this.anims.exists('boss_hurt')) this.anims.create({ key: 'boss_hurt', frames: this.anims.generateFrameNumbers('enemy_jefe', { start: 24, end: 31 }), frameRate: 15, repeat: 0 });
    if (!this.anims.exists('boss_die')) this.anims.create({ key: 'boss_die', frames: this.anims.generateFrameNumbers('enemy_jefe', { start: 32, end: 39 }), frameRate: 10, repeat: 0 });
    if (!this.anims.exists('boss_portal_open')) this.anims.create({ key: 'boss_portal_open', frames: this.anims.generateFrameNumbers('enemy_jefe', { start: 40, end: 47 }), frameRate: 10, repeat: 0 });
    if (!this.anims.exists('boss_portal_down')) this.anims.create({ key: 'boss_portal_down', frames: this.anims.generateFrameNumbers('enemy_jefe', { start: 48, end: 55 }), frameRate: 10, repeat: 0 });
    if (!this.anims.exists('boss_portal_up')) this.anims.create({ key: 'boss_portal_up', frames: this.anims.generateFrameNumbers('enemy_jefe', { start: 56, end: 63 }), frameRate: 10, repeat: 0 });

    // --- 9. CÁMARA E INTERFAZ ---
    this.cameras.main.setBounds(0, 0, this.mapaAnchoTotal, this.mapaAlto);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);

    if (!this.isCreditsMode) {
        this.scene.launch("HUDScene");
    }

    // Temporizador que incrementa el tiempo de juego cada segundo
    this.time.addEvent({
      delay: 1000,
      callback: () => {
        if (!this.isGameOver && !this.scene.isPaused('Game')) {
          this.nivelTiempo++;
          this.registry.set("tiempo", this.nivelTiempo);
        }
      },
      callbackScope: this,
      loop: true
    });

    this.input.keyboard.on("keydown-ESC", () => {
      if (this.isCreditsMode) return;
      this.scene.pause();
      this.scene.setVisible(false, "HUDScene");
      this.scene.launch("PauseScene");
    });
  }

  spawnEnemigos() {
    // Si estamos en modo de exploración de créditos, no hay enemigos
    if (this.isCreditsMode) return;

    const modVidas = this.isNGPlus ? 2 : 1; // Ninjas tienen 2 vidas en NG+

    if (this.nivelActual === 1) {
        this.crearEnemigo(400, 300, 'ninja_reposo', 'saltarin', modVidas);
        this.crearEnemigo(800, 300, 'ninja_reposo', 'saltarin', modVidas);
        this.crearEnemigo(1200, 300, 'ninja_reposo', 'saltarin', modVidas);

        // Enemigos aleatorios extra (más enemigos en NG+)
        const cantExtra = this.isNGPlus ? Phaser.Math.Between(5, 7) : Phaser.Math.Between(3, 4);
        for (let i = 0; i < cantExtra; i++) {
            const randX = Phaser.Math.Between(300, this.mapaAnchoTotal - 500);
            this.crearEnemigo(randX, 100, 'ninja_reposo', 'saltarin', modVidas);
        }
    }
    else if (this.nivelActual === 2) {
        const vidasPat = this.isNGPlus ? 2 : 2;
        this.crearEnemigo(500, 300, 'patrullero_idle', 'patrullero', vidasPat);
        this.crearEnemigo(900, 300, 'patrullero_idle', 'patrullero', vidasPat);
        this.crearEnemigo(1300, 300, 'patrullero_idle', 'patrullero', vidasPat);

        // Enemigos aleatorios extra
        const cantExtra = this.isNGPlus ? Phaser.Math.Between(5, 7) : Phaser.Math.Between(3, 4);
        for (let i = 0; i < cantExtra; i++) {
            const randX = Phaser.Math.Between(350, this.mapaAnchoTotal - 500);
            this.crearEnemigo(randX, 100, 'patrullero_idle', 'patrullero', vidasPat);
        }
    }
    else if (this.nivelActual === 3) {
        const vidasComunes = this.isNGPlus ? 2 : 1;
        this.crearEnemigo(600, 300, 'ninja_reposo', 'saltarin', vidasComunes);
        this.crearEnemigo(1100, 300, 'patrullero_idle', 'atacante_arco', this.isNGPlus ? 2 : 2);
        this.jefeGenerado = false; 

        // Enemigos aleatorios extra
        const cantExtra = this.isNGPlus ? Phaser.Math.Between(6, 8) : Phaser.Math.Between(4, 5);
        for (let i = 0; i < cantExtra; i++) {
            const randX = Phaser.Math.Between(300, this.mapaAnchoTotal - 600);
            const tipoRand = Phaser.Math.Between(0, 1) === 0 ? 'saltarin' : 'patrullero';
            if (tipoRand === 'saltarin') {
                this.crearEnemigo(randX, 100, 'ninja_reposo', 'saltarin', vidasComunes);
            } else {
                this.crearEnemigo(randX, 100, 'patrullero_idle', 'patrullero', this.isNGPlus ? 2 : 2);
            }
        }
    }
  }

  crearEnemigo(x, y, spriteKey, comportamiento, vidas) {
    let keyInicial = (comportamiento === 'patrullero' || comportamiento === 'atacante_arco') ? 'patrullero_idle' : spriteKey;
    if (comportamiento === 'saltarin') keyInicial = 'ninja_caida';
    if (comportamiento === 'jefe') keyInicial = 'enemy_jefe';

    // --- CORRECCIÓN CRÍTICA: Instanciar como Physics Sprite ---
    let ene = this.physics.add.sprite(x, y, keyInicial);

    ene.setData("comportamiento", comportamiento);
    ene.setData("vidas", vidas);
    ene.setData("tipo", comportamiento === "jefe" ? "jefe" : "comun");
    
    // Al ser Physics Sprite, este método funciona directo
    ene.setCollideWorldBounds(true);

    // HITBOXES Y ESCALAS SEGÚN EL TIPO DE ENEMIGO
    if (comportamiento === 'patrullero' || comportamiento === 'atacante_arco') {
        ene.setScale(2.5);
        ene.body.setSize(20, 30).setOffset(2, 2);
        ene.anims.play("pat_walk", true);
    } 
    else if (comportamiento === 'saltarin') {
        ene.body.setSize(26, 25).setOffset(55, 56); 
        ene.anims.play("ninja_idle", true);
    }
    else if (comportamiento === 'jefe') {
        ene.setScale(1.6); 
        ene.body.setSize(45, 80).setOffset(79, 13); 
        ene.anims.play("boss_portal_down", true); 
    }

    if (comportamiento === "patrullero") ene.setVelocityX(-150);
    this.enemiesGroup.add(ene);
    return ene;
  }
  update() {
    if (this.isGameOver) return; 

    if (this.player.y > this.mapaAlto) {
      this.activarGameOver();
    }

    // Habilitar el paso de nivel cuando no queden enemigos activos
    const enemigosRestantes = this.enemiesGroup.countActive(true);
    const pasoNivelHabilitado = (this.isCreditsMode || enemigosRestantes === 0);

    let listoParaPasarNivel = false;
    if (this.nivelActual === 3 && !this.jefeGenerado && !this.isCreditsMode) {
        // En nivel 3, no activamos el paso de nivel hasta que el jefe aparezca y sea derrotado
    } else {
        if (pasoNivelHabilitado) {
            listoParaPasarNivel = true;
        }
    }

    if (listoParaPasarNivel && this.player.x >= this.mapaAnchoTotal - 150 && !this.isCompletingLevel) {
        this.isCompletingLevel = true;
        this.ganarNivel();
    }

    // --- TRIGGER JEFE FINAL (NIVEL 3) ---
    if (this.nivelActual === 3 && !this.jefeGenerado && !this.isCreditsMode) {
        const comunesVivos = this.enemiesGroup.countActive(true);
        if (comunesVivos === 0 && this.player.x > this.mapaAnchoTotal - 600) {
            this.jefeGenerado = true;
            const vidasJefe = this.isNGPlus ? 3 : 5;
            this.crearEnemigo(this.mapaAnchoTotal - 200, 200, 'enemy_jefe', 'jefe', vidasJefe);
        }
    }

    const camX = this.cameras.main.scrollX;
    this.bgMontanas.tilePositionX = camX * 0.15;
    this.bgCastillo.tilePositionX = camX * 0.25;
    this.bgCopas1.tilePositionX = camX * 0.35;
    this.bgCopas2.tilePositionX = camX * 0.6;
    this.bgArboles.tilePositionX = camX * 0.85;

    // --- IA ENEMIGOS ---
    this.enemiesGroup.getChildren().slice().forEach((ene) => {
      // Si el enemigo cae al vacío por debajo del alto del mapa, lo destruimos automáticamente
      if (ene.y > this.mapaAlto) {
          ene.destroy();
          return;
      }
      const currentAnim = ene.anims.currentAnim?.key;
      // Bloquear movimientos si está herido
      if (currentAnim !== 'ninja_hurt' && currentAnim !== 'pat_hurt' && currentAnim !== 'boss_hurt') {
          
          if (ene.body && ene.body.onFloor()) {
            const comp = ene.getData("comportamiento");
            const tipo = ene.getData("tipo");
            const distancia = Phaser.Math.Distance.Between(this.player.x, this.player.y, ene.x, ene.y);

            // Persecución por proximidad
            if (distancia < 300 && tipo !== "jefe" && comp !== "saltarin") {
              const dirX = this.player.x < ene.x ? -1 : 1;
              ene.setVelocityX(dirX * 180);
              // CORRECCIÓN VISUAL: Restaurada la dirección para que miren de frente (dirX > 0)
              ene.setFlipX(dirX > 0); 
              
              if (comp === "patrullero" || comp === "atacante_arco") ene.anims.play("pat_walk", true);
            } 
            // Comportamientos base (Lejos del jugador)
            else {
              if (comp === "saltarin") {
                ene.setVelocityY(-450);
                ene.anims.play("ninja_jump", true);
                const dirX = this.player.x < ene.x ? -1 : 1;
                ene.setFlipX(dirX > 0);
              } 
              else if (comp === "patrullero") {
                // CORRECCIÓN VISUAL: Restaurados flips de patrulla correctos
                if (ene.body.blocked.left) { ene.setVelocityX(150); ene.setFlipX(true); }
                if (ene.body.blocked.right) { ene.setVelocityX(-150); ene.setFlipX(false); }
                ene.anims.play("pat_walk", true); 
              } 
              else if (comp === "atacante_arco") {
                const dirX = this.player.x < ene.x ? -1 : 1;
                ene.setVelocityX(dirX * Phaser.Math.Between(150, 250));
                ene.setVelocityY(Phaser.Math.Between(-450, -600));
              } 
              else if (tipo === "jefe") {
                // Si terminó de descender del portal, ataca y persigue caminando
                if (currentAnim === 'boss_portal_down' && !ene.anims.isPlaying) {
                    ene.anims.play("boss_idle", true);
                }
                
                const dirX = this.player.x < ene.x ? -1 : 1;
                const isFlipped = dirX > 0;
                ene.setFlipX(isFlipped);
                if (isFlipped) {
                    ene.body.setOffset(16, 13);
                } else {
                    ene.body.setOffset(79, 13);
                }

                // Alterna inteligentemente entre caminar y pegar si está cerca
                if (distancia < 120) {
                    ene.setVelocityX(0);
                    ene.anims.play("boss_attack", true);
                } else {
                    ene.setVelocityX(dirX * 140);
                    ene.anims.play("boss_walk", true);
                }
              }
            }
          }

          // Caídas libres de saltarines
          const comp = ene.getData("comportamiento");
          if (comp === "saltarin") {
              const dirX = this.player.x < ene.x ? -1 : 1;
              ene.setFlipX(dirX > 0);
              
              if (ene.body && !ene.body.onFloor() && ene.body.velocity.y > 0) {
                  ene.anims.play("ninja_fall", true);
              } else if (ene.body && ene.body.onFloor() && currentAnim === 'ninja_fall') {
                  ene.anims.play("ninja_idle", true);
                  ene.setVelocityX(0); 
              }
          }
      }
    });

    // --- MOVIMIENTO DEL JUGADOR ---
    if (this.isAttacking) {
      // Si es el ataque especial, permitimos que conserve la velocidad del dash aéreo
      if (this.player.anims.currentAnim?.key !== 'special_attack') {
          this.player.setVelocityX(0);
      }
      return;
    }

    if (this.player.body.onFloor()) {
        if (Phaser.Input.Keyboard.JustDown(this.teclaAtaqueComun)) {
            this.isAttacking = true;
            this.player.anims.play('attack', true);
            this.player.body.setSize(75, 40); 
            this.player.body.setOffset(this.player.flipX ? 4 : 44, 37); 
            audioManager.playSFX('ataque_normal');
            return;
        } else if (Phaser.Input.Keyboard.JustDown(this.teclaAtaqueEspecial)) {
            this.isAttacking = true;
            this.player.anims.play('special_attack', true);
            this.player.body.setSize(85, 40); 
            this.player.body.setOffset(this.player.flipX ? -6 : 44, 37); 
            
            // Ataque aéreo en la dirección en la que mira (dash aéreo levantándose ligeramente)
            const fuerzaDashX = this.player.flipX ? -550 : 550;
            this.player.setVelocity(fuerzaDashX, -300);
            audioManager.playSFX('ataque_hit');
            return;
        }
    }

    if (this.cursors.left.isDown) {
      this.player.setVelocityX(-280);
      this.player.setFlipX(true);
      if (this.player.body.onFloor()) this.player.anims.play("run", true);
    } else if (this.cursors.right.isDown) {
      this.player.setVelocityX(280);
      this.player.setFlipX(false);
      if (this.player.body.onFloor()) this.player.anims.play("run", true);
    } else {
      this.player.setVelocityX(0);
      if (this.player.body.onFloor()) this.player.anims.play("idle", true);
    }

    if (this.cursors.up.isDown && this.player.body.onFloor()) {
      this.player.setVelocityY(-550);
    }

    if (!this.player.body.onFloor() && !this.isAttacking) {
      if (this.player.body.velocity.y < 0) {
        this.player.anims.play("jump", true);
      } else {
        this.player.anims.play("fall", true);
      }
    }
  }

  manejarImpacto(player, enemy) {
    if (this.isGameOver) return;

    if (this.isAttacking) {
      let vidasEne = enemy.getData("vidas") - 1;
      enemy.setData("vidas", vidasEne);
      
      const comp = enemy.getData("comportamiento");
      const tipo = enemy.getData("tipo");

      // Selección dinámica de la animación de dolor
      let animHurt = 'ninja_hurt';
      if (tipo === 'jefe') animHurt = 'boss_hurt';
      else if (comp === 'patrullero' || comp === 'atacante_arco') animHurt = 'pat_hurt';

      let animBase = 'ninja_idle';
      if (tipo === 'jefe') animBase = 'boss_walk';
      else if (comp === 'patrullero' || comp === 'atacante_arco') animBase = 'pat_walk';

      enemy.anims.play(animHurt, true);
      enemy.setTint(0xffffff);

      if (vidasEne <= 0) {
        const esJefe = tipo === "jefe";
        if (esJefe) {
            enemy.setVelocity(0, 0);
            enemy.anims.play("boss_die", true);
            this.physics.world.disableBody(enemy.body); // Desactivar cuerpo al morir
            this.time.delayedCall(1000, () => {
                enemy.destroy();
            });
        } else {
            enemy.destroy();
        }
        this.registry.set("score", this.registry.get("score") + (esJefe ? 1000 : 100));
      } else {
        const dirRebote = this.player.x < enemy.x ? 140 : -150;
        enemy.setVelocityX(dirRebote);
        if (tipo !== 'jefe') enemy.setVelocityY(-150); // El jefe resiste el empuje vertical

        this.time.delayedCall(300, () => {
            if (enemy && enemy.active) {
                enemy.clearTint();
                enemy.anims.play(animBase, true);
            }
        });
      }
      audioManager.playSFX("addKey");
      
    } else {
      if (this.isInvulnerable) return;

      let vidasActuales = this.registry.get("vidas") - 1;
      this.registry.set("vidas", vidasActuales);

      if (vidasActuales <= 0) {
        this.activarGameOver();
      } else {
        this.isInvulnerable = true;
        this.player.setTint(0xff0000);
        audioManager.playSFX("jugador_hurt");

        const direccionRebote = this.player.x < enemy.x ? -250 : 250;
        this.player.setVelocityX(direccionRebote);
        this.player.setVelocityY(-250);

        this.time.delayedCall(1200, () => {
          this.isInvulnerable = false;
          this.player.clearTint();
        });
      }
    }
  }

  activarGameOver() {
    this.isGameOver = true;
    this.player.setTint(0x000000); 
    this.player.setVelocity(0, 0);
    this.physics.pause(); 

    // Guardar puntaje final automáticamente al morir
    if (!this.isCreditsMode) {
        const scoreFinal = this.registry.get("score") || 0;
        storageManager.guardarEnServidor(this.slotElegido, this.nivelActual, 0, scoreFinal);
    }

    this.time.delayedCall(800, () => {
      this.finalizarEscena("GameOver");
    });
  }

  ganarNivel() {
    this.input.keyboard.removeAllListeners();
    this.events.off("update");

    // Detener la escena de créditos paralela si estaba activa
    if (this.isCreditsMode) {
        this.scene.stop("CreditsScene");
    }

    this.nivelActual++;
    this.finalizarEscena("LevelCompleted", {
      level: this.nivelActual,
      vidas: this.registry.get("vidas"),
      score: this.registry.get("score"),
      isCreditsMode: this.isCreditsMode,
      isNGPlus: this.isNGPlus
    });
  }

  finalizarEscena(proximaEscena, datosAdicionales = null) {
    audioManager.stopBGM();
    if (!this.isCreditsMode) {
        this.scene.stop("HUDScene");
    } else {
        this.scene.stop("CreditsScene");
    }

    let payload = { slotId: this.slotElegido };
    if (datosAdicionales) {
      payload.playerData = datosAdicionales;
      payload.nextLevel = datosAdicionales.level;
      payload.score = datosAdicionales.score;
      payload.vidas = datosAdicionales.vidas;
      payload.isNewGame = false;
      payload.isCreditsMode = datosAdicionales.isCreditsMode;
      payload.isNGPlus = datosAdicionales.isNGPlus;
    } else {
      payload.nextLevel = this.nivelActual;
      payload.isCreditsMode = this.isCreditsMode;
      payload.isNGPlus = this.isNGPlus;
    }

    this.scene.start(proximaEscena, payload);
  }
}