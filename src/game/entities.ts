import { EntityType, TILE_SIZE, GRAVITY, TERMINAL_VELOCITY, FRICTION, ACCELERATION, JUMP_FORCE, SCREEN_HEIGHT, MAX_SPEED } from './constants';
import { TileType } from './constants';

export abstract class Entity {
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  vy: number;
  type: EntityType;
  markedForDeletion: boolean = false;
  grounded: boolean = false;
  
  onBlockHit?: (x: number, y: number) => void;

  constructor(x: number, y: number, type: EntityType) {
    this.x = x;
    this.y = y;
    this.width = TILE_SIZE;
    this.height = TILE_SIZE;
    this.vx = 0;
    this.vy = 0;
    this.type = type;
  }

  abstract update(dt: number, map: number[][], entities: Entity[]): void;
  
  checkMapCollision(map: number[][]) {
    this.grounded = false;
    
    // Horizontal
    this.x += this.vx;
    this.handleMapCollision(map, true);

    // Vertical
    this.y += this.vy;
    this.handleMapCollision(map, false);
  }

  handleMapCollision(map: number[][], horizontal: boolean) {
    const startX = Math.floor(this.x / TILE_SIZE);
    const endX = Math.floor((this.x + this.width - 0.1) / TILE_SIZE);
    const startY = Math.floor(this.y / TILE_SIZE);
    const endY = Math.floor((this.y + this.height - 0.1) / TILE_SIZE);

    for (let y = startY; y <= endY; y++) {
      for (let x = startX; x <= endX; x++) {
        if (y < 0 || y >= map.length || x < 0) continue;
        const tile = map[y][x] || 0;
        
        // Hazard Check
        if (tile === TileType.SPIKE && this.type === EntityType.PLAYER) {
             if ((this as any).takeDamage) (this as any).takeDamage();
             return;
        }

        // Pass-through tiles (Air, Scenery, Flags)
        const isPassable = 
            tile === TileType.AIR || 
            tile === TileType.FLAG || 
            tile === TileType.POLE || 
            tile === TileType.SPIKE ||
            tile === TileType.BG_TREE || 
            tile === TileType.BG_MOUNTAIN;

        if (!isPassable) {
          if (horizontal) {
            if (this.vx > 0) this.x = x * TILE_SIZE - this.width;
            else if (this.vx < 0) this.x = (x + 1) * TILE_SIZE;
            this.vx = 0;
          } else {
            if (this.vy > 0) {
              this.y = y * TILE_SIZE - this.height;
              this.grounded = true;
            }
            else if (this.vy < 0) {
              this.y = (y + 1) * TILE_SIZE;
              this.vy = 0;
              if (this.onBlockHit && (tile === TileType.BRICK || tile === TileType.QUESTION)) {
                this.onBlockHit(x, y);
              }
            }
            this.vy = 0;
          }
          return;
        }
      }
    }
  }
}

export class Player extends Entity {
  facingRight: boolean = true;
  isDead: boolean = false;
  invulnerableTimer: number = 0;
  
  // Animation state
  animTimer: number = 0;
  walkFrame: number = 0; 
  
  // Events
  onDeath?: () => void;
  onDamage?: () => void;

  constructor(x: number, y: number) {
    super(x, y, EntityType.PLAYER);
    this.width = TILE_SIZE * 0.8;
    this.height = TILE_SIZE;
  }

  update(dt: number, map: number[][], entities: Entity[]) {
    // Cooldowns
    if (this.invulnerableTimer > 0) {
        this.invulnerableTimer -= dt;
    }

    if (this.isDead) {
        this.y += this.vy;
        this.vy += GRAVITY;
        return;
    }

    // Cap speed
    if (this.vx > MAX_SPEED) this.vx = MAX_SPEED;
    if (this.vx < -MAX_SPEED) this.vx = -MAX_SPEED;

    // Animation Logic
    if (Math.abs(this.vx) > 0.1 && this.grounded) {
        this.animTimer += dt;
        if (this.animTimer > 0.1) { 
            this.walkFrame = (this.walkFrame + 1) % 3;
            this.animTimer = 0;
        }
    } else {
        this.walkFrame = 0;
    }

    this.vy += GRAVITY;
    this.vy = Math.min(this.vy, TERMINAL_VELOCITY);

    this.checkMapCollision(map);

    // Entity Collision
    entities.forEach(e => {
      if (e === this || e.markedForDeletion) return;
      
      if (this.checkOverlap(e)) {
        if (e.type === EntityType.GOOMBA) {
          if (this.vy > 0 && this.y + this.height < e.y + e.height / 2 + 5) {
             e.markedForDeletion = true;
             this.vy = -4; // Small bounce
          } else {
             this.takeDamage();
          }
        }
      }
    });
    
    if (this.y > SCREEN_HEIGHT + TILE_SIZE) {
        this.takeDamage();
    }
  }
  
  takeDamage() {
      if (this.isDead || this.invulnerableTimer > 0) return;
      
      if (this.onDamage) this.onDamage();
      
      // Note: Actual death logic (lives check) is handled by Engine via onDamage callback
      // We just set a temporary invulnerability here to prevent multi-frame hits
      this.invulnerableTimer = 2.0; 
      
      // Bounce back slightly
      this.vy = -4;
      this.vx = this.facingRight ? -3 : 3;
  }
  
  die() {
      this.isDead = true;
      this.vy = -8;
      if (this.onDeath) this.onDeath();
  }

  checkOverlap(other: Entity): boolean {
    return (
      this.x < other.x + other.width &&
      this.x + this.width > other.x &&
      this.y < other.y + other.height &&
      this.y + this.height > other.y
    );
  }
}

export class Goomba extends Entity {
  constructor(x: number, y: number) {
    super(x, y, EntityType.GOOMBA);
    this.vx = -0.5;
  }

  update(dt: number, map: number[][]) {
    this.vy += GRAVITY;
    this.vy = Math.min(this.vy, TERMINAL_VELOCITY);

    const prevVx = this.vx;
    this.checkMapCollision(map);
    
    if (this.vx === 0 && prevVx !== 0) {
      this.vx = -prevVx;
    }
    
    if (this.y > SCREEN_HEIGHT + TILE_SIZE) {
        this.markedForDeletion = true;
    }
  }
}

export class Particle extends Entity {
    life: number = 1.0; 
    spriteName: string;
    
    constructor(x: number, y: number, spriteName: string = 'coin') {
        super(x, y, EntityType.PARTICLE);
        this.spriteName = spriteName;
        this.vy = -5;
        this.vx = 0;
        this.width = TILE_SIZE;
        this.height = TILE_SIZE;
    }

    update(dt: number) {
        this.y += this.vy;
        this.vy += GRAVITY * 0.5;
        this.life -= dt;
        if (this.life <= 0) this.markedForDeletion = true;
    }
}
