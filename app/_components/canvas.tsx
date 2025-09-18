"use client";

import { useEffect, useState, useLayoutEffect } from "react";
export default function Canvas() {
  useEffect(() => {
    const canvas = document.getElementById("fire-canvas") as HTMLCanvasElement;
    const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function resizeToElement() {
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      const rect = canvas.getBoundingClientRect();

      // Set the backing pixel size
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));

      // Keep CSS size in CSS pixels so layout doesn't change
      canvas.style.width = `${Math.round(rect.width)}px`;
      canvas.style.height = `${Math.round(rect.height)}px`;

      // Scale all drawing to map 1 unit = 1 CSS pixel
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // call once + on resize/ResizeObserver
    resizeToElement();
    const ro = new ResizeObserver(resizeToElement);
    ro.observe(canvas);
    window.addEventListener("resize", resizeToElement);

    window.addEventListener("resize", resizeCanvas);
    type RgbColor = { r: number; g: number; b: number };

    interface FireParticle {
      x: number;
      y: number;
      size: number;
      opacity: number;
      speedX: number;
      speedY: number;
      colorIndex: number;
      rotation: number;
      rotationSpeed: number;
      sway: number;
      swaySpeed: number;
      swayOffset: number;
      lifespan: number;
    }

    class FireAnimation {
      particles: FireParticle[];
      paletteBase: RgbColor[];
      palette: RgbColor[];
      time: number;
      lastUpdateTime: number;
      constructor() {
        this.particles = [];
        this.paletteBase = [
          // { r: 245, g: 167, b: 66 }, // Gold
          { r: 232, g: 90, b: 25 }, // Orange
          { r: 255, g: 62, b: 0 }, // Red-Orange
          { r: 191, g: 34, b: 34 }, // Red
        ];

        this.palette = [...this.paletteBase];
        this.time = 0;
        this.lastUpdateTime = 0;

        // Initialize fire particles
        this.createParticles();

        // Initializes the animation loop
        this.animate();
      }

      createParticles() {
        const numParticles = Math.floor((canvas.width * canvas.height) / 3000);

        for (let i = 0; i < numParticles; i++) {
          this.particles.push({
            x: Math.random() * canvas.width,
            y: canvas.height + Math.random() * 100,
            size: 5 + Math.random() * 25,
            opacity: 0.1 + Math.random() * 0.5,
            speedX: (Math.random() - 0.5) * 1.5,
            speedY: -2.5 + Math.random() * 20,
            colorIndex: Math.floor(Math.random() - 0.5 * this.palette.length),
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.02,
            sway: 0.3 + Math.random() * 0.5,
            swaySpeed: 0.005 + Math.random() * 0.001,
            swayOffset: Math.random() * Math.PI * 2,
            lifespan: 100 + Math.random() * 200,
          });
        }
      }

      animate(currentTime: number = 0) {
        const deltaTime = currentTime - this.lastUpdateTime;
        this.lastUpdateTime = currentTime;

        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Update time
        this.time += 0.01;

        // Change color palette slightly over time
        this.updatePalette();

        // Update and draw particles
        this.updateParticles(deltaTime);

        // Adds more particles if below threshold
        if (this.particles.length < 100) {
          this.createParticles();
        }

        // Continue the animation loop
        requestAnimationFrame(this.animate.bind(this));
      }

      updatePalette(): void {
        this.palette = this.paletteBase.map((color, index) => {
          const phase = (this.time + index * 0.5) % (Math.PI * 2);
          const r = Math.min(255, Math.max(0, color.r + Math.sin(phase) * 50));
          const g = Math.min(
            255,
            Math.max(0, color.g + Math.sin(phase + 2) * 50)
          );
          const b = Math.min(
            255,
            Math.max(0, color.b + Math.sin(phase + 4) * 50)
          );
          return { r, g, b };
        });
      }

      updateParticles(_deltaTime: number): void {
        for (let i = 0; i < this.particles.length; i++) {
          const p = this.particles[i];

          // Apply movement
          p.x +=
            p.speedX +
            Math.sin(this.time * p.swaySpeed + p.swayOffset) * p.sway;
          p.y += p.speedY;
          p.rotation += p.rotationSpeed;
          p.lifespan -= 1;

          // Gradually reduce size and opacity based on lifespan
          const lifeFactor = p.lifespan / 300;
          const currentSize = p.size * lifeFactor;
          const currentOpacity = p.opacity * lifeFactor;

          // Draw particle
          if (p.lifespan > 0) {
            this.drawBrushStroke(
              p.x,
              p.y,
              currentSize,
              p.rotation,
              this.palette[p.colorIndex],
              currentOpacity
            );
          }

          // Respawn particle if it goes off screen or lifespan ends
          if (p.lifespan <= 0 || p.y < -100) {
            this.particles[i] = {
              x: Math.random() * canvas.width,
              y: canvas.height + Math.random() * 50,
              size: 5 + Math.random() * 25,
              opacity: 0.1 + Math.random() * 25,
              speedX: (Math.random() - 0.5) * 1.5,
              speedY: -2.5 + Math.random() * 20,
              colorIndex: Math.floor(Math.random() * this.palette.length),
              rotation: Math.random() * Math.PI * 2,
              rotationSpeed: (Math.random() - 0.5) * 0.02,
              sway: 0.3 + Math.random() * 0.5,
              swaySpeed: 0.005 + Math.random() * 0.01,
              swayOffset: Math.random() * Math.PI * 2,
              lifespan: 100 + Math.random() * 200,
            };
          }
        }
      }
      drawBrushStroke(
        x: number,
        y: number,
        size: number,
        rotation: number,
        color: RgbColor = { r: 255, g: 100, b: 0 },
        opacity: number
      ): void {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);

        // Uses a gradient to create a soft brush stroke effect
        const gradient = ctx.createLinearGradient(0, -size, 0, size);
        gradient.addColorStop(0, `rgba(${color.r}, ${color.g}, ${color.b}, 0)`);
        gradient.addColorStop(
          0.5,
          `rgba(${color.r}, ${color.g}, ${color.b}, ${opacity})`
        );
        gradient.addColorStop(1, `rgba(${color.r}, ${color.g}, ${color.b}, 0)`);

        ctx.fillStyle = gradient;

        // Draws a curved shape
        ctx.beginPath();
        ctx?.moveTo(-size / 3, -size);
        ctx?.quadraticCurveTo(size / 2, 0, -size / 3, size);
        ctx?.quadraticCurveTo(size / 2, 0, size / 3, -size / 2);
        ctx?.closePath();
        ctx.fill();

        ctx.restore();

        ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${
          opacity * 0.7
        })`;
        ctx.beginPath();
        ctx.ellipse(size / 6, 0, size / 4, size / 2, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    }
    const fireAnimation = new FireAnimation();
  }, []);

  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);
  return (
    <div
      id="canvas-container"
      style={{ transform: `translateY(${scrollY}px)` }}>
      <canvas id="fire-canvas"></canvas>
    </div>
  );
}
