import {
  AdditiveBlending, BackSide, BufferGeometry, CatmullRomCurve3, Color, Float32BufferAttribute, Group, Mesh, NormalBlending, PerspectiveCamera, Points, Scene,
  ShaderMaterial, SphereGeometry, TextureLoader, TubeGeometry, Vector3, WebGLRenderer, type Texture,
} from "three";
import { withBase } from "@/config/site";
import { points } from "./flat-globe";

const rad = Math.PI / 180;
const at = (lng: number, lat: number, r = 1) => new Vector3(Math.cos(lat * rad) * Math.sin(lng * rad) * r, Math.sin(lat * rad) * r, Math.cos(lat * rad) * Math.cos(lng * rad) * r);

const surface = {
  vertex: `varying vec2 vUv; varying vec3 vN; varying vec3 vP; varying vec3 vT;
    void main(){ vUv=uv; vN=normalize(normalMatrix*normal); vT=normalize(normalMatrix*vec3(position.z,0.,-position.x)+1e-5); vec4 p=modelViewMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*p; }`,
  fragment: `uniform sampler2D land,height,lights; uniform vec3 key; uniform float shown; varying vec2 vUv; varying vec3 vN; varying vec3 vP; varying vec3 vT;
    float h(vec2 u){ return texture2D(height,u).r; }
    void main(){
      vec3 N=normalize(vN), T=normalize(vT), B=cross(N,T), V=normalize(-vP);
      float L=smoothstep(.22,.78,texture2D(land,vUv).r), H=h(vUv); vec2 d=vec2(1./2048.,1./1024.);
      float dx=h(vUv+vec2(d.x,0.))-h(vUv-vec2(d.x,0.)), dy=h(vUv+vec2(0.,d.y))-h(vUv-vec2(0.,d.y));
      vec3 n=normalize(N-(T*dx+B*dy)*L*5.);
      float shore=smoothstep(.02,.5,texture2D(land,vUv,3.5).r);
      float day=dot(N,key), lit=smoothstep(-.28,.75,day), relief=max(dot(n,key),0.);
      vec3 sea=mix(vec3(.012,.035,.068),vec3(.03,.085,.13),shore);
      sea+=vec3(.55,.52,.42)*pow(max(dot(N,normalize(key+V)),0.),38.)*.28;
      float lat=abs(vUv.y-.5)*2.;
      vec3 ground=mix(vec3(.055,.19,.15),vec3(.36,.43,.33),smoothstep(.03,.42,H));
      ground=mix(ground,vec3(.60,.60,.52),smoothstep(.45,.9,H)); ground=mix(ground,vec3(.55,.60,.58),smoothstep(.74,.9,lat));
      /* The fine stipple keeps the character of the drawn globe. */
      float rows=300.; float row=floor(vUv.y*rows); float cols=max(1.,floor(rows*2.*sin((row+.5)/rows*3.14159)));
      vec2 cell=fract(vec2(vUv.x*cols,vUv.y*rows))-.5; float dotty=1.-smoothstep(.16,.30,length(cell));
      vec3 colour=mix(sea*(.35+lit*1.05), ground*(.16+relief*1.5)+vec3(.62,.66,.52)*dotty*(.035+.11*lit), L);
      vec2 grid=abs(fract(vUv*vec2(24.,12.)-.5)-.5)/fwidth(vUv*vec2(24.,12.)); colour+=vec3(.5,.6,.6)*(1.-min(min(grid.x,grid.y),1.))*.028*(1.-L);
      float glow=texture2D(lights,vUv).r; colour+=vec3(1.,.74,.38)*glow*(1.-lit*.72)*.95*L;
      float rim=pow(1.-max(dot(N,V),0.),3.2); colour+=mix(vec3(.10,.22,.25),vec3(.78,.68,.48),smoothstep(.1,.9,day))*rim*(.15+lit*.95);
      gl_FragColor=vec4(pow(colour,vec3(.82)),shown);
    }`,
};
const air = {
  vertex: `varying vec3 vN; varying vec3 vP; void main(){ vN=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*p; }`,
  fragment: `uniform vec3 key; uniform float shown; varying vec3 vN; varying vec3 vP;
    void main(){ float e=max(dot(normalize(vN),normalize(vP)),0.); float a=pow(smoothstep(0.,.46,e),2.8); float d=smoothstep(-.5,.9,dot(-normalize(vN)*-1.,key)); gl_FragColor=vec4(mix(vec3(.25,.45,.47),vec3(.80,.77,.62),d),a*(.08+.34*d)*shown); }`,
};

/** The globe as an object: real relief and coastlines, one warm key light, and the directory's places in gold. Returns its clean-up. */
export async function solidGlobe(canvas: HTMLCanvasElement, still: boolean, ready: () => void): Promise<() => void> {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  const loader = new TextureLoader();
  let textures: Texture[];
  try { textures = await Promise.all(["land", "height", "lights"].map((n) => loader.loadAsync(withBase(`/globe/${n}.webp`)))); } catch (e) { renderer.dispose(); throw e; }
  textures.forEach((t) => { t.anisotropy = 8; });
  const scene = new Scene(), camera = new PerspectiveCamera(24, 1, 0.1, 20), world = new Group(), tilt = new Group();
  camera.position.z = 5.35;
  const key = new Vector3(-0.62, 0.55, 0.62).normalize(), shown = { value: still ? 1 : 0 };
  const ball = new SphereGeometry(1, 128, 96); ball.rotateY(-Math.PI / 2);
  const earth = new Mesh(ball, new ShaderMaterial({ transparent: true, vertexShader: surface.vertex, fragmentShader: surface.fragment, uniforms: { land: { value: textures[0] }, height: { value: textures[1] }, lights: { value: textures[2] }, key: { value: key }, shown } }));
  const halo = new Mesh(new SphereGeometry(1.1, 96, 64), new ShaderMaterial({ transparent: true, depthWrite: false, side: BackSide, blending: NormalBlending, vertexShader: air.vertex, fragmentShader: air.fragment, uniforms: { key: { value: key }, shown } }));

  const spots = new BufferGeometry(); spots.setAttribute("position", new Float32BufferAttribute(points.flatMap(([lng, lat]) => at(lng, lat, 1.004).toArray()), 3));
  const size = { value: 1 };
  const gold = new Points(spots, new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { size, shown },
    vertexShader: `uniform float size; varying float f; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); f=smoothstep(.05,.45,dot(normalize(normalMatrix*position),normalize(-p.xyz))); gl_PointSize=size*(.55+.45*f); gl_Position=projectionMatrix*p; }`,
    fragmentShader: `uniform float shown; varying float f; void main(){ float r=length(gl_PointCoord-.5)*2.; float core=1.-smoothstep(.20,.30,r), ring=(1.-smoothstep(.0,.06,abs(r-.62)))*.45, soft=(1.-smoothstep(.0,1.,r))*.16; gl_FragColor=vec4(mix(vec3(.84,.69,.42),vec3(1.,.93,.76),core),max(core,max(ring,soft))*f*shown); }`,
  }));

  /* Decorative links between listed places. No real relationship is implied. */
  const time = { value: 0 }, arcs = new Group();
  points.forEach(([lng, lat], i) => {
    const [lng2, lat2] = points[(i * 7 + 11) % points.length]!, a = at(lng, lat), b = at(lng2, lat2), angle = a.angleTo(b);
    if (i % 3 || angle < 0.35 || angle > 1.5) return;
    const curve = new CatmullRomCurve3(Array.from({ length: 25 }, (_, k) => { const t = k / 24, s = Math.sin(angle); return a.clone().multiplyScalar(Math.sin((1 - t) * angle) / s).addScaledVector(b, Math.sin(t * angle) / s).multiplyScalar(1.003 + Math.sin(t * Math.PI) * angle * 0.17); }));
    arcs.add(new Mesh(new TubeGeometry(curve, 64, 0.0017, 5), new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { time, shown, phase: { value: (i * 0.37) % 1 }, tint: { value: new Color("#d9bd84") } },
      vertexShader: `varying float u; void main(){ u=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform float time,phase,shown; uniform vec3 tint; varying float u; void main(){ float at=fract(time*.085+phase)*1.5; float run=smoothstep(.20,.0,at-u)*step(u,at); float ends=smoothstep(0.,.08,u)*smoothstep(1.,.92,u); gl_FragColor=vec4(tint,(.24+run*.9)*ends*shown); }`,
    })));
  });
  world.add(earth, gold, arcs); tilt.add(world); tilt.rotation.set(20 * rad, 0, -7 * rad); scene.add(tilt, halo);
  world.rotation.y = -22 * rad;

  let frame = 0, last = 0, visible = false, drag: { x: number; y: number } | null = null, speed = 0;
  /* Without a graphics card every frame is drawn by the processor and holds up the page, so the globe rests there and turns only by hand. */
  let weak = false, late = 0;
  const rest = () => { weak = still = true; shown.value = 1; fit(); };
  const paint = (now: number) => {
    const gap = now - last, dt = Math.min(50, gap) / 1000; last = now;
    if (!still) { late = gap > 90 ? late + 1 : Math.max(0, late - 0.25); if (late > 8) rest(); }
    if (!still) { time.value += dt; shown.value = Math.min(1, shown.value + dt / 1.1); }
    if (!drag) { world.rotation.y += speed * dt + (still ? 0 : dt * 0.045); speed *= Math.exp(-dt * 2.4); }
    renderer.render(scene, camera);
    frame = visible && (!still || Math.abs(speed) > 0.01) ? requestAnimationFrame(paint) : 0;
  };
  const wake = () => { if (!frame && visible) { last = performance.now(); frame = requestAnimationFrame(paint); } };
  const fit = () => { const w = canvas.clientWidth; if (!w) return; const ratio = weak ? 0.75 : Math.min(1.75, devicePixelRatio || 1); renderer.setPixelRatio(ratio); renderer.setSize(w, w, false); size.value = Math.max(9, w / 48) * ratio; wake(); };
  const down = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY }; speed = 0; canvas.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => {
    if (!drag) return;
    const turn = (e.clientX - drag.x) / (canvas.clientWidth * 0.44);
    world.rotation.y += turn; speed = Math.max(-2.5, Math.min(2.5, turn * 40));
    if (e.pointerType === "mouse") tilt.rotation.x = Math.max(-0.5, Math.min(0.9, tilt.rotation.x + (e.clientY - drag.y) / canvas.clientWidth));
    drag = { x: e.clientX, y: e.clientY }; wake();
  };
  const up = () => { drag = null; wake(); };
  const resize = new ResizeObserver(fit), seen = new IntersectionObserver(([e]) => { visible = e!.isIntersecting; wake(); });
  if (!still && /swiftshader|llvmpipe|software|basic render/i.test(String(renderer.getContext().getParameter(renderer.getContext().getExtension("WEBGL_debug_renderer_info")?.UNMASKED_RENDERER_WEBGL ?? 7937)))) rest();
  resize.observe(canvas); seen.observe(canvas); fit();
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  ready();
  return () => {
    cancelAnimationFrame(frame); resize.disconnect(); seen.disconnect();
    canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up);
    scene.traverse((o) => { if (o instanceof Mesh || o instanceof Points) { o.geometry.dispose(); (o.material as ShaderMaterial).dispose(); } });
    textures.forEach((t) => t.dispose()); renderer.dispose();
  };
}
