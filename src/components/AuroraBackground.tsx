"use client";

import React, { useEffect, useRef } from "react";

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform float u_lightMix;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  // Smooth color-cycling palette across polar aurora hues
  vec3 auroraPalette(float t, float shift) {
    vec3 emerald = vec3(0.05, 0.88, 0.54);
    vec3 cyan    = vec3(0.10, 0.72, 0.96);
    vec3 violet  = vec3(0.56, 0.30, 0.96);
    vec3 magenta = vec3(0.92, 0.24, 0.64);
    vec3 amber   = vec3(0.92, 0.58, 0.14);

    float phase = fract(t * 0.055 + shift) * 4.0;
    if (phase < 1.0) return mix(emerald, cyan, smoothstep(0.0, 1.0, phase));
    if (phase < 2.0) return mix(cyan, violet, smoothstep(0.0, 1.0, phase - 1.0));
    if (phase < 3.0) return mix(violet, magenta, smoothstep(0.0, 1.0, phase - 2.0));
    vec3 c4 = mix(magenta, mix(amber, emerald, 0.5), smoothstep(0.0, 1.0, phase - 3.0));
    return mix(c4, emerald, smoothstep(0.6, 1.0, phase - 3.0));
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);
    float t = u_time;

    // Deep polar night sky base
    vec3 skyTop = vec3(0.012, 0.022, 0.055);
    vec3 skyMid = vec3(0.020, 0.042, 0.095);
    vec3 skyBot = vec3(0.014, 0.026, 0.062);
    vec3 nightBase = mix(skyBot, skyMid, smoothstep(0.0, 0.52, uv.y));
    nightBase = mix(nightBase, skyTop, smoothstep(0.52, 1.0, uv.y));

    // Crisp twinkling stars (fade cleanly in light mode)
    vec2 starGrid = floor(gl_FragCoord.xy * 0.35);
    float starRand = hash(starGrid);
    if (starRand > 0.9942) {
      float twinkle = 0.45 + 0.55 * sin(t * 1.8 + starRand * 62.0);
      vec2 starCell = fract(gl_FragCoord.xy * 0.35) - 0.5;
      float starGlow = smoothstep(0.32, 0.0, length(starCell));
      nightBase += vec3(0.75, 0.88, 1.0) * starGlow * twinkle * 0.65 * (1.0 - u_lightMix);
    }

    // Silky Gaussian Aurora Borealis curtains without hard polygonal edges
    vec3 auroraAccum = vec3(0.0);

    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      float speed = 0.14 + fi * 0.04;
      float xWave = p.x * (0.95 + fi * 0.22) + t * speed * (mod(fi, 2.0) == 0.0 ? 1.0 : -0.85);
      float n = fbm(vec2(xWave, p.y * 0.45 - t * 0.055 + fi * 2.7));

      float ribbonY = -0.30 + fi * 0.20
        + 0.22 * sin(p.x * 1.25 + t * 0.24 + fi * 1.4)
        + 0.12 * cos(p.x * 0.7 - t * 0.16 + fi)
        + 0.24 * (n - 0.5);

      float d = p.y - ribbonY;
      // Smooth vertical ray shimmer
      float rays = 0.65 + 0.35 * sin(p.x * 14.0 + n * 7.0 + t * 0.75 + fi * 2.1);
      // Smooth Gaussian core + atmospheric vertical curtain tail (no sharp seams)
      float coreRibbon = exp(-(d * d) * (18.0 - fi * 2.2));
      float wideGlow = exp(-(d * d) * 3.8);
      float tail = exp(-max(0.0, d) * 4.5) * smoothstep(-0.22, 0.05, d);

      float intensity = (coreRibbon * 0.55 + wideGlow * 0.32 + tail * 0.28) * rays * (0.68 + 0.32 * n);
      vec3 ribbonColor = auroraPalette(t, fi * 0.24 + uv.x * 0.15);
      vec3 upperFringe = auroraPalette(t + 5.5, fi * 0.24 + 0.42);
      vec3 shadedColor = mix(ribbonColor, upperFringe, smoothstep(0.0, 0.42, d));

      auroraAccum += shadedColor * intensity * (0.42 - fi * 0.05);
    }

    vec3 skyWash = mix(
      auroraPalette(t, 0.0),
      auroraPalette(t, 0.5),
      uv.x * 0.55 + uv.y * 0.45
    );
    vec3 nightCol = nightBase + skyWash * 0.09 + auroraAccum;

    // Soft Reinhard tone mapping prevents white-out clipping so colors stay rich & saturated
    nightCol = nightCol / (1.0 + nightCol * 0.65);

    // Bright glacial daylight Aurora for Light Mode (translucent cyan/mint/violet waves over icy sky)
    vec3 dayBase = mix(vec3(0.84, 0.93, 1.0), vec3(0.93, 0.97, 1.0), smoothstep(0.0, 0.55, uv.y));
    dayBase = mix(dayBase, vec3(0.86, 0.90, 0.99), smoothstep(0.55, 1.0, uv.y));
    float auraEnergy = clamp(length(auroraAccum) * 0.55, 0.0, 0.72);
    vec3 auraDir = auroraAccum / max(length(auroraAccum), 0.001);
    vec3 pastelAurora = mix(vec3(0.96, 0.99, 1.0), clamp(auraDir * 0.88 + vec3(0.28, 0.35, 0.42), 0.0, 1.0), 0.82);
    vec3 dayCol = mix(dayBase, pastelAurora, auraEnergy * 0.56);
    dayCol = mix(dayCol, mix(skyWash * 0.55 + vec3(0.45, 0.55, 0.65), vec3(0.94, 0.98, 1.0), 0.68), 0.24);

    vec3 col = mix(nightCol, dayCol, u_lightMix);

    // Subtle edge vignette
    float vig = 1.0 - mix(0.24, 0.07, u_lightMix) * dot(uv - 0.5, uv - 0.5);
    col *= vig;

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface AuroraBackgroundProps {
  theme?: "dark" | "light";
}

export function AuroraBackground({ theme = "dark" }: AuroraBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeTargetRef = useRef<number>(theme === "light" ? 1 : 0);
  const forceRedrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    themeTargetRef.current = theme === "light" ? 1 : 0;
    forceRedrawRef.current?.();
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const hideCanvasFallback = () => {
      canvas.style.display = "none";
    };

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      powerPreference: "low-power",
    });

    if (!gl) {
      hideCanvasFallback();
      return;
    }

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      hideCanvasFallback();
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      hideCanvasFallback();
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      hideCanvasFallback();
      return;
    }

    gl.useProgram(program);

    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(program, "u_resolution");
    const timeLoc = gl.getUniformLocation(program, "u_time");
    const lightMixLoc = gl.getUniformLocation(program, "u_lightMix");

    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1) * 0.45;
      canvas.width = Math.max(280, Math.floor(window.innerWidth * scale));
      canvas.height = Math.max(200, Math.floor(window.innerHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();
    window.addEventListener("resize", resize);

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    let currentLightMix = themeTargetRef.current;
    const start = performance.now();

    const renderFrame = (now: number) => {
      const elapsedSec = reducedMotion ? 14.0 : (now - start) * 0.001;
      const target = themeTargetRef.current;
      currentLightMix += (target - currentLightMix) * (reducedMotion ? 1.0 : 0.085);
      if (Math.abs(target - currentLightMix) < 0.002) {
        currentLightMix = target;
      }

      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, elapsedSec);
      gl.uniform1f(lightMixLoc, currentLightMix);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    forceRedrawRef.current = () => {
      if (reducedMotion) {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      forceRedrawRef.current = null;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      gl.deleteBuffer(posBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-500 ${
        theme === "light" ? "bg-[#E6F3FF]" : "bg-[#030712]"
      }`}
    >
      <div className="aurora-css-fallback absolute inset-0" />
      <canvas
        ref={canvasRef}
        style={{ transform: "translateZ(0)", willChange: "transform" }}
        className="relative h-full w-full object-cover opacity-100"
      />
    </div>
  );
}
