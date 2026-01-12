import { TileType } from './constants';

// Configuration for generation
const CHUNK_WIDTH = 20; // Generate 20 columns at a time
const MAP_HEIGHT = 15;  // 480px / 32px = 15 tiles

export interface Chunk {
  mapSlice: number[][]; // [y][x]
  entities: { type: string; x: number; y: number }[];
}

export class LevelGenerator {
  // Track state to ensure playable terrain (e.g. don't make 2 huge gaps in a row)
  private lastTerrainType: 'ground' | 'gap' | 'pipe' = 'ground';
  private sceneryCooldown: number = 0;
  
  generateChunk(startX: number): Chunk {
    // Initialize empty slice
    const mapSlice: number[][] = Array(MAP_HEIGHT).fill(0).map(() => Array(CHUNK_WIDTH).fill(TileType.AIR));
    const entities: { type: string; x: number; y: number }[] = [];

    // Iterate columns in this chunk
    for (let x = 0; x < CHUNK_WIDTH; x++) {
      const globalX = startX + x;
      const localX = x;

      // --- Ground Generation ---
      // 10% chance of gap, but only if we had ground before
      let isGap = false;
      if (this.lastTerrainType !== 'gap' && Math.random() < 0.1 && globalX > 10) {
         isGap = true;
         this.lastTerrainType = 'gap';
      } else {
         this.lastTerrainType = 'ground';
      }

      // Force ground at start
      if (globalX < 5) isGap = false;

      if (!isGap) {
        mapSlice[13][localX] = TileType.GROUND;
        mapSlice[14][localX] = TileType.GROUND;
        
        // --- Features (only on ground) ---
        
        // 1. Pipes (5% chance, needs space)
        if (Math.random() < 0.05 && x < CHUNK_WIDTH - 2 && x > 2) {
            const pipeHeight = 2 + Math.floor(Math.random() * 2); // 2 or 3 high
            // Draw pipe
            for(let h=0; h<pipeHeight; h++) {
                mapSlice[12-h][localX] = TileType.PIPE_L;
                mapSlice[12-h][localX+1] = TileType.PIPE_R;
            }
            // Top of pipe
            mapSlice[13-pipeHeight][localX] = TileType.PIPE_TL;
            mapSlice[13-pipeHeight][localX+1] = TileType.PIPE_TR;
            
            // Prevent scenery on pipes
            this.sceneryCooldown = 2;
            continue; 
        }

        // 2. Scenery (Trees & Mountains on the surface)
        if (this.sceneryCooldown <= 0 && globalX > 5) {
            const rand = Math.random();
            if (rand < 0.15) {
                // Place Tree
                mapSlice[12][localX] = TileType.BG_TREE;
                this.sceneryCooldown = 2; // Space them out
            } else if (rand < 0.20) {
                // Place Mountain
                mapSlice[12][localX] = TileType.BG_MOUNTAIN;
                this.sceneryCooldown = 6; // Mountains are wide
            }
        } else {
            this.sceneryCooldown--;
        }

        // 3. Enemies (10% chance)
        if (Math.random() < 0.1 && globalX > 10) {
            entities.push({ type: 'goomba', x: globalX, y: 10 * 32 }); 
        }

        // 4. Spikes (5% chance)
        if (Math.random() < 0.05 && globalX > 15) {
            mapSlice[12][localX] = TileType.SPIKE;
        }

        // 5. Blocks (Bricks/Questions)
        if (Math.random() < 0.3) {
            const rowY = Math.random() > 0.5 ? 9 : 5;
            const tile = Math.random() > 0.7 ? TileType.QUESTION : TileType.BRICK;
            // Don't overwrite scenery if it's tall (though trees are at y=12, blocks at 9/5 so it's fine)
            mapSlice[rowY][localX] = tile;
        }
      } else {
          // In a gap, maybe place a floating platform?
          if (Math.random() < 0.5) {
              mapSlice[8][localX] = TileType.BRICK;
              if (Math.random() < 0.3) mapSlice[4][localX] = TileType.QUESTION;
          }
      }
    }

    return { mapSlice, entities };
  }

  // Initial safe zone
  generateStart(): Chunk {
      const mapSlice: number[][] = Array(MAP_HEIGHT).fill(0).map(() => Array(CHUNK_WIDTH).fill(TileType.AIR));
      for(let x=0; x<CHUNK_WIDTH; x++) {
          mapSlice[13][x] = TileType.GROUND;
          mapSlice[14][x] = TileType.GROUND;
      }
      // One tutorial block
      mapSlice[9][10] = TileType.QUESTION;
      // Decorative tree at start
      mapSlice[12][5] = TileType.BG_TREE;
      mapSlice[12][15] = TileType.BG_MOUNTAIN;
      
      return { mapSlice, entities: [] };
  }
}

export const levelGenerator = new LevelGenerator();
