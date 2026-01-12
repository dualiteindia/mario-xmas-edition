export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Rect extends Point, Size {}

export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jump: boolean;
  run: boolean;
  pause: boolean;
}

export interface BlockAnimation {
  x: number; // Grid X
  y: number; // Grid Y
  offsetY: number; // Pixel offset
  velY: number; // Velocity of the bounce
  active: boolean;
  originalTile: number;
}
