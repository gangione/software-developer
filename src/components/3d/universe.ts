import {
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from "three";
import {
  atmosphere,
  backgroundVertex,
  starFragment,
  starVertex,
} from "./spaceShaders";

function randomSequence() {
  let seed = 202611;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// Size, intensity, temperature and scintillation phase per star.
function particles(
  count: number,
  generate: (i: number, rand: () => number) => number[],
  material: ShaderMaterial
) {
  const rand = randomSequence();
  const position = new Float32Array(count * 3);
  const data = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const [x, y, z, size, brightness, color] = generate(i, rand);
    position.set([x, y, z], i * 3);
    data.set([size, brightness, color, rand()], i * 4);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(position, 3));
  geometry.setAttribute("star", new Float32BufferAttribute(data, 4));
  return new Points(geometry, material);
}

function sphereDust(material: ShaderMaterial) {
  return particles(
    19500,
    (i, rand) => {
      const longitude = (rand() - 0.5) * 1.95;
      const latitude = (rand() - 0.5) * 1.16;
      const spread = i % 7 === 0 ? 0.077 : 0.011;
      const radius = 1 + (rand() + rand() + rand() - 1.5) * spread;
      const plane = Math.cos(latitude) * radius;
      const size = Math.pow(rand(), 7);
      const depth = Math.exp(-Math.abs(latitude) * 2.35);
      return [
        plane * Math.sin(longitude),
        plane * Math.cos(longitude),
        radius * Math.sin(latitude),
        2.1 + size * 12.5 + (i % 67 === 0 ? 15 : 0),
        (0.46 + size * 1.7) * depth * (0.35 + rand()),
        rand(),
      ];
    },
    material
  );
}

export function mountUniverse(canvas: HTMLCanvasElement, shell: boolean) {
  const context = canvas.getContext("webgl2", {
    alpha: false,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!context) return;

  const renderer = new WebGLRenderer({ canvas, context });
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 40);
  camera.position.z = 10;
  const smallScreen = window.matchMedia("(max-width: 759px)");
  const origin = new Vector2();
  const dimensions = new Vector2();
  const uniforms = {
    origin: { value: origin },
    dimensions: { value: dimensions },
    radius: { value: 1 },
    time: { value: 0 },
    strength: { value: 1 },
    travel: { value: 0 },
    falloff: { value: 1 },
    pixelRatio: { value: 1 },
  };
  const sky = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      vertexShader: backgroundVertex,
      fragmentShader: atmosphere,
      uniforms,
      depthWrite: false,
      depthTest: false,
    })
  );
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  scene.add(sky);
  const starMaterial = new ShaderMaterial({
    vertexShader: starVertex,
    fragmentShader: starFragment,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    uniforms,
  });
  const dust = sphereDust(starMaterial);
  scene.add(dust);

  const skyMaterial = new ShaderMaterial({
    defines: { DISTANT_STARS: 1 },
    vertexShader: starVertex,
    fragmentShader: starFragment,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    uniforms,
  });
  let background: Points<BufferGeometry, ShaderMaterial>;
  let columns = 0,
    rows = 0;

  // Jitter within cells so the field stays sparse on every viewport.
  function placeStars(width: number, height: number) {
    const spacing = smallScreen.matches ? 43 : 51;
    const cols = Math.ceil(width / spacing);
    const lines = Math.ceil(height / spacing);
    if (cols === columns && lines === rows) return;
    if (background) {
      scene.remove(background);
      background.geometry.dispose();
    }
    columns = cols;
    rows = lines;
    background = particles(
      columns * rows,
      (i, rand) => {
        const bright = Math.pow(rand(), 5);
        return [
          ((i % columns) + 0.12 + rand() * 0.76) / columns - 0.5,
          (Math.floor(i / columns) + 0.12 + rand() * 0.76) / rows - 0.5,
          rand() - 4,
          4.25 + bright * 9.4,
          (0.34 + bright * 0.66) * (0.42 + rand() * 0.58),
          rand(),
        ];
      },
      skyMaterial
    );
    scene.add(background);
  }

  const hero = canvas.closest("section")!;
  const landing = canvas.closest(".landing");
  const terminal = shell ? hero.querySelector(".terminal") : null;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = new Vector2();
  const smoothed = new Vector2();
  let last = 0,
    elapsed = 0,
    frame = 0;
  let heroLine = 0,
    contactLine = 0,
    heroHeight = 1,
    height = 1,
    scale = 1;
  let scrollPosition = 0;

  function render() {
    const { x, y } = smoothed;
    const page = shell ? 0 : window.scrollY;
    // Keep the two horizons aligned with the page while the distant field
    // drifts more slowly. Reuse the same sphere when it reappears at contact.
    const closing =
      !shell && page + height * 0.5 > (heroLine + contactLine) * 0.5;
    const line = (closing ? contactLine : heroLine) - page;
    const falloff = closing ? 98 : heroHeight - heroLine;
    const strength =
      line + falloff > 0 && line < height + heroHeight
        ? closing
          ? 0.76
          : 1
        : 0;
    scrollPosition = page;
    origin.set(0.5, 1 - line / height);
    uniforms.time.value = elapsed;
    uniforms.travel.value = page / height;
    uniforms.strength.value = strength;
    uniforms.falloff.value = falloff / scale;
    background.position.set(
      x * 0.01 * dimensions.x,
      -y * 0.01 * dimensions.y,
      0
    );
    dust.visible = strength > 0;
    dust.position.y = (origin.y - 0.5) * dimensions.y - uniforms.radius.value;
    dust.rotation.y = Math.sin(elapsed * 0.14) * 0.048 + x * 0.046;
    dust.rotation.x = y * 0.046 + Math.cos(elapsed * 0.2) * 0.012;
    renderer.render(scene, camera);
  }

  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (w < 1 || h < 1) return;
    const ratio = Math.min(
      window.devicePixelRatio,
      1.75,
      Math.sqrt(2600000 / (w * h))
    );
    const mobile = smallScreen.matches;
    placeStars(w, h);
    dust.geometry.setDrawRange(0, mobile ? 6500 : Infinity);
    uniforms.pixelRatio.value = ratio * (mobile ? 0.76 : 1);
    if (w !== scale * 2 || h !== height || renderer.getPixelRatio() !== ratio) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
    }
    height = h;
    scale = w * 0.5;
    heroHeight = hero.clientHeight;
    heroLine = heroHeight * 0.713;
    if (terminal) {
      const top =
        terminal.getBoundingClientRect().top -
        canvas.getBoundingClientRect().top;
      heroLine = top - parseFloat(getComputedStyle(terminal).marginTop) / 2;
    }
    contactLine = (landing?.clientHeight ?? h) - 98;
    dimensions.set(w / scale, h / scale);
    camera.left = -dimensions.x / 2;
    camera.right = dimensions.x / 2;
    camera.top = dimensions.y / 2;
    camera.bottom = -dimensions.y / 2;
    camera.updateProjectionMatrix();
    background.scale.set(dimensions.x * 1.05, dimensions.y * 1.05, 1);
    const radius = Math.max(1.24, (w / heroHeight) * 1.02);
    uniforms.radius.value = radius;
    dust.scale.setScalar(radius);
    render();
    canvas.dataset.ready = "true";
  }

  function animate(ms: number) {
    frame = requestAnimationFrame(animate);
    const delta = (ms - last) / 1000;
    if (delta < 1 / 32 && (shell || scrollPosition === window.scrollY)) return;
    last = ms;
    elapsed += Math.min(0.06, delta) * (reduce.matches ? 0.15 : 1);
    smoothed.lerp(pointer, 0.09);
    render();
  }
  function refresh() {
    cancelAnimationFrame(frame);
    if (!document.hidden) frame = requestAnimationFrame(animate);
  }
  function move(event: PointerEvent) {
    if (reduce.matches) return;
    pointer.set(
      (2 * event.clientX) / window.innerWidth - 1,
      (2 * event.clientY) / window.innerHeight - 1
    );
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  observer.observe(hero);
  if (landing) observer.observe(landing);
  if (terminal) observer.observe(terminal);
  window.addEventListener("pointermove", move, { passive: true });
  document.addEventListener("visibilitychange", refresh);
  resize();
  refresh();
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    delete canvas.dataset.ready;
    window.removeEventListener("pointermove", move);
    document.removeEventListener("visibilitychange", refresh);
    scene.traverse((obj) => {
      if (obj instanceof Mesh || obj instanceof Points) {
        obj.geometry.dispose();
        obj.material.dispose();
      }
    });
    renderer.dispose();
  };
}
