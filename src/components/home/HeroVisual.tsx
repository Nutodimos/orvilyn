"use client";

import React, { useRef, useEffect, useSyncExternalStore } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";

function subscribeCoarsePointer(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mediaQuery = window.matchMedia("(pointer: coarse)");
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getCoarseSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

function getServerSnapshot() {
  return false;
}

export function HeroVisual() {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const isCoarsePointer = useSyncExternalStore(
    subscribeCoarsePointer,
    getCoarseSnapshot,
    getServerSnapshot
  );

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const springConfig = { stiffness: 120, damping: 18, mass: 0.6 };
  const springX = useSpring(rawX, springConfig);
  const springY = useSpring(rawY, springConfig);

  useEffect(() => {
    if (isCoarsePointer || shouldReduceMotion) return;

    const heroSection = containerRef.current?.closest("section");
    if (!heroSection) return;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = heroSection.getBoundingClientRect();
      const relativeX = (e.clientX - rect.left) / rect.width;
      const relativeY = (e.clientY - rect.top) / rect.height;

      const normX = Math.max(-1, Math.min(1, relativeX * 2 - 1));
      const normY = Math.max(-1, Math.min(1, relativeY * 2 - 1));

      rawX.set(normX);
      rawY.set(normY);
    };

    const handlePointerLeave = () => {
      rawX.set(0);
      rawY.set(0);
    };

    heroSection.addEventListener("pointermove", handlePointerMove);
    heroSection.addEventListener("pointerleave", handlePointerLeave);

    return () => {
      heroSection.removeEventListener("pointermove", handlePointerMove);
      heroSection.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [isCoarsePointer, shouldReduceMotion, rawX, rawY]);

  // Frame A multipliers (depth = 0.6)
  const aX = useTransform(springX, (val) => val * 18 * 0.6);
  const aY = useTransform(springY, (val) => val * 18 * 0.6);
  const aRotY = useTransform(springX, (val) => val * 6 * 0.6);
  const aRotX = useTransform(springY, (val) => -val * 6 * 0.6);

  // Frame B multipliers (depth = 1.2)
  const bX = useTransform(springX, (val) => val * 18 * 1.2);
  const bY = useTransform(springY, (val) => val * 18 * 1.2);
  const bRotY = useTransform(springX, (val) => val * 6 * 1.2);
  const bRotX = useTransform(springY, (val) => -val * 6 * 1.2);

  // Frame C multipliers (depth = 0.9)
  const cX = useTransform(springX, (val) => val * 18 * 0.9);
  const cY = useTransform(springY, (val) => val * 18 * 0.9);
  const cRotY = useTransform(springX, (val) => val * 6 * 0.9);
  const cRotX = useTransform(springY, (val) => -val * 6 * 0.9);

  // Orange Backdrop Panel multipliers (depth = 0.3)
  const panelX = useTransform(springX, (val) => val * 18 * 0.3);
  const panelY = useTransform(springY, (val) => val * 18 * 0.3);
  const panelRotY = useTransform(springX, (val) => val * 6 * 0.3);
  const panelRotX = useTransform(springY, (val) => -val * 6 * 0.3);

  const isInteractive = !shouldReduceMotion && !isCoarsePointer;
  const isFloat = !shouldReduceMotion && isCoarsePointer;

  return (
    <div
      ref={containerRef}
      className="relative z-0 aspect-square w-[min(100%,360px)] lg:w-full lg:max-w-[520px] mt-12 lg:mt-0 mx-auto select-none"
      style={{ perspective: 1000 }}
    >
      {/* ORANGE BACKDROP PANEL */}
      <motion.div
        style={
          isInteractive
            ? {
                x: panelX,
                y: panelY,
                rotateX: panelRotX,
                rotateY: panelRotY,
                rotate: -4,
              }
            : { rotate: -4 }
        }
        className="absolute w-[86%] h-[80%] right-0 bottom-[4%] bg-[var(--orange)] rounded-[40px] z-0 pointer-events-none"
        aria-hidden="true"
      />

      {/* FRAME A: BROWSER */}
      <motion.div
        style={
          isInteractive
            ? { x: aX, y: aY, rotateX: aRotX, rotateY: aRotY }
            : undefined
        }
        className={`absolute w-[66%] top-[4%] left-0 bg-[var(--surface)] border border-[var(--line)] rounded-[20px] shadow-[var(--shadow-hero-lift)] overflow-hidden z-10 ${
          isFloat ? "animate-hero-float-a" : ""
        }`}
      >
        {/* Browser top bar */}
        <div className="h-[28px] border-b border-[var(--line)] px-3 flex items-center gap-1.5 bg-[var(--bg)]/50">
          <div className="w-2 h-2 rounded-full bg-[var(--ink)]/20" />
          <div className="w-2 h-2 rounded-full bg-[var(--ink)]/20" />
          <div className="w-2 h-2 rounded-full bg-[var(--ink)]/20" />
        </div>
        <Image
          src="/work/orvane-vela-hero.webp"
          width={900}
          height={488}
          alt="Vela Skin & Laser hero showing transparent treatment pricing and skin assessment booking"
          className="block w-full h-auto"
          sizes="(max-width: 768px) 70vw, (max-width: 1024px) 60vw, 340px"
          priority
        />
      </motion.div>

      {/* FRAME B: PHONE */}
      <motion.div
        style={
          isInteractive
            ? { x: bX, y: bY, rotateX: bRotX, rotateY: bRotY }
            : undefined
        }
        className={`absolute w-[28%] aspect-[9/19] right-0 top-[26%] bg-[var(--surface)] border-[6px] border-[var(--ink)] rounded-[28px] shadow-[var(--shadow-hero-lift)] overflow-hidden z-30 ${
          isFloat ? "animate-hero-float-b" : ""
        }`}
      >
        <Image
          src="/work/orvane-vela-phone.webp"
          width={376}
          height={857}
          alt="Vela Skin & Laser mobile booking experience with sticky protocol bar"
          className="block h-full w-full object-cover object-top"
          sizes="(max-width: 768px) 30vw, 150px"
        />
      </motion.div>

      {/* FRAME C: BOOKING DRAWER WINDOW */}
      <motion.div
        style={
          isInteractive
            ? { x: cX, y: cY, rotateX: cRotX, rotateY: cRotY }
            : undefined
        }
        className={`absolute w-[52%] bottom-[6%] left-[10%] bg-[var(--surface)] border border-[var(--line)] rounded-[18px] shadow-[0_22px_45px_rgba(31,27,22,0.22)] overflow-hidden z-20 ${
          isFloat ? "animate-hero-float-c" : ""
        }`}
      >
        {/* Booking card top bar */}
        <div className="h-[24px] border-b border-[var(--line)] px-3 flex items-center justify-between bg-[var(--bg)]">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-[var(--orange)]" />
            <span className="text-[10px] font-semibold tracking-tight text-[var(--ink)]">
              Live slot picker
            </span>
          </div>
          <span className="text-[9px] font-medium text-[var(--muted)]">
            Vela · SoHo
          </span>
        </div>
        <Image
          src="/work/orvane-vela-drawer.webp"
          width={750}
          height={480}
          alt="Vela Skin & Laser automated booking drawer with date selection and provider time slots"
          className="block w-full h-auto"
          sizes="(max-width: 768px) 52vw, 270px"
        />
      </motion.div>
    </div>
  );
}
