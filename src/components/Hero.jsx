import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useMotionValue,
  useSpring,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowRight, Download } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const BIG_WORD = 'PORTFOLIO';

// Soft blue -> cyan tint across the big letters (solid colours = cheap to render)
const bigLetterColor = (i) => {
  const t = i / (BIG_WORD.length - 1);
  const from = [191, 219, 254];
  const to = [165, 243, 252];
  const c = from.map((f, k) => Math.round(f + (to[k] - f) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
};

export default function Hero() {
  const { t } = useLanguage();
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef(null);
  const roles = t.hero.roles || [];
  const [roleIndex, setRoleIndex] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);

  useEffect(() => {
    if (roles.length < 2) return undefined;
    const timer = setInterval(() => setRoleIndex((i) => (i + 1) % roles.length), 2600);
    return () => clearInterval(timer);
  }, [roles.length]);

  /* ---- Interactive 3D Parallax: mouse + touch drag + mobile tilt + scroll ---- */
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 90, damping: 18, mass: 0.5 });
  const smoothY = useSpring(pointerY, { stiffness: 90, damping: 18, mass: 0.5 });

  const textX = useTransform(smoothX, (v) => v * -34);
  const textY = useTransform(smoothY, (v) => v * -16);
  const personX = useTransform(smoothX, (v) => v * 16);
  const personY = useTransform(smoothY, (v) => v * 8);
  const glowX = useTransform(smoothX, (v) => v * 40);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const textScrollY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : 140]);
  const personScrollY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : 50]);

  // Passive device tilt parallax (works out of the box on Android without prompt)
  useEffect(() => {
    if (reduceMotion || typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      return undefined;
    }
    const onOrientation = (e) => {
      if (e.gamma == null || e.beta == null) return;
      const nx = Math.max(-0.5, Math.min(0.5, e.gamma / 45));
      const ny = Math.max(-0.5, Math.min(0.5, (e.beta - 45) / 60));
      pointerX.set(nx);
      pointerY.set(ny);
    };
    window.addEventListener('deviceorientation', onOrientation, { passive: true });
    return () => window.removeEventListener('deviceorientation', onOrientation);
  }, [pointerX, pointerY, reduceMotion]);

  const resetTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const updatePointer = (e) => {
    if (reduceMotion) return;
    const nx = Math.max(-0.5, Math.min(0.5, e.clientX / window.innerWidth - 0.5));
    const ny = Math.max(-0.5, Math.min(0.5, e.clientY / window.innerHeight - 0.5));
    pointerX.set(nx);
    pointerY.set(ny);
  };

  const handlePointerDown = (e) => {
    if (reduceMotion) return;
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    setIsInteracting(true);
    updatePointer(e);
  };

  const handlePointerMove = (e) => {
    if (reduceMotion) return;
    if (e.pointerType === 'mouse' || isInteracting) {
      updatePointer(e);
    }
  };

  const handlePointerEnd = (e) => {
    if (e.pointerType === 'mouse') {
      setIsInteracting(false);
      return;
    }
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => {
      setIsInteracting(false);
      pointerX.set(0);
      pointerY.set(0);
    }, 260);
  };

  const fadeUp = (delay) => ({
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: 'easeOut' },
  });

  const letterVariants = {
    hidden: reduceMotion ? { opacity: 0 } : { y: '105%', opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } },
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      style={{ touchAction: 'pan-y' }}
      className="relative min-h-[100svh] overflow-hidden"
    >
      {/* Ambient glow */}
      <div
        className="absolute inset-0 -z-10 pointer-events-none"
        style={{
          background:
            'radial-gradient(60% 50% at 50% 42%, rgba(37,99,235,0.22) 0%, rgba(37,99,235,0) 70%), radial-gradient(40% 35% at 85% 90%, rgba(6,182,212,0.12) 0%, rgba(6,182,212,0) 70%)',
        }}
      />

      {/* Interactive rim glow behind subject */}
      <motion.div
        aria-hidden="true"
        style={{ x: reduceMotion ? 0 : glowX }}
        animate={{
          scale: isInteracting ? 1.15 : 1,
          opacity: isInteracting ? 0.85 : 0.45,
        }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="absolute inset-x-0 top-[24svh] sm:top-[20svh] -z-[5] flex justify-center pointer-events-none"
      >
        <div
          className="w-72 h-72 sm:w-[28rem] sm:h-[28rem] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(34,211,238,0.28) 0%, rgba(59,130,246,0.12) 45%, transparent 72%)',
          }}
        />
      </motion.div>

      {/* Giant word BEHIND the person (outer wrapper handles centering so Framer Motion never overrides -translate-y-1/2) */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-[39svh] sm:top-[38svh] lg:top-[39svh] -translate-y-1/2 z-0 flex justify-center pointer-events-none select-none"
      >
        <motion.div
          style={{ x: reduceMotion ? 0 : textX, y: textScrollY }}
          className="will-change-transform"
        >
          <motion.div
            style={{ y: reduceMotion ? 0 : textY }}
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.06, delayChildren: 0.15 } } }}
            className="flex whitespace-nowrap font-extrabold leading-[0.9] tracking-tighter text-[clamp(2.4rem,15.5vw,14rem)]"
          >
            {BIG_WORD.split('').map((ch, i) => (
              <span key={i} className="inline-block overflow-hidden pb-[0.06em]">
                <motion.span variants={letterVariants} className="inline-block" style={{ color: bigLetterColor(i) }}>
                  {ch}
                </motion.span>
              </span>
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* Person cutout (flexbox centered so Framer Motion transforms never push it off-center on mobile) */}
      <div className="absolute top-[22svh] sm:top-[16svh] lg:top-[14svh] inset-x-0 z-10 flex justify-center pointer-events-none">
        <motion.div
          style={{ x: reduceMotion ? 0 : personX, y: personScrollY }}
          className="will-change-transform"
        >
          <motion.div
            style={{ y: reduceMotion ? 0 : personY }}
            animate={reduceMotion ? {} : { scale: isInteracting ? 1.025 : 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          >
            {/* Tall cutout, deliberately taller than the screen: legs are cropped so it reads as a big waist-up portrait */}
            <motion.img
              src="/zalman-cutout.webp"
              alt="Achmad Zalman Alfarizy"
              width="596"
              height="1647"
              initial={{ opacity: 0, y: 50, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 1, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="block h-[90svh] sm:h-[125svh] lg:h-[135svh] w-auto max-w-none"
              draggable="false"
            />
          </motion.div>
        </motion.div>
      </div>

      {/* Readability gradient at the bottom */}
      <div className="absolute bottom-0 inset-x-0 h-[44%] sm:h-[38%] bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent z-20 pointer-events-none" />

      {/* Foreground content */}
      <div className="section-container relative z-30 min-h-[100svh] flex flex-col justify-between pt-24 sm:pt-28 pb-8 sm:pb-12">
        {/* Top: greeting + interactive role pill */}
        <div className="flex flex-col items-start gap-2.5">
          <motion.p {...fadeUp(0.5)} className="text-xs sm:text-sm uppercase tracking-[0.22em] text-gray-400">
            {t.hero.greeting}
          </motion.p>
          <motion.div {...fadeUp(0.6)}>
            <motion.button
              type="button"
              onClick={() => roles.length > 1 && setRoleIndex((i) => (i + 1) % roles.length)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              aria-label="Switch highlighted role"
              className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-cyan-500/30 bg-slate-900/75 hover:border-cyan-400/60 active:border-cyan-300 backdrop-blur-md shadow-lg shadow-cyan-900/20 cursor-pointer transition-colors"
            >
              <span className="relative flex h-2.5 w-2.5 flex-shrink-0">
                <span className="absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-65 animate-ping" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cyan-400" />
              </span>
              <motion.span
                key={roleIndex}
                initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="text-xs sm:text-sm font-semibold text-cyan-300 whitespace-nowrap"
              >
                {roles[roleIndex] || t.hero.role}
              </motion.span>
            </motion.button>
          </motion.div>
        </div>

        {/* Bottom: name + description + buttons */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 text-center lg:text-left">
          <div className="max-w-xl mx-auto lg:mx-0">
            <motion.h1
              {...fadeUp(0.7)}
              className="text-2xl sm:text-4xl lg:text-5xl font-bold leading-tight"
            >
              <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                Achmad Zalman Alfarizy
              </span>
            </motion.h1>
            <motion.p {...fadeUp(0.8)} className="mt-2.5 text-sm sm:text-base text-gray-300 font-medium">
              {t.hero.role}
            </motion.p>
            <motion.p {...fadeUp(0.9)} className="mt-3 hidden lg:block text-sm text-gray-400 leading-relaxed">
              {t.hero.description}
            </motion.p>
          </div>

          <motion.div {...fadeUp(1)} className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto sm:mx-auto lg:mx-0">
            <motion.a
              href="#projects"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2 group shadow-lg shadow-blue-600/20"
            >
              {t.hero.viewProjects}
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </motion.a>
            <motion.a
              href="/CV_ACHMAD_ZALMAN_ALFARIZY.pdf?v=2"
              download="CV_ACHMAD_ZALMAN_ALFARIZY.pdf"
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="btn-secondary w-full sm:w-auto flex items-center justify-center gap-2 shadow-lg shadow-blue-900/10"
            >
              <Download size={20} />
              {t.hero.downloadCv}
            </motion.a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
