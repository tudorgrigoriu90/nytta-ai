/* Hot glass: a raymarched, slowly turning piece of molten glass behind the hero.
   Växjö is next to Glasriket, Sweden's glass district. data-form picks the shape:
   "gather" (raw glass), "vessel" (starts as a gather and is blown into a vase) or "drops".
   Without WebGL the poster image under the canvas stays. */
(function () {
  "use strict";
  var FRAG = [
    "precision highp float;",
    "uniform vec2 R; uniform float T, F, D, S; uniform vec2 M, C;",
    "float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h*h*k*0.25; }",
    "mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }",
    // raw gather: a soft, sagging lump
    "float gather(vec3 p){",
    "  p.y += 0.10*sin(p.x*1.7 + T*0.35);",
    "  float d = length(p*vec3(1.0,0.92,1.0)) - 0.98;",
    "  d += 0.17*sin(1.9*p.x + T*0.42)*sin(2.1*p.y - T*0.31)*sin(1.7*p.z + T*0.27);",
    "  d += 0.055*sin(3.6*p.y + 2.2*p.x + T*0.5);",
    "  d = smin(d, length(p - vec3(0.48,0.50,0.1)) - 0.52, 0.70);",
    "  return d;",
    "}",
    // finished vase: thick clear glass around a coloured core
    "float prof(vec2 q){",
    "  float d = length((q - vec2(0.0,-0.36))*vec2(1.0,1.04)) - 0.80;",
    "  d = smin(d, max(q.x - 0.21, abs(q.y - 0.66) - 0.42), 0.50);",
    "  d = smin(d, length(vec2(q.x - 0.25, (q.y - 1.06)*1.5)) - 0.13, 0.22);",
    "  d = max(d, -(q.y + 1.06));",
    "  return max(d, -(length(vec2(q.x, (q.y - 1.24)*0.42)) - 0.155));",
    "}",
    "float vessel(vec3 p){",
    "  float a = atan(p.z, p.x);",
    "  float w = 0.022*sin(a*3.0 + p.y*3.0)*smoothstep(-1.0, -0.3, p.y)*smoothstep(0.9, 0.2, p.y);",
    "  return (prof(vec2(length(p.xz), p.y)) + w)*0.80;",
    "}",
    "float drops(vec3 p){",
    "  float t = T*0.3;",
    "  float d = length(p - vec3(-0.42 + 0.08*sin(t), 0.18, 0.0)) - 0.70;",
    "  d = smin(d, length(p - vec3(0.55, -0.34 + 0.08*cos(t*1.2), 0.25)) - 0.52, 0.42);",
    "  d = smin(d, length(p - vec3(0.50 + 0.05*cos(t), 0.72, -0.15)) - 0.34, 0.38);",
    "  d = min(d, length(p - vec3(-0.75, -0.86 + 0.06*sin(t*1.4), 0.3)) - 0.21);",
    "  return d + 0.025*sin(4.0*p.y + T*0.4)*sin(3.0*p.x);",
    "}",
    "vec3 turn(vec3 p){ p.xy = rot((0.20 + 0.05*sin(T*0.21))*(1.0 - 0.75*F))*p.xy; p.yz = rot(-0.16 + M.y*0.22)*p.yz; p.xz = rot(T*0.13 + M.x*0.5)*p.xz; return p; }",
    "float map(vec3 p){",
    "  p = turn(p);",
    "  if (D > 0.5) return drops(p);",
    "  if (F < 0.001) return gather(p)*0.82;",
    "  if (F > 0.999) return vessel(p);",
    "  return mix(gather(p)*0.82, vessel(p), F)*0.85;",
    "}",
    "vec3 normal(vec3 p){ vec2 e = vec2(0.0025, -0.0025); return normalize(e.xyy*map(p+e.xyy) + e.yyx*map(p+e.yyx) + e.yxy*map(p+e.yxy) + e.xxx*map(p+e.xxx)); }",
    // the hot shop: dark room, two tall windows, furnace low on the left
    "vec3 env(vec3 d){",
    "  vec3 c = mix(vec3(0.030,0.052,0.060), vec3(0.075,0.125,0.140), 0.5 + 0.5*d.y);",
    "  float w1 = smoothstep(0.09,0.03,abs(d.x - 0.62))*smoothstep(0.80,0.55,abs(d.y - 0.12));",
    "  float w2 = smoothstep(0.045,0.01,abs(d.x - 0.84))*smoothstep(0.80,0.55,abs(d.y - 0.12));",
    "  float w3 = smoothstep(0.05,0.015,abs(d.x + 0.80))*smoothstep(0.6,0.35,abs(d.y - 0.22));",
    "  c += vec3(0.80,0.95,1.0)*(w1*1.5 + w2*1.1 + w3*0.8)*step(d.z, 0.75);",
    "  c += vec3(1.0,0.36,0.09)*1.5*pow(max(dot(d, normalize(vec3(-0.45,-0.75,0.25))), 0.0), 5.0);",
    "  return c;",
    "}",
    "vec3 heat(float h){ h = clamp(h, 0.0, 1.0); return vec3(1.35,0.30,0.055)*smoothstep(0.02,0.55,h) + vec3(0.75,0.62,0.14)*smoothstep(0.38,0.95,h) + vec3(0.25,0.42,0.42)*smoothstep(0.80,1.0,h); }",
    "void main(){",
    "  vec2 uv = (gl_FragCoord.xy - C*R)/min(R.x, R.y*1.15)*S;",
    "  vec3 ro = vec3(0.0,0.0,5.2), rd = normalize(vec3(uv, -2.05));",
    "  vec3 bg = vec3(0.043,0.082,0.090);",
    "  float g = length(uv - vec2(-0.12,-0.22));",
    "  vec3 col = bg + vec3(0.42,0.11,0.025)*exp(-g*g*2.6)*0.42 + vec3(0.02,0.07,0.075)*exp(-dot(uv-vec2(.5,.5),uv-vec2(.5,.5))*0.9);",
    "  float b = dot(ro, rd), disc = b*b - (dot(ro,ro) - 2.9);",
    "  if (disc > 0.0) {",
    "    float t = -b - sqrt(disc), tm = -b + sqrt(disc); bool hit = false;",
    "    for (int i = 0; i < 64; i++) { float d = map(ro + rd*t); if (d < 0.0018) { hit = true; break; } t += d; if (t > tm) break; }",
    "    if (hit) {",
    "      vec3 p = ro + rd*t, n = normal(p);",
    "      float fr = 0.045 + 0.955*pow(1.0 - max(dot(-rd, n), 0.0), 4.6);",
    "      vec3 refl = env(reflect(rd, n));",
    "      vec3 rr = refract(rd, n, 0.68); vec3 q = p + rr*0.03;",
    "      float th = 0.0; vec3 glow = vec3(0.0); float st = 0.0;",
    "      for (int i = 0; i < 26; i++) {",
    "        float d = -map(q);",
    "        if (d < 0.0008 && i > 1) break;",
    "        st = max(d, 0.035); q += rr*st; th += st;",
    "        vec3 l = turn(q);",
    "        float swirl = 0.5 + 0.5*sin(5.0*l.y + 3.0*sin(2.3*l.x + T*0.22) + 2.4*l.z);",
    "        float h = smoothstep(1.25, -0.95, q.y + 0.42*q.x)*(0.45 + 0.75*swirl)*smoothstep(0.0, 0.34, d);",
    "        h = mix(h, (0.42 + 0.5*swirl*smoothstep(0.5,-0.9,l.y))*smoothstep(0.20, 0.34, d), F);",
    "        glow += heat(h)*st*1.05;",
    "      }",
    "      vec3 n2 = -normal(q); float c2 = dot(rr, n2), k = 1.0 - 2.16*(1.0 - c2*c2);",
    "      vec3 back = env(reflect(rr, n2))*vec3(0.35,0.55,0.55);",
    "      if (k > 0.0) back = mix(back, env(refract(rr, n2, 1.47)), smoothstep(0.0, 0.30, k));",
    "      vec3 absb = exp(-th*vec3(0.95,0.30,0.27));",
    "      vec3 inside = back*absb*1.15 + glow + vec3(0.01,0.045,0.05)*th;",
    "      col = mix(inside, refl, fr);",
    "      col += vec3(1.0,0.97,0.9)*pow(max(dot(reflect(rd,n), normalize(vec3(0.5,0.75,0.6))), 0.0), 220.0)*1.6;",
    "    }",
    "  }",
    "  col = col/(1.0 + 0.34*col); col = pow(max(col, 0.0), vec3(0.88));",
    "  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453) - 0.5)/255.0*1.6;",
    "  gl_FragColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  function start(canvas) {
    var gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) { canvas.parentNode.classList.add("no-gl"); return; }
    function shader(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    }
    var prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }"));
    var fs = shader(gl.FRAGMENT_SHADER, FRAG);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.parentNode.classList.add("no-gl"); return; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(prog, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
    var u = {};
    ["R", "T", "F", "D", "S", "M", "C"].forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });

    var form = canvas.dataset.form;
    var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var fixed = canvas.dataset.time;              // used to make the poster images
    var quality = 1, visible = true, frame = 0, clock = 18, last = 0, slow = 0, shown = false;
    var mouse = [0, 0], aim = [0, 0];

    function size() {
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5) * quality;
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    function draw(t) {
      var wide = canvas.clientWidth >= 760;
      var grow = Math.min(1, Math.max(0, (t - 19) / 4));
      grow = grow * grow * (3 - 2 * grow);
      gl.uniform2f(u.R, canvas.width, canvas.height);
      gl.uniform1f(u.T, t);
      gl.uniform1f(u.F, form === "vessel" ? grow : 0);
      gl.uniform1f(u.D, form === "drops" ? 1 : 0);
      gl.uniform1f(u.S, wide ? 1.55 : 1.72);
      gl.uniform2f(u.C, wide ? 0.735 : 0.70, wide ? 0.5 : 0.60);
      gl.uniform2f(u.M, mouse[0], mouse[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!shown) { shown = true; canvas.classList.add("is-on"); }
    }
    function loop(now) {
      frame = 0;
      if (!visible || document.hidden) return;
      var dt = last ? now - last : 16;
      last = now;
      // Drop the resolution, and finally the motion, on devices that cannot keep up.
      if (dt > 36) slow++; else if (slow > 0) slow -= 0.25;
      if (slow > 14) {
        slow = 0;
        if (quality <= 0.36) { still = true; draw(form === "vessel" ? Math.max(clock, 24) : clock); return; }
        quality *= 0.6;
        size();
      }
      clock += Math.min(dt, 60) / 1000;
      mouse[0] += (aim[0] - mouse[0]) * 0.04;
      mouse[1] += (aim[1] - mouse[1]) * 0.04;
      draw(clock);
      frame = requestAnimationFrame(loop);
    }
    function wake() { if (!still && !frame && visible && !document.hidden) { last = 0; frame = requestAnimationFrame(loop); } }

    size();
    if (fixed) { still = true; draw(parseFloat(fixed)); return; }
    if (still) draw(24); else wake();
    window.addEventListener("resize", function () { size(); if (still) draw(24); });
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("pointermove", function (e) {
      aim = [e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5];
    }, { passive: true });
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; wake(); }).observe(canvas);
  }

  document.querySelectorAll("canvas[data-form]").forEach(start);
})();
