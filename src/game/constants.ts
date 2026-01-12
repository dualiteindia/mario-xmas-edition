export const TILE_SIZE = 32;
// Physics tuned for 60Hz Fixed Time Step
export const GRAVITY = 0.4; 
export const TERMINAL_VELOCITY = 8; 
export const FRICTION = 0.90; // Higher friction = less slippery, more control
export const ACCELERATION = 0.15; // Slower acceleration
export const MAX_SPEED = 3.5; // Reduced from 5 to 3.5 for better control
export const JUMP_FORCE = -9.5;
export const BOUNCE_FORCE = -6;

export const SCREEN_WIDTH = 800;
export const SCREEN_HEIGHT = 480;

export const COLORS = {
  sky: '#5c94fc', // Classic SMB Blue
  ground: '#e2e8f0',
  brick: '#b91c1c',
  question: '#fbbf24',
  pipe: '#166534',
  spike: '#a5f3fc', 
  coin: '#fbbf24',
  mario: {
    hat: '#ff0000',      
    face: '#ffcc99',     
    shirt: '#ff0000',    
    overalls: '#0000ff', 
    buttons: '#ffff00',  
    shoes: '#8b4513',    
    hair: '#4a3000'      
  },
  bg: {
    mountain: '#15803d', // Green
    mountainSnow: '#ffffff',
    cloud: '#ffffff',
    bush: '#22c55e'
  }
};

export enum EntityType {
  PLAYER = 'player',
  GOOMBA = 'goomba',
  KOOPA = 'koopa',
  MUSHROOM = 'mushroom',
  FLOWER = 'flower',
  STAR = 'star',
  PARTICLE = 'particle',
  FIREBALL = 'fireball'
}

export enum TileType {
  AIR = 0,
  GROUND = 1,
  BRICK = 2,
  QUESTION = 3,
  PIPE_L = 4,
  PIPE_R = 5,
  PIPE_TL = 6,
  PIPE_TR = 7,
  HARD_BLOCK = 8,
  POLE = 9,
  FLAG = 10,
  EMPTY_BLOCK = 11,
  SPIKE = 12,
  BG_TREE = 13,      // New: Foreground Scenery Tree
  BG_MOUNTAIN = 14   // New: Foreground Scenery Mountain
}
