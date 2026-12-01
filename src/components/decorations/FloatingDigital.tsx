"use client";

import Image from "next/image";
import { useState } from "react";

interface FloatingDigitalProps {
  count?: number;
  className?: string;
}

interface FloatingLogo {
  id: number;
  left: number;
  top: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  rotateX: number;
  rotateY: number;
  rotateZ: number;
}

// ✅ Función pura generadora: se llama UNA SOLA VEZ al montar (inicialización perezosa)
function generateFloatingLogos(count: number): FloatingLogo[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: 5 + Math.random() * 90,
    top: 5 + Math.random() * 90,
    size: 40 + Math.random() * 80,
    duration: 8 + Math.random() * 10,
    delay: Math.random() * 5,
    opacity: 0.08 + Math.random() * 0.15,
    rotateX: -20 + Math.random() * 40,
    rotateY: -30 + Math.random() * 60,
    rotateZ: -15 + Math.random() * 30,
  }));
}

export function FloatingDigital({ count = 6, className = "" }: FloatingDigitalProps) {
  // ✅ useState con inicialización perezosa: Math.random() solo se ejecuta al montar
  const [items] = useState(() => generateFloatingLogos(count));

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {items.map((item) => (
        <div
          key={item.id}
          className="absolute animate-float-3d"
          style={{
            left: `${item.left}%`,
            top: `${item.top}%`,
            width: `${item.size}px`,
            height: `${item.size}px`,
            opacity: item.opacity,
            animationDuration: `${item.duration}s`,
            animationDelay: `${item.delay}s`,
            transform: `perspective(800px) rotateX(${item.rotateX}deg) rotateY(${item.rotateY}deg) rotateZ(${item.rotateZ}deg)`,
            transformStyle: "preserve-3d",
            filter: "drop-shadow(0 10px 20px rgba(17, 103, 232, 0.3))",
          }}
        >
          <Image
            src="/appygo-logo.png"
            alt=""
            width={item.size}
            height={item.size}
            className="h-full w-full object-contain"
            aria-hidden="true"
          />
        </div>
      ))}
    </div>
  );
}
