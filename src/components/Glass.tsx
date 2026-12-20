import { useEffect, useRef, useState, type ButtonHTMLAttributes, type PointerEvent, type ReactNode, type RefObject } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';
import {
  createLayer,
  disposeLayer,
  initLayer,
  releaseLayer,
  resizeLayer,
  setPointer,
  setReduced,
  setTilt,
  type GlassLayer,
} from '../lib/glass';

/** Max tilt while the cursor is at a panel edge (degrees). */
const TILT_DEG = 5;

/**
 * Wire a glass element to the Liquid Glass engine:
 *  - a transparent WebGL canvas renders caustics / cursor sheen / edge fringes,
 *    initialized only while the element is in (or near) the viewport and
 *    released when it scrolls away (WebGL context budget);
 *  - pointer position is written to --gx/--gy/--gactive custom properties so
 *    the CSS material's gradient sheen follows the cursor with zero re-renders;
 *  - optional spring tilt (pointer devices only, off for reduced motion).
 */
function useGlass<T extends HTMLElement>(
  ref: RefObject<T | null>,
  opts: { tilt?: boolean } = {},
) {
  const layerRef = useRef<GlassLayer | null>(null);
  const reduced = useReducedMotion() ?? false;
  const [coarse] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches,
  );
  const rotX = useMotionValue(0);
  const rotY = useMotionValue(0);
  const springX = useSpring(rotX, { stiffness: 240, damping: 28 });
  const springY = useSpring(rotY, { stiffness: 240, damping: 28 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.className = 'glass-caustics';
    el.appendChild(canvas);

    const layer = createLayer(canvas);
    layerRef.current = layer;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          layer.visible = entry.isIntersecting;
          if (entry.isIntersecting) initLayer(layer);
          else releaseLayer(layer);
        }
      },
      { rootMargin: '150px' },
    );
    io.observe(el);

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        resizeLayer(layer, width, height);
      }
    });
    ro.observe(el);

    return () => {
      io.disconnect();
      ro.disconnect();
      disposeLayer(layer);
      canvas.remove();
      layerRef.current = null;
    };
  }, [ref]);

  useEffect(() => {
    const layer = layerRef.current;
    if (layer) setReduced(layer, reduced);
  }, [reduced, layerRef]);

  const handlePointerMove = (e: PointerEvent<T>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    // CSS custom props: the material's gradient sheen follows the cursor.
    el.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
    el.style.setProperty('--gactive', '1');
    const layer = layerRef.current;
    if (layer) setPointer(layer, x, y, 1);
    if (opts.tilt && !coarse && !reduced && layer) {
      const nx = (x - 0.5) * 2;
      const ny = (y - 0.5) * 2;
      rotY.set(nx * TILT_DEG);
      rotX.set(-ny * TILT_DEG);
      setTilt(layer, nx, ny);
    }
  };

  const handlePointerLeave = () => {
    const el = ref.current;
    if (el) el.style.setProperty('--gactive', '0');
    const layer = layerRef.current;
    if (layer) {
      setPointer(layer, 0.5, 0.5, 0);
      setTilt(layer, 0, 0);
    }
    if (opts.tilt) {
      rotX.set(0);
      rotY.set(0);
    }
  };

  return { handlePointerMove, handlePointerLeave, springX, springY };
}

interface GlassPanelProps {
  children: ReactNode;
  /** Extra classes (layout, sizing) — glass material + `relative` are added. */
  className?: string;
  /** 'panel' = .glass, 'strong' = .glass-strong (nav pill idiom). */
  variant?: 'panel' | 'strong';
  /** Spring tilt toward the cursor. Disable for always-visible chrome (nav). */
  tilt?: boolean;
}

/**
 * Interactive Liquid Glass surface. The CSS material (frost, rims, shadows)
 * comes from .glass/.glass-strong; the WebGL layer adds drifting caustics,
 * a cursor-following sheen, tilt-driven specular and chromatic edge fringes.
 */
export function GlassPanel({ children, className, variant = 'panel', tilt = true }: GlassPanelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { handlePointerMove, handlePointerLeave, springX, springY } = useGlass(ref, { tilt });

  return (
    <motion.div
      ref={ref}
      className={variant === 'strong' ? `glass-strong relative ${className ?? ''}` : `glass relative ${className ?? ''}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={tilt ? { rotateX: springX, rotateY: springY, transformPerspective: 900 } : undefined}
    >
      {children}
    </motion.div>
  );
}

interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

/**
 * Liquid Glass button: same material as .glass-btn, but the sheen follows the
 * cursor and caustics drift inside. No tilt — buttons shouldn't rotate;
 * the CSS :hover brightening remains as the no-JS fallback.
 */
export function GlassButton({ children, className, ...rest }: GlassButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const { handlePointerMove, handlePointerLeave } = useGlass(ref, { tilt: false });

  return (
    <button
      ref={ref}
      className={`glass-btn relative ${className ?? ''}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...rest}
    >
      {children}
    </button>
  );
}