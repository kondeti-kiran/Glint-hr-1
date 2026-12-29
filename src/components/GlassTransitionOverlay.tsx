import { useEffect, useRef, useState } from 'react';
import { playGlassBounce, playGlassShatter } from '../utils/glassAudio';

interface GlassTransitionOverlayProps {
  transitionKey: number;
  targetLabel: string;
  sidebarExpanded?: boolean;
  onComplete: () => void;
}

interface GlassShard {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  tumble: number;
  vTumble: number;
  tint: 'mint' | 'purple' | 'crystal';
  points: { rx: number; ry: number }[];
  alpha: number;
}

interface SparkleMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  tint: string;
}

interface FloorRipple {
  x: number;
  y: number;
  bornAt: number;
  color: string;
}

const DURATION_MS = 1240;
const SHATTER_AT_MS = 730;

function createShardPolygon(size: number): { rx: number; ry: number }[] {
  const count = Math.random() > 0.45 ? 3 : 4;
  const pts: { rx: number; ry: number }[] = [];
  for (let i = 0; i < count; i++) {
    const baseAngle = (i / count) * Math.PI * 2;
    const jitterAngle = baseAngle + (Math.random() - 0.5) * 0.55;
    const r = size * (0.62 + Math.random() * 0.55);
    pts.push({
      rx: Math.cos(jitterAngle) * r,
      ry: Math.sin(jitterAngle) * r,
    });
  }
  return pts;
}

export function GlassTransitionOverlay({
  transitionKey,
  targetLabel,
  sidebarExpanded = false,
  onComplete,
}: GlassTransitionOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const [labelVisible, setLabelVisible] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      const timer = window.setTimeout(() => onCompleteRef.current(), 30);
      return () => window.clearTimeout(timer);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let bounce1Played = false;
    let bounce2Played = false;
    let shatterPlayed = false;
    let shardsInitialized = false;
    let completed = false;

    const shards: GlassShard[] = [];
    const motes: SparkleMote[] = [];
    const ripples: FloorRipple[] = [];

    const resize = () => {
      const parent = canvas.parentElement;
      const width = parent ? parent.clientWidth : window.innerWidth;
      const height = parent ? parent.clientHeight : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { width, height };
    };

    let dims = resize();
    const handleResize = () => {
      dims = resize();
    };
    window.addEventListener('resize', handleResize);

    const startTime = performance.now();
    setLabelVisible(true);

    const initShards = (cx: number, cy: number) => {
      shardsInitialized = true;
      const tints: GlassShard['tint'][] = ['mint', 'purple', 'crystal'];
      const shardCount = 44;

      for (let i = 0; i < shardCount; i++) {
        const angle = (i / shardCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const speed = 2.8 + Math.random() * 7.8;
        const size = 7 + Math.random() * 17;
        shards.push({
          x: cx + Math.cos(angle) * (Math.random() * 16),
          y: cy + Math.sin(angle) * (Math.random() * 16),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          size,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.22,
          tumble: Math.random() * Math.PI * 2,
          vTumble: 0.08 + Math.random() * 0.16,
          tint: tints[i % tints.length],
          points: createShardPolygon(size),
          alpha: 0.95,
        });
      }

      for (let i = 0; i < 28; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.2 + Math.random() * 9.2;
        motes.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 1.1 + Math.random() * 2.2,
          phase: Math.random() * Math.PI * 2,
          tint: i % 2 === 0 ? '#6ee7b7' : '#c4b5fd',
        });
      }
    };

    const drawGlassSphere = (
      cx: number,
      cy: number,
      radius: number,
      scaleX: number,
      scaleY: number,
      alpha: number,
      chargeProgress: number
    ) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy);
      ctx.scale(scaleX, scaleY);

      // Outer purple + mint halo glow
      const halo = ctx.createRadialGradient(0, 0, radius * 0.55, 0, 0, radius * 1.95);
      halo.addColorStop(0, `rgba(167, 139, 250, ${0.22 + chargeProgress * 0.28})`);
      halo.addColorStop(0.55, `rgba(110, 231, 183, ${0.14 + chargeProgress * 0.18})`);
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.95, 0, Math.PI * 2);
      ctx.fill();

      // Main 3D glass sphere body
      const bodyGrad = ctx.createRadialGradient(
        -radius * 0.34,
        -radius * 0.36,
        radius * 0.08,
        0,
        0,
        radius
      );
      bodyGrad.addColorStop(0, 'rgba(245, 255, 250, 0.9)');
      bodyGrad.addColorStop(0.22, 'rgba(196, 181, 253, 0.42)');
      bodyGrad.addColorStop(0.62, 'rgba(16, 48, 36, 0.48)');
      bodyGrad.addColorStop(0.88, 'rgba(139, 92, 246, 0.44)');
      bodyGrad.addColorStop(1, 'rgba(110, 231, 183, 0.72)');

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();

      // Dual rim stroke (purple top-left, mint bottom-right)
      const rimGrad = ctx.createLinearGradient(-radius, -radius, radius, radius);
      rimGrad.addColorStop(0, 'rgba(196, 181, 253, 0.92)');
      rimGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.55)');
      rimGrad.addColorStop(1, 'rgba(110, 231, 183, 0.92)');
      ctx.strokeStyle = rimGrad;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Internal caustic arc
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.78, Math.PI * 0.12, Math.PI * 0.78);
      ctx.strokeStyle = 'rgba(110, 231, 183, 0.48)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();

      // Glossy specular highlight ellipse
      ctx.save();
      ctx.translate(-radius * 0.33, -radius * 0.35);
      ctx.rotate(-Math.PI / 5);
      const specGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, radius * 0.36);
      specGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      specGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = specGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 0.34, radius * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Subtle internal fracture lines right before shatter
      if (chargeProgress > 0.35) {
        const crackAlpha = (chargeProgress - 0.35) * 1.1;
        ctx.strokeStyle = `rgba(236, 253, 245, ${Math.min(0.85, crackAlpha)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-radius * 0.1, -radius * 0.15);
        ctx.lineTo(radius * 0.35, -radius * 0.42);
        ctx.moveTo(-radius * 0.1, -radius * 0.15);
        ctx.lineTo(-radius * 0.48, radius * 0.25);
        ctx.moveTo(-radius * 0.1, -radius * 0.15);
        ctx.lineTo(radius * 0.28, radius * 0.44);
        ctx.stroke();
      }

      ctx.restore();
    };

    const render = (now: number) => {
      const elapsed = now - startTime;
      const { width, height } = dims;
      const centerX = width / 2;
      const centerY = height / 2;
      const floorY = centerY + 76;
      const baseRadius = 40;

      ctx.clearRect(0, 0, width, height);

      // Draw floor ripples from bounces
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        const age = now - rp.bornAt;
        if (age > 420) {
          ripples.splice(i, 1);
          continue;
        }
        const p = age / 420;
        ctx.save();
        ctx.globalAlpha = (1 - p) * 0.55;
        ctx.strokeStyle = rp.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, 26 + p * 74, 7 + p * 18, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (elapsed < SHATTER_AT_MS) {
        // Stages 1 & 2: Appear + 2 realistic gravity bounces -> rebound to center
        let ballY = centerY - 12;
        let scaleX = 1;
        let scaleY = 1;
        let alpha = 1;
        let charge = 0;

        if (elapsed < 140) {
          // Stage 1: Glass ball appears at upper-center
          const p = elapsed / 140;
          const ease = 1 - Math.pow(1 - p, 3);
          ballY = centerY - 96;
          scaleX = 0.35 + 0.65 * ease;
          scaleY = 0.35 + 0.65 * ease;
          alpha = ease;
        } else if (elapsed < 320) {
          // First drop to floor
          const p = (elapsed - 140) / 180;
          const drop = p * p;
          ballY = centerY - 96 + drop * (floorY - (centerY - 96) - baseRadius);
          if (p > 0.88) {
            const sq = (p - 0.88) / 0.12;
            scaleX = 1 + sq * 0.16;
            scaleY = 1 - sq * 0.16;
          }
        } else if (elapsed < 570) {
          // Bounce 1 -> Peak -> Bounce 2
          if (!bounce1Played) {
            bounce1Played = true;
            playGlassBounce(1);
            ripples.push({ x: centerX, y: floorY + 2, bornAt: now, color: '#6ee7b7' });
          }
          const p = (elapsed - 320) / 250; // 0..1 parabola
          const arc = 4 * p * (1 - p);
          const groundBallY = floorY - baseRadius;
          ballY = groundBallY - arc * 108;

          if (p < 0.14) {
            const sq = 1 - p / 0.14;
            scaleX = 1 + sq * 0.15;
            scaleY = 1 - sq * 0.15;
          } else if (p > 0.88) {
            const sq = (p - 0.88) / 0.12;
            scaleX = 1 + sq * 0.1;
            scaleY = 1 - sq * 0.1;
          }
        } else {
          // Bounce 2 -> Rebound to center & charge for shatter
          if (!bounce2Played) {
            bounce2Played = true;
            playGlassBounce(0.7);
            ripples.push({ x: centerX, y: floorY + 2, bornAt: now, color: '#c4b5fd' });
          }
          const p = (elapsed - 570) / (SHATTER_AT_MS - 570);
          const easeOut = 1 - Math.pow(1 - p, 2);
          const groundBallY = floorY - baseRadius;
          ballY = groundBallY - easeOut * (groundBallY - (centerY - 12));
          charge = p;

          if (p < 0.2) {
            const sq = 1 - p / 0.2;
            scaleX = 1 + sq * 0.1;
            scaleY = 1 - sq * 0.1;
          }
        }

        // Ground shadow reflecting ball height
        const heightRatio = Math.max(0, Math.min(1, (floorY - baseRadius - ballY) / 140));
        ctx.save();
        ctx.globalAlpha = (1 - heightRatio * 0.65) * 0.42 * alpha;
        ctx.fillStyle = '#020604';
        ctx.beginPath();
        ctx.ellipse(
          centerX,
          floorY + 3,
          baseRadius * (1.05 - heightRatio * 0.4),
          8 - heightRatio * 3,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.restore();

        drawGlassSphere(centerX, ballY, baseRadius, scaleX, scaleY, alpha, charge);
      } else {
        // Stage 3: Glass breaks into sparkling purple & mint-green shards
        const shatterElapsed = elapsed - SHATTER_AT_MS;
        const shatterProgress = Math.min(1, shatterElapsed / (DURATION_MS - SHATTER_AT_MS));
        const burstY = centerY - 12;

        if (!shatterPlayed) {
          shatterPlayed = true;
          playGlassShatter();
        }
        if (!shardsInitialized) {
          initShards(centerX, burstY);
        }

        // Expanding luminous shatter shockwave
        if (shatterProgress < 0.72) {
          const ringP = shatterProgress / 0.72;
          const ringRadius = baseRadius * 0.6 + ringP * 195;
          ctx.save();
          ctx.globalAlpha = (1 - ringP) * 0.7;
          const ringGrad = ctx.createLinearGradient(
            centerX - ringRadius,
            burstY - ringRadius,
            centerX + ringRadius,
            burstY + ringRadius
          );
          ringGrad.addColorStop(0, '#c4b5fd');
          ringGrad.addColorStop(0.5, '#ffffff');
          ringGrad.addColorStop(1, '#6ee7b7');
          ctx.strokeStyle = ringGrad;
          ctx.lineWidth = 2.5 * (1 - ringP * 0.6);
          ctx.beginPath();
          ctx.arc(centerX, burstY, ringRadius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Central prism flash
        if (shatterProgress < 0.28) {
          const flashAlpha = (1 - shatterProgress / 0.28) * 0.75;
          const flashGrad = ctx.createRadialGradient(centerX, burstY, 2, centerX, burstY, 95);
          flashGrad.addColorStop(0, `rgba(255, 255, 255, ${flashAlpha})`);
          flashGrad.addColorStop(0.45, `rgba(196, 181, 253, ${flashAlpha * 0.55})`);
          flashGrad.addColorStop(1, 'rgba(110, 231, 183, 0)');
          ctx.fillStyle = flashGrad;
          ctx.beginPath();
          ctx.arc(centerX, burstY, 95, 0, Math.PI * 2);
          ctx.fill();
        }

        // Update & render tumbling glass shards
        const fadeFactor =
          shatterProgress > 0.52 ? 1 - (shatterProgress - 0.52) / 0.48 : 1;

        for (const shard of shards) {
          shard.x += shard.vx;
          shard.y += shard.vy;
          shard.vy += 0.14; // gentle gravity
          shard.vx *= 0.985;
          shard.rotation += shard.vRot;
          shard.tumble += shard.vTumble;

          const tumbleScale = Math.max(0.22, Math.abs(Math.cos(shard.tumble)));
          const shardAlpha = Math.max(0, shard.alpha * fadeFactor);
          if (shardAlpha <= 0.01) continue;

          ctx.save();
          ctx.translate(shard.x, shard.y);
          ctx.rotate(shard.rotation);
          ctx.scale(1, tumbleScale);
          ctx.globalAlpha = shardAlpha;

          ctx.beginPath();
          shard.points.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.rx, pt.ry);
            else ctx.lineTo(pt.rx, pt.ry);
          });
          ctx.closePath();

          if (shard.tint === 'mint') {
            ctx.fillStyle = 'rgba(110, 231, 183, 0.34)';
            ctx.strokeStyle = 'rgba(167, 243, 208, 0.92)';
          } else if (shard.tint === 'purple') {
            ctx.fillStyle = 'rgba(167, 139, 250, 0.34)';
            ctx.strokeStyle = 'rgba(221, 214, 254, 0.92)';
          } else {
            ctx.fillStyle = 'rgba(236, 253, 245, 0.36)';
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
          }

          ctx.fill();
          ctx.lineWidth = 1.25;
          ctx.stroke();
          ctx.restore();
        }

        // Sparkling light motes
        for (const mote of motes) {
          mote.x += mote.vx;
          mote.y += mote.vy;
          mote.vx *= 0.96;
          mote.vy *= 0.96;
          const twinkle = 0.55 + 0.45 * Math.sin(elapsed * 0.025 + mote.phase);
          const alpha = Math.max(0, twinkle * fadeFactor);
          if (alpha <= 0.02) continue;

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = mote.tint;
          ctx.beginPath();
          ctx.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (elapsed < DURATION_MS) {
        rafId = window.requestAnimationFrame(render);
      } else if (!completed) {
        completed = true;
        onCompleteRef.current();
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [transitionKey]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Opening ${targetLabel}`}
      className={`fixed inset-0 ${
        sidebarExpanded ? 'lg:left-[284px]' : 'lg:left-[112px]'
      } z-30 flex items-center justify-center bg-[#030906]/58 backdrop-blur-md pointer-events-auto select-none`}
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
      <div
        className={`relative z-10 mt-44 text-[13px] font-medium tracking-wide text-[#d1fae5]/85 transition-opacity duration-200 ${
          labelVisible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        Opening {targetLabel}
      </div>
    </div>
  );
}
