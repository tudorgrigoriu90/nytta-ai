/* Glass houses behind the hero, raymarched in WebGL.
   Växjö is next to Glasriket, Sweden's glass district. The houses are the small
   companies we work for and the light inside is the technology. data-form picks the scene:
   "houses" (three of them) or "house" (one, close up). The windows light up one by one.
   Without WebGL the still images in assets/glass/ are shown instead. */
(function () {
  "use strict";
  var COMMON = [
    "precision highp float;",
    "uniform vec2 R, M, C; uniform float T, S;",
    "float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h*h*k*0.25; }",
    "float smax(float a, float b, float k){ return -smin(-a, -b, k); }",
    "mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }",
    "float map(vec3 p);",
    "vec3 normal(vec3 p){ vec2 e = vec2(0.0025, -0.0025); return normalize(e.xyy*map(p+e.xyy) + e.yyx*map(p+e.yyx) + e.yxy*map(p+e.yxy) + e.xxx*map(p+e.xxx)); }",
    "vec4 finish(vec3 c){ c = c/(1.0 + 0.34*c); c = pow(max(c, 0.0), vec3(0.88)); c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453) - 0.5)/160.0; return vec4(c, 1.0); }",
    "vec3 env(vec3 d){",
    "  vec3 c = mix(vec3(0.030,0.052,0.060), vec3(0.075,0.125,0.140), 0.5 + 0.5*d.y);",
    "  float w1 = smoothstep(0.09,0.03,abs(d.x - 0.62))*smoothstep(0.80,0.55,abs(d.y - 0.12));",
    "  float w2 = smoothstep(0.045,0.01,abs(d.x - 0.84))*smoothstep(0.80,0.55,abs(d.y - 0.12));",
    "  float w3 = smoothstep(0.05,0.015,abs(d.x + 0.80))*smoothstep(0.6,0.35,abs(d.y - 0.22));",
    "  c += vec3(0.80,0.95,1.0)*(w1*1.5 + w2*1.1 + w3*0.8)*step(d.z, 0.75);",
    "  c += vec3(1.0,0.36,0.09)*1.5*pow(max(dot(d, normalize(vec3(-0.45,-0.75,0.25))), 0.0), 5.0);",
    "  return c;",
    "}"
  ].join("\n");

  var HOUSES = [
    // one house: body, gable roof and chimney, standing on y = 0. h = half width, wall height, half depth, roof rise
    "float house(vec3 p, vec4 h){",
    "  vec2 q = vec2(abs(p.x), p.y);",
    "  vec2 n = normalize(vec2(h.w, h.x));",
    "  float d = smax(q.x - h.x, dot(q - vec2(0.0, h.y + h.w), n), 0.05);",
    "  d = smax(d, abs(p.z) - h.z, 0.07);",
    "  d = smax(d, -p.y, 0.04);",
    "  vec3 c = abs(p - vec3(h.x*0.45, h.y + h.w*0.86, -h.z*0.35)) - vec3(0.075, 0.20, 0.075);",
    "  return min(d, length(max(c, 0.0)) + min(max(c.x, max(c.y, c.z)), 0.0) - 0.018);",
    "}",
    "const vec4 H1 = vec4(0.56, 0.92, 0.62, 0.62);",
    "const vec4 H2 = vec4(0.40, 0.58, 0.46, 0.46);",
    "const vec4 H3 = vec4(0.36, 1.02, 0.36, 0.52);",
    "vec3 l1(vec3 p){ p.xz = rot(-0.10)*p.xz; return p; }",
    "vec3 l2(vec3 p){ p -= vec3(1.10, 0.0, 0.50); p.xz = rot(0.30)*p.xz; return p; }",
    "vec3 l3(vec3 p){ p -= vec3(-1.04, 0.0, -0.10); p.xz = rot(0.22)*p.xz; return p; }",
    "vec3 world(vec3 p){ p.y += 0.98; p.xz = rot(-0.42 + 0.16*sin(T*0.22) + M.x*0.45)*p.xz; return p; }",
    "#ifdef ONE",
    "float map(vec3 p){ return house(l1(world(p)), H1); }",
    "#else",
    "float map(vec3 p){ p = world(p); return min(house(l1(p), H1), min(house(l2(p), H2), house(l3(p), H3))); }",
    "#endif",
    "float on(float t0){ return smoothstep(t0, t0 + 0.9, T)*(0.94 + 0.06*sin(T*2.3 + t0*7.0)); }",
    // lit panes: two columns of windows with glazing bars, and a door on the gable
    "float pane(vec2 q, vec2 c, vec2 s){ vec2 d = abs(q - c); vec2 e = smoothstep(s, s - 0.014, d); float bars = smoothstep(0.006, 0.014, d.x)*smoothstep(0.006, 0.014, abs(q.y - c.y - s.y*0.25)); return e.x*e.y*mix(0.25, 1.0, bars); }",
    "float lamp(float t0, float id){ return on(t0 + 1.7*fract(id*0.618 + 0.13)); }",
    "float panes(vec3 p, vec3 n, vec4 h, float t0){",
    "  if (n.y > 0.35) return 0.0;",
    "  bool front = abs(n.z) > 0.6;",
    "  vec2 q = front ? p.xy : p.zy;",
    "  float o = (front ? h.x : h.z)*0.47, y1 = h.y*0.75, z = clamp(h.y*0.98, 0.0, h.x*2.3), w = 0.0;",
    "  float side = step(0.0, q.x) + (front ? 0.0 : 5.0); vec2 m = vec2(abs(q.x), q.y);",
    "  w += pane(m, vec2(o, y1), vec2(0.105, 0.135)*z)*lamp(t0, 1.0 + side);",
    "  if (front) {",
    "    w += pane(q, vec2(0.0, h.y + h.w*0.34), vec2(0.085, 0.10))*lamp(t0, 4.0);",
    "    w += pane(q, vec2(o, h.y*0.30), vec2(0.105, 0.125)*z)*lamp(t0, 5.0);",
    "    vec2 d = abs(q - vec2(-o, h.y*0.21)); w += 0.75*step(d.x, 0.10)*step(d.y, h.y*0.21)*lamp(t0, 0.0);",
    "  } else w += pane(m, vec2(o, h.y*0.30), vec2(0.105, 0.125)*z)*lamp(t0, 3.0 + side);",
    "  return min(w, 1.0);",
    "}",
    "void pick(vec3 w, out vec3 l, out vec4 h, out vec3 tint, out float t0){",
    "  l = l1(w); h = H1; tint = vec3(0.10, 1.25, 1.30); t0 = 18.4;",
    "#ifndef ONE",
    "  float a = house(l1(w), H1), b = house(l2(w), H2), c = house(l3(w), H3);",
    "  if (b < a && b < c) { l = l2(w); h = H2; tint = vec3(1.50, 0.62, 0.05); t0 = 19.2; }",
    "  else if (c < a) { l = l3(w); h = H3; tint = vec3(1.35, 0.18, 0.52); t0 = 20.0; }",
    "#endif",
    "}",
    "vec3 localN(vec3 n, vec3 p){ vec3 w = world(p), l, k; vec4 h; float f; pick(w, l, h, k, f); vec3 l0 = l; pick(world(p + n*0.01), l, h, k, f); return normalize(l - l0); }",
    "const vec3 WARM = vec3(1.55, 0.70, 0.20);",
    "vec3 surface(vec3 p, vec3 rd, vec3 n, bool full){",
    "  vec3 l, tint; vec4 h; float t0; pick(world(p), l, h, tint, t0); float lit = on(t0);",
    "  float w = panes(l, localN(n, p), h, t0);",
    "  float fr = 0.05 + 0.95*pow(1.0 - max(dot(-rd, n), 0.0), 4.5);",
    "  vec3 glow = WARM*lit*(0.10 + 0.50*exp(-2.6*length((l - vec3(0.0, h.y*0.34, 0.0))*vec3(1.0, 0.9, 0.8))));",
    "  if (!full) return glow*mix(vec3(1.0), exp(-tint*1.55), 0.7) + exp(-tint*1.55)*0.05 + WARM*w*1.25 + env(reflect(rd, n))*fr*0.5;",
    "  vec3 rr = refract(rd, n, 0.70), q = p + rr*0.02; float th = 0.0; vec3 acc = vec3(0.0);",
    "  for (int i = 0; i < 18; i++) {",
    "    float d = -map(q); if (d < 0.0008 && i > 1) break;",
    "    float st = max(d, 0.045); q += rr*st; th += st;",
    "    vec3 k, tt; vec4 hh; float li; pick(world(q), k, hh, tt, li);",
    "    float r = length((k - vec3(0.0, hh.y*0.36, 0.0))*vec3(1.0, 0.75, 1.0));",
    "    acc += WARM*on(li)*st*(1.7*exp(-r*r*9.0) + 0.30*exp(-r*2.4));",
    "  }",
    "  vec3 n2 = -normal(q), back = env(reflect(rr, n2))*0.45; float c2 = dot(rr, n2), k = 1.0 - 2.04*(1.0 - c2*c2);",
    "  if (k > 0.0) back = mix(back, env(refract(rr, n2, 1.43)), smoothstep(0.0, 0.3, k));",
    "  vec3 hue = exp(-tint*1.55);",
    "  vec3 c = back*exp(-th*tint*1.5)*1.3 + acc*mix(vec3(1.0), hue, 0.62) + glow*0.25*hue + hue*(0.055 + 0.13*th) + hue*vec3(0.5, 0.75, 1.0)*0.16*max(n.y, 0.0);",
    "  c = mix(c, WARM*1.35 + vec3(0.10, 0.22, 0.12), w*0.82);",
    "  c = mix(c, env(reflect(rd, n)), fr*(1.0 - 0.5*w));",
    "  return c + vec3(1.0, 0.97, 0.9)*pow(max(dot(reflect(rd, n), normalize(vec3(0.45, 0.8, 0.6))), 0.0), 90.0)*0.7;",
    "}",
    "float march(vec3 ro, vec3 rd, float t, float tm, int n){ for (int i = 0; i < 80; i++) { if (i >= n || t > tm) return -1.0; float d = map(ro + rd*t); if (d < 0.0018) return t; t += d; } return -1.0; }",
    "bool ball(vec3 ro, vec3 rd, out float a, out float b){ vec3 o = ro - vec3(0.0, -0.15, 0.0); float k = dot(o, rd), e = k*k - dot(o, o) + 3.7; if (e < 0.0) return false; e = sqrt(e); a = max(-k - e, 0.0); b = -k + e; return b > 0.0; }",
    "void main(){",
    "  vec2 uv = (gl_FragCoord.xy - C*R)/min(R.x, R.y*1.15)*S;",
    "  vec3 ro = vec3(0.0, 1.55 + M.y*0.6, 8.4), rd = normalize(vec3(uv, -3.1)); rd.yz = rot(0.215 + M.y*0.07)*rd.yz;",
    "  vec3 col = vec3(0.043, 0.082, 0.090) + vec3(0.02, 0.07, 0.075)*exp(-dot(uv - vec2(0.4, 0.7), uv - vec2(0.4, 0.7))*0.8);",
    "  float a, b, t = -1.0; if (ball(ro, rd, a, b)) t = march(ro, rd, a, b, 80);",
    "  if (t > 0.0) { vec3 p = ro + rd*t; col = surface(p, rd, normal(p), true); }",
    "  else if (rd.y < 0.0) {",
    "    float tf = (-0.98 - ro.y)/rd.y; vec3 f = ro + rd*tf, w = world(f);",
    "    float r1 = length(l1(w).xz/vec2(1.0, 1.1)), r2 = length(l2(w).xz), r3 = length(l3(w).xz);",
    "    float fade = exp(-dot(f.xz, f.xz)*0.16);",
    "    vec3 pool = WARM*(on(18.4)*0.42*exp(-r1*1.5) + 0.0);",
    "#ifndef ONE",
    "    pool += WARM*(on(19.2)*0.30*exp(-r2*2.0) + on(20.0)*0.26*exp(-r3*2.1));",
    "#endif",
    "    vec3 fl = pool*0.9; vec3 rf = reflect(rd, vec3(0.0, 1.0, 0.0)) ; rf.x += 0.010*sin(f.z*11.0 + f.x*3.0 + T*0.6); rf = normalize(rf);",
    "    if (ball(f + rf*0.01, rf, a, b)) { float u = march(f, rf, max(a, 0.01), b, 44); if (u > 0.0) { vec3 p = f + rf*u; fl += surface(p, rf, normal(p), false)*0.42*exp(-(p.y + 0.98)*1.1); } }",
    "    col += fl*fade;",
    "  }",
    "  gl_FragColor = finish(col);",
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
    var one = canvas.dataset.form === "house";
    var prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }"));
    var fs = shader(gl.FRAGMENT_SHADER, (one ? "#define ONE\n" : "") + COMMON + "\n" + HOUSES);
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
    ["R", "T", "S", "M", "C"].forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });

    var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var fixed = canvas.dataset.time;              // used to make the poster images
    var quality = 1, visible = true, frame = 0, clock = 19, last = 0, slow = 0, shown = false;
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
      gl.uniform2f(u.R, canvas.width, canvas.height);
      gl.uniform1f(u.T, t);
      gl.uniform1f(u.S, one ? (wide ? 1.08 : 1.2) : (wide ? 1.62 : 1.50));
      gl.uniform2f(u.C, wide ? 0.72 : one ? 0.60 : 0.5, one ? (wide ? 0.50 : 0.56) : (wide ? 0.55 : 0.60));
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
        if (quality <= 0.36) { still = true; draw(Math.max(clock, 24)); return; }
        quality *= 0.6;
        size();
      }
      clock += Math.min(dt, 400) / 1000;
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
