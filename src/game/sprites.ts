import { TILE_SIZE, COLORS } from './constants';

// Helper to create offscreen canvas sprites
export const createSprites = () => {
  const cache: Record<string, HTMLCanvasElement> = {};

  const getCanvas = (w: number, h: number) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d')!;
    return { c, ctx };
  };

  // --- Mario Drawing Helper ---
  const drawMarioFrame = (frame: 'idle' | 'run1' | 'run2' | 'run3' | 'jump') => {
    const { c, ctx } = getCanvas(TILE_SIZE, TILE_SIZE);
    
    // Draw based on frame
    ctx.fillStyle = COLORS.mario.shirt;
    
    // Body/Shirt
    ctx.fillRect(10, 14, 12, 10); 
    
    // Overalls (Blue)
    ctx.fillStyle = COLORS.mario.overalls;
    ctx.fillRect(10, 20, 12, 6); // Main body
    ctx.fillRect(10, 16, 4, 8); // Left strap
    ctx.fillRect(18, 16, 4, 8); // Right strap

    // Buttons
    ctx.fillStyle = COLORS.mario.buttons;
    ctx.beginPath(); ctx.arc(12, 21, 1.5, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(20, 21, 1.5, 0, Math.PI*2); ctx.fill();

    // Head
    ctx.fillStyle = COLORS.mario.face;
    ctx.fillRect(8, 6, 14, 10); // Face base
    
    // Hat
    ctx.fillStyle = COLORS.mario.hat;
    ctx.fillRect(8, 4, 16, 4); // Hat top
    ctx.fillRect(8, 6, 18, 2); // Brim
    
    // Mustache/Hair
    ctx.fillStyle = COLORS.mario.hair;
    ctx.fillRect(20, 10, 4, 2); // Sideburn
    ctx.fillRect(16, 12, 8, 2); // Mustache
    ctx.fillRect(8, 10, 2, 4); // Back hair

    // Eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(18, 8, 2, 4);

    // Legs & Shoes
    ctx.fillStyle = COLORS.mario.overalls; // Pants color
    const shoeColor = COLORS.mario.shoes;

    if (frame === 'idle') {
        ctx.fillRect(10, 26, 5, 4); // Left Leg
        ctx.fillRect(17, 26, 5, 4); // Right Leg
        ctx.fillStyle = shoeColor;
        ctx.fillRect(9, 29, 7, 3); // Left Shoe
        ctx.fillRect(16, 29, 7, 3); // Right Shoe
    } else if (frame === 'run1') {
        // Left fwd
        ctx.fillRect(8, 26, 5, 4); 
        ctx.fillRect(19, 25, 5, 4); 
        ctx.fillStyle = shoeColor;
        ctx.fillRect(7, 29, 7, 3);
        ctx.fillRect(19, 28, 7, 3);
    } else if (frame === 'run2') {
        // Mid stride
        ctx.fillRect(11, 26, 4, 4); 
        ctx.fillRect(17, 26, 4, 4); 
        ctx.fillStyle = shoeColor;
        ctx.fillRect(10, 29, 7, 3);
        ctx.fillRect(16, 29, 7, 3);
    } else if (frame === 'run3') {
        // Right fwd
        ctx.fillRect(19, 26, 5, 4); 
        ctx.fillRect(8, 25, 5, 4); 
        ctx.fillStyle = shoeColor;
        ctx.fillRect(18, 29, 7, 3);
        ctx.fillRect(7, 28, 7, 3);
    } else if (frame === 'jump') {
        // Jump pose (legs tucked/spread)
        ctx.fillRect(8, 24, 6, 4); 
        ctx.fillRect(18, 26, 6, 4); 
        ctx.fillStyle = shoeColor;
        ctx.fillRect(7, 27, 7, 3);
        ctx.fillRect(18, 29, 7, 3);
        // Arm up
        ctx.fillStyle = COLORS.mario.shirt;
        ctx.fillRect(20, 14, 6, 4);
        ctx.fillStyle = '#fff'; // Glove
        ctx.fillRect(24, 12, 4, 4);
    }

    // Arms (Idle/Run)
    if (frame !== 'jump') {
        ctx.fillStyle = COLORS.mario.shirt;
        ctx.fillRect(12, 16, 8, 6); // Sleeve
        ctx.fillStyle = '#fff'; // Glove
        if (frame === 'run1' || frame === 'run3') {
             ctx.fillRect(6, 18, 4, 4); // Swinging arm
        } else {
             ctx.fillRect(8, 18, 4, 4); // Idle arm
        }
    }

    return c;
  };

  cache['mario_idle'] = drawMarioFrame('idle');
  cache['mario_run1'] = drawMarioFrame('run1');
  cache['mario_run2'] = drawMarioFrame('run2');
  cache['mario_run3'] = drawMarioFrame('run3');
  cache['mario_jump'] = drawMarioFrame('jump');

  // --- Ground (Snow) ---
  const ground = getCanvas(TILE_SIZE, TILE_SIZE);
  const gCtx = ground.ctx;
  gCtx.fillStyle = COLORS.ground;
  gCtx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
  gCtx.fillStyle = '#cbd5e1'; // Snow shadow
  gCtx.fillRect(0, 0, TILE_SIZE, 4);
  // Brick pattern details
  gCtx.fillStyle = '#94a3b8';
  gCtx.fillRect(4, 8, 2, 2);
  gCtx.fillRect(20, 18, 2, 2);
  cache['ground'] = ground.c;

  // --- Brick (Gift) ---
  const brick = getCanvas(TILE_SIZE, TILE_SIZE);
  const bCtx = brick.ctx;
  bCtx.fillStyle = COLORS.brick;
  bCtx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
  bCtx.fillStyle = '#fcd34d'; // Ribbon
  bCtx.fillRect(12, 0, 8, TILE_SIZE);
  bCtx.fillRect(0, 12, TILE_SIZE, 8);
  bCtx.strokeStyle = '#7f1d1d';
  bCtx.strokeRect(0,0,TILE_SIZE, TILE_SIZE);
  cache['brick'] = brick.c;

  // --- Empty Block ---
  const empty = getCanvas(TILE_SIZE, TILE_SIZE);
  const eCtx = empty.ctx;
  eCtx.fillStyle = '#78350f'; // Dark brown
  eCtx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
  eCtx.strokeStyle = '#000';
  eCtx.strokeRect(0,0,TILE_SIZE, TILE_SIZE);
  eCtx.fillStyle = '#000';
  eCtx.fillRect(4,4,4,4);
  eCtx.fillRect(24,4,4,4);
  eCtx.fillRect(4,24,4,4);
  eCtx.fillRect(24,24,4,4);
  cache['empty'] = empty.c;

  // --- Question Block ---
  const qblock = getCanvas(TILE_SIZE, TILE_SIZE);
  const qCtx = qblock.ctx;
  qCtx.fillStyle = COLORS.question;
  qCtx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
  qCtx.fillStyle = '#000'; // ?
  qCtx.font = 'bold 20px monospace';
  qCtx.fillText('?', 10, 24);
  qCtx.strokeStyle = '#b45309';
  qCtx.strokeRect(2,2,28,28);
  // Blinking dots
  qCtx.fillStyle = '#b45309';
  qCtx.fillRect(2,2,4,4);
  qCtx.fillRect(26,2,4,4);
  qCtx.fillRect(2,26,4,4);
  qCtx.fillRect(26,26,4,4);
  cache['question'] = qblock.c;

  // --- Goomba (Snowman) ---
  const goomba = getCanvas(TILE_SIZE, TILE_SIZE);
  const goCtx = goomba.ctx;
  goCtx.fillStyle = '#fff';
  goCtx.beginPath();
  goCtx.arc(16, 22, 10, 0, Math.PI * 2); // Bottom
  goCtx.fill();
  goCtx.beginPath();
  goCtx.arc(16, 12, 8, 0, Math.PI * 2); // Head
  goCtx.fill();
  goCtx.fillStyle = '#000'; // Eyes
  goCtx.fillRect(12, 10, 2, 2);
  goCtx.fillRect(18, 10, 2, 2);
  goCtx.fillStyle = 'orange'; // Nose
  goCtx.fillRect(15, 13, 2, 2);
  cache['goomba'] = goomba.c;

  // --- Spike (Icicle) ---
  const spike = getCanvas(TILE_SIZE, TILE_SIZE);
  const sCtx = spike.ctx;
  sCtx.fillStyle = COLORS.spike;
  sCtx.beginPath();
  sCtx.moveTo(0, TILE_SIZE);
  sCtx.lineTo(TILE_SIZE/2, 0);
  sCtx.lineTo(TILE_SIZE, TILE_SIZE);
  sCtx.fill();
  // Shine
  sCtx.fillStyle = '#fff';
  sCtx.beginPath();
  sCtx.moveTo(10, TILE_SIZE);
  sCtx.lineTo(TILE_SIZE/2, 4);
  sCtx.lineTo(14, TILE_SIZE);
  sCtx.fill();
  cache['spike'] = spike.c;

  // --- Coin ---
  const coin = getCanvas(TILE_SIZE, TILE_SIZE);
  const cCtx = coin.ctx;
  cCtx.fillStyle = COLORS.coin;
  cCtx.beginPath();
  cCtx.arc(16, 16, 10, 0, Math.PI*2);
  cCtx.fill();
  cCtx.strokeStyle = '#b45309';
  cCtx.lineWidth = 2;
  cCtx.stroke();
  cCtx.fillStyle = '#b45309';
  cCtx.font = 'bold 16px monospace';
  cCtx.fillText('$', 11, 21);
  cache['coin'] = coin.c;

  // --- Heart (Life) ---
  const heart = getCanvas(TILE_SIZE, TILE_SIZE);
  const hCtx = heart.ctx;
  hCtx.fillStyle = '#ef4444';
  hCtx.strokeStyle = '#7f1d1d'; // Dark red border
  hCtx.lineWidth = 2;
  hCtx.beginPath();
  hCtx.moveTo(16, 28);
  hCtx.quadraticCurveTo(4, 20, 4, 10);
  hCtx.quadraticCurveTo(4, 4, 10, 4);
  hCtx.quadraticCurveTo(16, 4, 16, 10);
  hCtx.quadraticCurveTo(16, 4, 22, 4);
  hCtx.quadraticCurveTo(28, 4, 28, 10);
  hCtx.quadraticCurveTo(28, 20, 16, 28);
  hCtx.fill();
  hCtx.fillStyle = '#fff';
  hCtx.beginPath();
  hCtx.arc(10, 10, 2, 0, Math.PI*2);
  hCtx.fill();
  cache['heart'] = heart.c;

  // --- SPECIAL GIFTS ---

  // Sock
  const sock = getCanvas(TILE_SIZE, TILE_SIZE);
  const skCtx = sock.ctx;
  skCtx.fillStyle = '#E70012'; // Red
  skCtx.beginPath();
  skCtx.moveTo(10, 4);
  skCtx.lineTo(22, 4);
  skCtx.lineTo(22, 20);
  skCtx.quadraticCurveTo(22, 28, 14, 28);
  skCtx.lineTo(6, 28);
  skCtx.quadraticCurveTo(6, 20, 10, 20);
  skCtx.lineTo(10, 4);
  skCtx.fill();
  skCtx.fillStyle = '#fff'; // White trim
  skCtx.fillRect(8, 2, 16, 6);
  cache['sock'] = sock.c;

  // Present Box
  const present = getCanvas(TILE_SIZE, TILE_SIZE);
  const pCtx = present.ctx;
  pCtx.fillStyle = '#166534'; // Green Box
  pCtx.fillRect(6, 10, 20, 18);
  pCtx.fillStyle = '#E70012'; // Red Ribbon
  pCtx.fillRect(14, 10, 4, 18); // Vertical
  pCtx.fillRect(6, 16, 20, 4); // Horizontal
  // Bow
  pCtx.beginPath();
  pCtx.arc(12, 10, 4, 0, Math.PI*2);
  pCtx.arc(20, 10, 4, 0, Math.PI*2);
  pCtx.fill();
  cache['present'] = present.c;


  // --- BACKGROUND SPRITES ---

  // Christmas Tree
  const treeW = 48;
  const treeH = 80;
  const tree = getCanvas(treeW, treeH);
  const tCtx = tree.ctx;
  
  // Trunk
  tCtx.fillStyle = '#5D4037';
  tCtx.fillRect(treeW/2 - 4, treeH - 10, 8, 10);
  
  // Leaves (Triangles)
  tCtx.fillStyle = '#166534';
  const drawTri = (y: number, w: number) => {
      tCtx.beginPath();
      tCtx.moveTo(treeW/2, y);
      tCtx.lineTo(treeW/2 - w/2, y + 20);
      tCtx.lineTo(treeW/2 + w/2, y + 20);
      tCtx.fill();
  };
  
  drawTri(treeH - 30, 40); // Bottom
  drawTri(treeH - 45, 30); // Middle
  drawTri(treeH - 60, 20); // Top

  // Ornaments
  const colors = ['#E70012', '#fbbf24', '#3b82f6'];
  for(let i=0; i<6; i++) {
      tCtx.fillStyle = colors[i % colors.length];
      const ox = 10 + Math.random() * 28;
      const oy = 20 + Math.random() * 40;
      tCtx.beginPath();
      tCtx.arc(ox, oy, 2, 0, Math.PI*2);
      tCtx.fill();
  }

  // Star
  tCtx.fillStyle = '#fbbf24';
  tCtx.beginPath();
  tCtx.arc(treeW/2, 15, 4, 0, Math.PI*2);
  tCtx.fill();
  
  cache['tree'] = tree.c;

  // Mountain
  const mtnW = 160;
  const mtnH = 100;
  const mountain = getCanvas(mtnW, mtnH);
  const mCtx = mountain.ctx;
  
  // Green Body
  mCtx.fillStyle = COLORS.bg.mountain;
  mCtx.beginPath();
  mCtx.moveTo(mtnW/2, 10);
  mCtx.lineTo(0, mtnH);
  mCtx.lineTo(mtnW, mtnH);
  mCtx.fill();
  
  // Snow Cap
  mCtx.fillStyle = COLORS.bg.mountainSnow;
  mCtx.beginPath();
  mCtx.moveTo(mtnW/2, 10);
  mCtx.lineTo(mtnW/2 - 20, 45);
  mCtx.lineTo(mtnW/2 - 10, 40);
  mCtx.lineTo(mtnW/2, 50);
  mCtx.lineTo(mtnW/2 + 10, 40);
  mCtx.lineTo(mtnW/2 + 20, 45);
  mCtx.fill();
  
  // Outline (Pixel style)
  mCtx.strokeStyle = '#000';
  mCtx.lineWidth = 2;
  mCtx.beginPath();
  mCtx.moveTo(mtnW/2, 10);
  mCtx.lineTo(0, mtnH);
  mCtx.lineTo(mtnW, mtnH);
  mCtx.lineTo(mtnW/2, 10);
  mCtx.stroke();
  
  cache['mountain'] = mountain.c;

  // Cloud
  const cldW = 64;
  const cldH = 32;
  const cloud = getCanvas(cldW, cldH);
  const clCtx = cloud.ctx;
  clCtx.fillStyle = COLORS.bg.cloud;
  clCtx.beginPath();
  clCtx.arc(20, 20, 12, 0, Math.PI*2);
  clCtx.arc(32, 16, 14, 0, Math.PI*2);
  clCtx.arc(44, 20, 12, 0, Math.PI*2);
  clCtx.fill();
  cache['cloud'] = cloud.c;

  // Bush
  const bushW = 64;
  const bushH = 32;
  const bush = getCanvas(bushW, bushH);
  const buCtx = bush.ctx;
  buCtx.fillStyle = COLORS.bg.bush;
  buCtx.beginPath();
  buCtx.arc(16, 20, 12, 0, Math.PI*2);
  buCtx.arc(32, 16, 14, 0, Math.PI*2);
  buCtx.arc(48, 20, 12, 0, Math.PI*2);
  buCtx.fill();
  
  // Snow on Bush
  buCtx.fillStyle = '#fff';
  buCtx.beginPath();
  buCtx.arc(16, 16, 4, 0, Math.PI*2);
  buCtx.arc(32, 12, 5, 0, Math.PI*2);
  buCtx.arc(48, 16, 4, 0, Math.PI*2);
  buCtx.fill();
  
  // Base trim
  buCtx.fillStyle = COLORS.bg.bush;
  buCtx.fillRect(4, 20, 56, 12);
  
  cache['bush'] = bush.c;

  return cache;
};
