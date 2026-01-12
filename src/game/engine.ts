import { TILE_SIZE, SCREEN_WIDTH, SCREEN_HEIGHT, COLORS, TileType, ACCELERATION, FRICTION, JUMP_FORCE, EntityType } from './constants';
import { Player, Goomba, Entity, Particle } from './entities';
import { levelGenerator } from './level';
import { createSprites } from './sprites';
import { audio } from './audio';
import { BlockAnimation } from './types';

interface Snowflake {
  x: number;
  y: number;
  z: number; // 0 (far) to 1 (close)
  radius: number;
  speed: number;
  sway: number;
  swaySpeed: number;
}

export class GameEngine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  
  player: Player;
  entities: Entity[] = [];
  map: number[][] = []; 
  cameraX: number = 0;
  
  sprites: Record<string, HTMLCanvasElement>;
  keys: Record<string, boolean> = {};
  
  isRunning: boolean = false;
  lastTime: number = 0;
  accumulator: number = 0;
  readonly step: number = 1/60; // Fixed 60 FPS update logic
  
  onGameOver?: (score: number, coins: number, highScore: number) => void;
  
  blockAnimations: BlockAnimation[] = [];
  snowflakes: Snowflake[] = [];

  // Game State
  score: number = 0;
  coins: number = 0;
  lives: number = 3;
  highScore: number = 0;
  
  // Track special events
  questionBlocksHit: number = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false;
    
    this.sprites = createSprites();
    
    // Load High Score
    const saved = localStorage.getItem('mario-christmas-highscore');
    if (saved) this.highScore = parseInt(saved, 10);
    
    this.initLevel();
    this.initSnow();
    this.bindInput();
  }

  initSnow() {
    this.snowflakes = [];
    // Create 200 snowflakes for a dense, 3D feel
    for (let i = 0; i < 200; i++) {
        this.snowflakes.push(this.createSnowflake(true));
    }
  }

  createSnowflake(randomY: boolean = false): Snowflake {
    const z = Math.random(); // Depth factor: 0 is far away, 1 is very close
    return {
        x: Math.random() * SCREEN_WIDTH,
        y: randomY ? Math.random() * SCREEN_HEIGHT : -10,
        z: z,
        radius: 0.5 + z * 2.5, // Size ranges from 0.5px to 3px
        speed: 0.5 + z * 2.0,  // Speed ranges from 0.5 to 2.5 pixels/frame
        sway: Math.random() * Math.PI * 2, // Random starting phase
        swaySpeed: 0.02 + Math.random() * 0.04 // Random sway frequency
    };
  }

  initLevel() {
    this.map = [];
    this.entities = [];
    this.blockAnimations = [];
    this.cameraX = 0;
    this.score = 0;
    this.coins = 0;
    this.lives = 3;
    this.questionBlocksHit = 0;
    
    // Start with a safe chunk
    const startChunk = levelGenerator.generateStart();
    this.map = startChunk.mapSlice;
    
    // Generate a few more chunks ahead
    for(let i=0; i<3; i++) {
        this.appendChunk();
    }

    this.player = new Player(100, 100);
    this.player.onBlockHit = this.handleBlockHit.bind(this);
    this.player.onDamage = this.handlePlayerDamage.bind(this);
  }

  appendChunk() {
    const currentWidth = this.map[0].length;
    const { mapSlice, entities } = levelGenerator.generateChunk(currentWidth);

    for(let y=0; y<this.map.length; y++) {
        this.map[y].push(...mapSlice[y]);
    }

    entities.forEach(e => {
        if (e.type === 'goomba') {
            this.entities.push(new Goomba(e.x * TILE_SIZE, e.y));
        }
    });
  }
  
  handlePlayerDamage() {
      this.lives--;
      audio.playDie();
      
      if (this.lives <= 0) {
          this.player.die();
      } else {
          // Respawn Logic
          // Reset position to top of screen, slightly ahead of camera to avoid death loops in pits
          this.player.y = 0;
          this.player.x = this.cameraX + 100; 
          this.player.vx = 0;
          this.player.vy = 0;
          this.player.invulnerableTimer = 3.0; // Give extra time to land
      }
  }
  
  handleBlockHit(x: number, y: number) {
    if (this.blockAnimations.some(b => b.x === x && b.y === y)) return;

    const tile = this.map[y][x];
    
    this.blockAnimations.push({
        x,
        y,
        offsetY: 0,
        velY: -2,
        active: true,
        originalTile: tile
    });

    if (tile === TileType.QUESTION) {
        this.map[y][x] = TileType.EMPTY_BLOCK;
        this.questionBlocksHit++;
        
        audio.playCoin();
        
        // Every 4th block gives a special gift
        if (this.questionBlocksHit % 4 === 0) {
            const giftType = Math.random() > 0.5 ? 'sock' : 'present';
            const gift = new Particle(x * TILE_SIZE, (y - 1) * TILE_SIZE, giftType);
            this.entities.push(gift);
            this.score += 1000; // Big points for gifts!
        } else {
            this.coins++;
            this.score += 200;
            const coin = new Particle(x * TILE_SIZE, (y - 1) * TILE_SIZE, 'coin');
            this.entities.push(coin);
        }
        
    } else if (tile === TileType.BRICK) {
        audio.playJump();
    }
  }

  bindInput() {
    window.addEventListener('keydown', (e) => this.keys[e.code] = true);
    window.addEventListener('keyup', (e) => this.keys[e.code] = false);
  }
  
  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.accumulator = 0;
    audio.resume();
    audio.startMusic();
    requestAnimationFrame(this.loop);
  }
  
  stop() {
    this.isRunning = false;
    audio.stopMusic();
  }
  
  loop = (time: number) => {
    if (!this.isRunning) return;
    
    // Calculate delta time in seconds
    let dt = (time - this.lastTime) / 1000;
    this.lastTime = time;

    // Prevent spiral of death if lag occurs (cap dt at 0.25s)
    if (dt > 0.25) dt = 0.25;

    this.accumulator += dt;

    // Fixed Time Step Loop
    // This ensures physics run exactly 60 times per second regardless of frame rate
    while (this.accumulator >= this.step) {
        this.update(this.step);
        this.accumulator -= this.step;
    }
    
    this.render();
    
    requestAnimationFrame(this.loop);
  };
  
  update(dt: number) {
    if (this.player.isDead) {
        this.player.update(dt, this.map, []);
        // Wait for player to fall off screen before triggering game over UI
        if (this.player.y > SCREEN_HEIGHT + 200) {
            this.stop();
            
            // Save High Score
            if (this.score > this.highScore) {
                this.highScore = this.score;
                localStorage.setItem('mario-christmas-highscore', this.highScore.toString());
            }
            
            if (this.onGameOver) this.onGameOver(this.score, this.coins, this.highScore);
        }
        return;
    }

    // Infinite Generation
    const mapWidthPx = this.map[0].length * TILE_SIZE;
    const buffer = SCREEN_WIDTH * 1.5; 
    if (this.cameraX + SCREEN_WIDTH + buffer > mapWidthPx) {
        this.appendChunk();
    }

    // Physics
    if (this.keys['ArrowRight'] || this.keys['KeyD']) {
      this.player.vx += ACCELERATION;
      this.player.facingRight = true;
    } else if (this.keys['ArrowLeft'] || this.keys['KeyA']) {
      this.player.vx -= ACCELERATION;
      this.player.facingRight = false;
    } else {
      this.player.vx *= FRICTION;
    }
    
    if (Math.abs(this.player.vx) < 0.05) this.player.vx = 0;
    
    if ((this.keys['Space'] || this.keys['ArrowUp'] || this.keys['KeyW']) && this.player.grounded) {
      this.player.vy = JUMP_FORCE;
      this.player.grounded = false;
      audio.playJump();
    }
    
    this.player.update(dt, this.map, this.entities);
    
    // Update Entities
    this.entities.forEach(e => {
        if (e.type === EntityType.PARTICLE) {
            (e as Particle).update(dt);
        } else {
            e.update(dt, this.map, this.entities);
        }
    });
    
    this.entities = this.entities.filter(e => {
        const isFarBehind = e.x < this.cameraX - TILE_SIZE * 5;
        return !e.markedForDeletion && !isFarBehind;
    });
    
    // Update Block Animations
    for (let i = this.blockAnimations.length - 1; i >= 0; i--) {
        const anim = this.blockAnimations[i];
        anim.offsetY += anim.velY;
        anim.velY += 0.4;
        if (anim.offsetY >= 0 && anim.velY > 0) {
            anim.offsetY = 0;
            this.blockAnimations.splice(i, 1);
        }
    }
    
    // Camera
    const targetCamX = this.player.x - SCREEN_WIDTH / 3;
    this.cameraX = Math.max(0, Math.max(this.cameraX, targetCamX));
  }
  
  renderBackground() {
      // Parallax Background
      const patternWidth = 1200;
      const parallaxFactor = 0.5;
      const bgOffset = (this.cameraX * parallaxFactor) % patternWidth;
      
      for (let i = 0; i < 2; i++) {
          const baseX = (i * patternWidth) - bgOffset;
          
          // Mountain (Big)
          this.ctx.drawImage(this.sprites['mountain'], baseX + 100, SCREEN_HEIGHT - 100 - 32); 
          
          // Cloud (High)
          this.ctx.drawImage(this.sprites['cloud'], baseX + 300, 100);
          
          // Cloud (Low)
          this.ctx.drawImage(this.sprites['cloud'], baseX + 800, 150);
      }
      
      if (bgOffset > patternWidth - SCREEN_WIDTH) {
           const baseX = (2 * patternWidth) - bgOffset;
           this.ctx.drawImage(this.sprites['mountain'], baseX + 100, SCREEN_HEIGHT - 100 - 32);
           this.ctx.drawImage(this.sprites['cloud'], baseX + 300, 100);
      }
  }

  renderSnow() {
      this.ctx.save();
      this.snowflakes.forEach(flake => {
          // Update position
          flake.y += flake.speed;
          flake.sway += flake.swaySpeed;
          flake.x += Math.sin(flake.sway) * 0.5; // Gentle horizontal sway

          // Reset if off screen
          if (flake.y > SCREEN_HEIGHT) {
              Object.assign(flake, this.createSnowflake());
          }
          // Wrap horizontal
          if (flake.x > SCREEN_WIDTH) flake.x = 0;
          if (flake.x < 0) flake.x = SCREEN_WIDTH;

          // Render
          // Depth effect: Closer flakes (higher Z) are bigger and more opaque
          const alpha = 0.3 + (flake.z * 0.5); 
          this.ctx.globalAlpha = alpha;
          this.ctx.fillStyle = '#ffffff';
          
          this.ctx.beginPath();
          this.ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
          this.ctx.fill();
      });
      this.ctx.restore();
  }

  render() {
    this.ctx.fillStyle = COLORS.sky;
    this.ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
    
    // Render Background (Parallax)
    this.renderBackground();
    
    this.ctx.save();
    this.ctx.translate(-Math.floor(this.cameraX), 0);
    
    // Render Map
    const startCol = Math.floor(this.cameraX / TILE_SIZE);
    const endCol = startCol + (SCREEN_WIDTH / TILE_SIZE) + 2;
    
    for (let y = 0; y < this.map.length; y++) {
      for (let x = startCol; x <= endCol; x++) {
        if (x >= 0 && x < this.map[0].length) {
          let tile = this.map[y][x];
          
          const anim = this.blockAnimations.find(b => b.x === x && b.y === y);
          let drawY = y * TILE_SIZE;
          
          if (anim) {
              drawY += anim.offsetY;
              if (anim.originalTile === TileType.QUESTION) tile = TileType.QUESTION; 
          }

          if (tile === TileType.GROUND) this.ctx.drawImage(this.sprites['ground'], x * TILE_SIZE, drawY);
          else if (tile === TileType.BRICK) this.ctx.drawImage(this.sprites['brick'], x * TILE_SIZE, drawY);
          else if (tile === TileType.QUESTION) this.ctx.drawImage(this.sprites['question'], x * TILE_SIZE, drawY);
          else if (tile === TileType.EMPTY_BLOCK) this.ctx.drawImage(this.sprites['empty'], x * TILE_SIZE, drawY);
          else if (tile === TileType.SPIKE) this.ctx.drawImage(this.sprites['spike'], x * TILE_SIZE, drawY);
          else if (tile === TileType.PIPE_L || tile === TileType.PIPE_TL) {
             this.ctx.fillStyle = COLORS.pipe;
             this.ctx.fillRect(x*TILE_SIZE, drawY, TILE_SIZE, TILE_SIZE);
             this.ctx.strokeStyle = '#0f3d20';
             this.ctx.strokeRect(x*TILE_SIZE, drawY, TILE_SIZE, TILE_SIZE);
          } else if (tile === TileType.PIPE_R || tile === TileType.PIPE_TR) {
             this.ctx.fillStyle = COLORS.pipe;
             this.ctx.fillRect(x*TILE_SIZE, drawY, TILE_SIZE, TILE_SIZE);
             this.ctx.strokeStyle = '#0f3d20';
             this.ctx.strokeRect(x*TILE_SIZE, drawY, TILE_SIZE, TILE_SIZE);
          } 
          // New Foreground Scenery
          else if (tile === TileType.BG_TREE) {
              // Draw tree anchored bottom-center of tile
              // Tree is 48x80. Tile is 32x32.
              // x pos = x*32 - (48-32)/2 = x*32 - 8
              // y pos = y*32 - (80-32) = y*32 - 48
              this.ctx.drawImage(this.sprites['tree'], x * TILE_SIZE - 8, drawY - 48);
          }
          else if (tile === TileType.BG_MOUNTAIN) {
              // Mountain is 160x100
              this.ctx.drawImage(this.sprites['mountain'], x * TILE_SIZE - 64, drawY - 68);
          }
        }
      }
    }
    
    // Render Entities
    this.entities.forEach(e => {
        if (e.x > this.cameraX - 50 && e.x < this.cameraX + SCREEN_WIDTH + 50) {
            if (e.type === EntityType.GOOMBA) {
                this.ctx.drawImage(this.sprites['goomba'], e.x, e.y);
            } else if (e.type === EntityType.PARTICLE) {
                const p = e as Particle;
                if (this.sprites[p.spriteName]) {
                    this.ctx.drawImage(this.sprites[p.spriteName], e.x, e.y);
                }
            }
        }
    });
    
    // Render Player
    // Flicker if invulnerable
    if (this.player.invulnerableTimer <= 0 || Math.floor(Date.now() / 100) % 2 === 0) {
        this.ctx.save();
        let spriteKey = 'mario_idle';
        if (!this.player.grounded) spriteKey = 'mario_jump';
        else if (Math.abs(this.player.vx) > 0.1) {
            if (this.player.walkFrame === 0) spriteKey = 'mario_run1';
            else if (this.player.walkFrame === 1) spriteKey = 'mario_run2';
            else spriteKey = 'mario_run3';
        }

        if (!this.player.facingRight) {
            this.ctx.translate(this.player.x + this.player.width, this.player.y);
            this.ctx.scale(-1, 1);
            this.ctx.drawImage(this.sprites[spriteKey], 0, 0);
        } else {
            this.ctx.drawImage(this.sprites[spriteKey], this.player.x, this.player.y);
        }
        this.ctx.restore();
    }
    
    this.ctx.restore();
    
    // Render Snow (Foreground Layer)
    this.renderSnow();

    // --- HUD Render ---
    this.ctx.font = 'bold 20px monospace';
    this.ctx.fillStyle = '#fff';
    this.ctx.shadowColor = '#000';
    this.ctx.shadowBlur = 2;
    
    // Score
    this.ctx.fillText(`MARIO`, 30, 30);
    this.ctx.fillText(this.score.toString().padStart(6, '0'), 30, 55);
    
    // Coins
    this.ctx.fillText(`COINS`, 200, 30);
    this.ctx.fillText(`$ ${this.coins.toString().padStart(2, '0')}`, 200, 55);
    
    // Lives (Hearts)
    for(let i=0; i<this.lives; i++) {
        this.ctx.drawImage(this.sprites['heart'], 350 + (i * 30), 35, 24, 24);
    }
    
    // High Score (Small)
    this.ctx.fillStyle = '#fbbf24';
    this.ctx.font = 'bold 14px monospace';
    this.ctx.fillText(`TOP: ${this.highScore}`, 650, 30);
    
    this.ctx.shadowBlur = 0;
  }
}
