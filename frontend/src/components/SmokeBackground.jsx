import { useEffect, useRef } from "react";

const VERTEX = "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";
const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform vec2 pointer;
uniform float time;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float sum = 0.0, amp = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += amp * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    amp *= 0.5;
  }
  return sum;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * size) / size.y;
  // Kursor mengaduk asap di sekitarnya.
  vec2 d = uv - pointer;
  float swirl = 1.4 * exp(-dot(d, d) * 14.0);
  uv = pointer + mat2(cos(swirl), sin(swirl), -sin(swirl), cos(swirl)) * d;

  float t = time * 0.045;
  vec2 q = vec2(fbm(uv * 1.6 + t), fbm(uv * 1.6 + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(uv * 1.6 + 3.0 * q + vec2(1.7, 9.2) + t * 1.5), fbm(uv * 1.6 + 3.0 * q + vec2(8.3, 2.8) - t));
  float density = fbm(uv * 1.6 + 2.5 * r);

  vec3 ink = vec3(0.020, 0.035, 0.059);
  vec3 deep = vec3(0.086, 0.408, 0.863);
  vec3 light = vec3(0.486, 0.753, 1.0);
  vec3 color = mix(ink, deep, smoothstep(0.24, 0.66, density));
  color = mix(color, light, smoothstep(0.46, 0.82, density * (0.6 + r.y)) * 0.85);
  color = mix(color, ink, smoothstep(0.7, 1.5, length(uv)) * 0.35);
  gl_FragColor = vec4(color, 1.0);
}`;

export default function SmokeBackground() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas.getContext("webgl", { antialias: false });
    if (!gl) return undefined; // tanpa WebGL latar tetap warna polos

    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const [size, pointer, time] = ["size", "pointer", "time"].map((n) => gl.getUniformLocation(program, n));

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = [9, 9];
    const current = [9, 9];
    let frame;

    // Asap memang lembut, jadi cukup dirender setengah resolusi.
    const resize = () => {
      canvas.width = Math.ceil(window.innerWidth / 2);
      canvas.height = Math.ceil(window.innerHeight / 2);
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (reduce) draw(20000);
    };
    const draw = (now) => {
      current[0] += (target[0] - current[0]) * 0.05;
      current[1] += (target[1] - current[1]) * 0.05;
      gl.uniform2f(size, canvas.width, canvas.height);
      gl.uniform2f(pointer, current[0], current[1]);
      gl.uniform1f(time, now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduce) frame = requestAnimationFrame(draw);
    };
    const onMove = (e) => {
      target[0] = (e.clientX - window.innerWidth / 2) / window.innerHeight;
      target[1] = (window.innerHeight / 2 - e.clientY) / window.innerHeight;
      if (current[0] === 9) current.splice(0, 2, ...target);
    };

    resize();
    if (!reduce) {
      frame = requestAnimationFrame(draw);
      window.addEventListener("pointermove", onMove);
    }
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />;
}
