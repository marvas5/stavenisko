import type { ProjectDef, MilestoneDef } from './projects';
import type { ProjectId } from './state';

export interface SceneOptions {
  progress: number;
  maxTaps: number;
  reducedMotion: boolean;
  confetti?: boolean;
}

export class CanvasScene {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private project: ProjectDef | null = null;
  private milestoneIndex = 0;
  private animFrame = 0;
  private particles: { x: number; y: number; vx: number; vy: number; color: string; life: number }[] = [];
  private rafId = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D not supported');
    this.ctx = ctx;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize(): void {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth;
    const h = Math.min(parent.clientHeight, 320);
    this.canvas.width = w * devicePixelRatio;
    this.canvas.height = h * devicePixelRatio;
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    this.ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  }

  setProject(project: ProjectDef, milestoneIndex: number): void {
    this.project = project;
    this.milestoneIndex = milestoneIndex;
  }

  spawnConfetti(reducedMotion: boolean): void {
    if (reducedMotion) return;
    const w = this.canvas.width / devicePixelRatio;
    const h = this.canvas.height / devicePixelRatio;
    const colors = ['#f1c40f', '#e74c3c', '#3498db', '#2ecc71', '#9b59b6'];
    for (let i = 0; i < 40; i++) {
      this.particles.push({
        x: w / 2,
        y: h / 3,
        vx: (Math.random() - 0.5) * 8,
        vy: Math.random() * -10 - 2,
        color: colors[i % colors.length],
        life: 60 + Math.random() * 40,
      });
    }
  }

  draw(options: SceneOptions): void {
    cancelAnimationFrame(this.rafId);
    const drawOnce = () => {
      this.animFrame++;
      this.render(options);
      if (this.particles.length > 0 || options.confetti) {
        this.rafId = requestAnimationFrame(drawOnce);
      }
    };
    drawOnce();
  }

  private render(options: SceneOptions): void {
    const w = this.canvas.width / devicePixelRatio;
    const h = this.canvas.height / devicePixelRatio;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, w, h);

    const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.55);
    skyGrad.addColorStop(0, '#87ceeb');
    skyGrad.addColorStop(1, '#b8e0f0');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h * 0.55);

    const groundY = h * 0.55;
    ctx.fillStyle = '#8B6914';
    ctx.fillRect(0, groundY, w, h - groundY);
    ctx.fillStyle = '#6B8E23';
    ctx.fillRect(0, groundY, w, 12);

    if (!this.project) return;

    const accent = this.project.accentColor;
    const progress = options.maxTaps > 0 ? options.progress / options.maxTaps : 0;

    this.drawProjectStructure(ctx, this.project.id, this.milestoneIndex, progress, groundY, w, h, accent);

    const barW = w * 0.8;
    const barX = (w - barW) / 2;
    const barY = h - 28;
    ctx.fillStyle = '#ddd';
    roundRect(ctx, barX, barY, barW, 16, 8);
    ctx.fill();
    ctx.fillStyle = accent;
    roundRect(ctx, barX, barY, barW * Math.min(1, progress), 16, 8);
    ctx.fill();

    if (!options.reducedMotion) {
      for (let i = 1; i <= 4; i++) {
        const starX = barX + (barW * i) / 4 - 8;
        if (progress >= i / 4) {
          ctx.font = '16px sans-serif';
          ctx.fillText('⭐', starX, barY - 4);
        }
      }
    }

    this.updateParticles(w, h, options.reducedMotion);
  }

  private drawProjectStructure(
    ctx: CanvasRenderingContext2D,
    projectId: ProjectId,
    milestoneIndex: number,
    progress: number,
    groundY: number,
    w: number,
    h: number,
    accent: string
  ): void {
    const cx = w * 0.5;
    const bob = Math.sin(this.animFrame * 0.08) * 3;

    if (projectId === 'building') {
      if (milestoneIndex >= 0) {
        ctx.fillStyle = '#555';
        for (let i = 0; i < 3; i++) {
          const rx = cx - 80 + i * 50;
          const size = 20 + progress * 15;
          if (milestoneIndex === 0) {
            ctx.beginPath();
            ctx.arc(rx, groundY - size / 2, size / 2, 0, Math.PI * 2);
            ctx.fillStyle = '#888';
            ctx.fill();
          }
        }
      }
      if (milestoneIndex >= 1) {
        ctx.fillStyle = '#4a3728';
        const holeW = 40 + progress * 30;
        ctx.fillRect(cx - holeW / 2, groundY - 10, holeW, 15 + progress * 25);
      }
      if (milestoneIndex >= 2) {
        const wallH = 30 + progress * 80;
        ctx.fillStyle = accent;
        ctx.fillRect(cx - 50, groundY - wallH, 100, wallH);
        ctx.fillStyle = '#c0392b';
        for (let row = 0; row < Math.floor(wallH / 15); row++) {
          for (let col = 0; col < 5; col++) {
            ctx.strokeRect(cx - 48 + col * 20 + (row % 2) * 10, groundY - wallH + row * 15, 18, 12);
          }
        }
      }
      this.drawVehicle(ctx, cx + 60, groundY - 20 + bob, '#f39c12');
    }

    if (projectId === 'highway') {
      const roadY = groundY - 5;
      ctx.fillStyle = '#555';
      ctx.fillRect(0, roadY, w, 30);
      if (milestoneIndex >= 1) {
        ctx.fillStyle = '#aaa';
        ctx.fillRect(0, roadY + 5, w * progress, 20);
      }
      if (milestoneIndex >= 2) {
        ctx.fillStyle = '#333';
        ctx.fillRect(0, roadY + 5, w * progress, 20);
        ctx.strokeStyle = '#fff';
        ctx.setLineDash([15, 15]);
        ctx.beginPath();
        ctx.moveTo(0, roadY + 15);
        ctx.lineTo(w * progress, roadY + 15);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      this.drawVehicle(ctx, cx - 80 + progress * 100, roadY - 25 + bob, '#3498db');
    }

    if (projectId === 'metro') {
      const tunnelY = groundY - 40;
      ctx.fillStyle = '#444';
      ctx.beginPath();
      ctx.arc(cx, tunnelY, 60 + progress * 20, Math.PI, 0);
      ctx.fill();
      if (milestoneIndex >= 1) {
        ctx.strokeStyle = '#888';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - 50, tunnelY + 10);
        ctx.lineTo(cx + 50, tunnelY + 10);
        ctx.stroke();
      }
      if (milestoneIndex >= 2) {
        ctx.fillStyle = accent;
        ctx.fillRect(cx - 30, tunnelY - 50, 60, 40);
        ctx.fillStyle = '#fff';
        ctx.font = '20px sans-serif';
        ctx.fillText('M', cx - 8, tunnelY - 22);
      }
      this.drawVehicle(ctx, cx + 70, groundY - 30 + bob, '#9b59b6');
    }
  }

  private drawVehicle(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    color: string
  ): void {
    ctx.fillStyle = color;
    ctx.fillRect(x - 25, y - 15, 50, 20);
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(x - 12, y + 8, 8, 0, Math.PI * 2);
    ctx.arc(x + 12, y + 8, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  private updateParticles(w: number, h: number, reducedMotion: boolean): void {
    if (reducedMotion) {
      this.particles = [];
      return;
    }
    const ctx = this.ctx;
    this.particles = this.particles.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.25;
      p.life--;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, 6, 6);
      return p.life > 0 && p.y < h;
    });
  }

  clearParticles(): void {
    this.particles = [];
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  if (w <= 0) return;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
