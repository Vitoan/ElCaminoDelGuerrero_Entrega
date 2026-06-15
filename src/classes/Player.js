import Phaser from 'phaser';

export default class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'player');
        
        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.setCollideWorldBounds(true);
        this.body.setSize(38, 55);        // Hitbox ajustada (importante en Hollow Knight)
        this.body.setOffset(45, 40);

        // === ESTADOS Y VARIABLES DE CONTROL (Hollow Knight Style) ===
        this.speed = 280;
        this.jumpVelocity = -520;
        this.dashSpeed = 580;
        
        this.canDash = true;
        this.isDashing = false;
        this.isAttacking = false;
        this.isInvulnerable = false;

        // Coyote Time + Jump Buffer
        this.coyoteTime = 120;        // ms
        this.coyoteTimer = 0;
        this.jumpBufferTime = 80;     // ms
        this.jumpBufferTimer = 0;

        this.facingLeft = false;

        this.scene = scene;
    }

    update(cursors, keys) {
        if (this.isDashing || this.isAttacking) return; // Prioridad a dash y ataque

        const onFloor = this.body.onFloor();

        // === COYOTE TIME ===
        if (onFloor) {
            this.coyoteTimer = this.coyoteTime;
        } else if (this.coyoteTimer > 0) {
            this.coyoteTimer -= 16; // ≈60fps
        }

        // === JUMP BUFFER ===
        if (Phaser.Input.Keyboard.JustDown(keys.up)) {
            this.jumpBufferTimer = this.jumpBufferTime;
        }
        if (this.jumpBufferTimer > 0) this.jumpBufferTimer -= 16;

        // --- MOVIMIENTO HORIZONTAL ---
        if (cursors.left.isDown) {
            this.setVelocityX(-this.speed);
            this.facingLeft = true;
            this.setFlipX(true);
        } 
        else if (cursors.right.isDown) {
            this.setVelocityX(this.speed);
            this.facingLeft = false;
            this.setFlipX(false);
        } 
        else {
            this.setVelocityX(0);
        }

        // --- SALTO (con Coyote Time + Jump Buffer) ---
        if ((this.jumpBufferTimer > 0 && (onFloor || this.coyoteTimer > 0))) {
            this.setVelocityY(this.jumpVelocity);
            this.jumpBufferTimer = 0;
            this.coyoteTimer = 0;
            this.scene.sound.play('jump'); // SFX pendiente
        }

        // --- DASH ---
        if (Phaser.Input.Keyboard.JustDown(keys.dash) && this.canDash) {
            this.doDash();
        }

        // --- ATAQUE ---
        if (Phaser.Input.Keyboard.JustDown(keys.attack) && !this.isAttacking) {
            this.doAttack();
        }

        // --- ANIMACIONES ---
        this.updateAnimations(onFloor);
    }

    doDash() {
        this.isDashing = true;
        this.canDash = false;
        this.body.setVelocityX(this.facingLeft ? -this.dashSpeed : this.dashSpeed);
        
        this.anims.play('dash', true);
        this.scene.sound.play('dash'); // SFX pendiente

        this.scene.time.delayedCall(180, () => {
            this.isDashing = false;
            this.body.setVelocityX(0);
        });

        // Recuperar dash después de tocar suelo
        this.scene.time.delayedCall(600, () => {
            if (this.body.onFloor()) this.canDash = true;
        });
    }

    doAttack() {
        this.isAttacking = true;
        this.anims.play('slash', true);
        this.scene.sound.play('slash');

        // Hitbox temporal del ataque
        const hitbox = this.scene.physics.add.staticBody(
            this.x + (this.facingLeft ? -45 : 45), 
            this.y - 10, 
            50, 40
        );

        this.scene.time.delayedCall(180, () => {
            this.isAttacking = false;
            if (hitbox) hitbox.destroy();
        });
    }

    updateAnimations(onFloor) {
        if (this.isAttacking) return;

        if (this.isDashing) {
            this.anims.play('dash', true);
            return;
        }

        if (!onFloor) {
            this.anims.play(this.body.velocity.y < 0 ? 'jump' : 'fall', true);
        } 
        else if (Math.abs(this.body.velocity.x) > 50) {
            this.anims.play('run', true);
        } 
        else {
            this.anims.play('idle', true);
        }
    }

    takeDamage() {
        if (this.isInvulnerable) return;
        
        this.isInvulnerable = true;
        this.setTint(0xff0000);
        this.scene.sound.play('hurt');

        this.scene.registry.set('vidas', this.scene.registry.get('vidas') - 1);

        this.scene.time.delayedCall(800, () => {
            this.isInvulnerable = false;
            this.clearTint();
        });
    }
}