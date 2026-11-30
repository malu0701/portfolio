import {
  CanvasTexture,
  Euler,
  Group,
  HalfFloatType,
  LinearFilter,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  UnsignedByteType,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
  BackSide,
  FrontSide,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const MODEL_URL = 'https://motionsites.org/assets/prompt-media/fa96096e78c8153a70d2.glb';
const HEADLINE = ['Explore', 'New', 'Ideas'];
const VIEW_ANGLES = [
  [-0.18, -0.7, -0.12],
  [-0.42, 0.62, 0.18],
  [0.35, 1.12, -0.24],
];
const MAX_DRAWING_PIXELS = 2_000_000;
const MOBILE_DRAWING_PIXELS = 900_000;
const FRAME_SECONDS = 1 / 60;
const BACKDROP_EDGE = '#19171c';
const BACKDROP_GLOW = '#362832';
const HEADLINE_COLOR = '#f2eee5';
const AXIS_X = new Vector3(1, 0, 0);
const AXIS_Y = new Vector3(0, 1, 0);

const backdropVertex = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const backdropFragment = /* glsl */ `
  uniform sampler2D uTex;
  varying vec2 vUv;

  void main() {
    gl_FragColor = texture2D(uTex, vUv);
    #include <colorspace_fragment>
  }
`;

const glassVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vEye;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vEye = normalize(mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const glassFragment = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec2 uResolution;
  uniform float uIorR;
  uniform float uIorY;
  uniform float uIorG;
  uniform float uIorC;
  uniform float uIorB;
  uniform float uIorP;
  uniform float uRefractPower;
  uniform float uChromatic;
  uniform float uSaturation;
  uniform float uShininess;
  uniform float uDiffuseness;
  uniform float uFresnelPower;
  uniform float uBackside;
  uniform vec3 uLight;
  varying vec3 vNormal;
  varying vec3 vEye;

  float specular(vec3 n, vec3 eye, vec3 light, float shininess, float diffuseness) {
    vec3 lightDirection = normalize(-light);
    vec3 halfway = normalize(lightDirection - eye);
    return pow(max(dot(n, halfway), 0.0), shininess)
      + max(dot(n, lightDirection), 0.0) * diffuseness;
  }

  vec3 sampleBand(vec2 uv, vec2 refraction, float slide) {
    return texture2D(uTexture, uv + refraction * (uRefractPower + slide) * uChromatic).rgb;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / uResolution;
    vec3 n = normalize(vNormal);
    if (uBackside > 0.5) n = -n;
    vec3 eye = normalize(vEye);
    vec2 refrR = refract(eye, n, 1.0 / uIorR).xy;
    vec2 refrY = refract(eye, n, 1.0 / uIorY).xy;
    vec2 refrG = refract(eye, n, 1.0 / uIorG).xy;
    vec2 refrC = refract(eye, n, 1.0 / uIorC).xy;
    vec2 refrB = refract(eye, n, 1.0 / uIorB).xy;
    vec2 refrP = refract(eye, n, 1.0 / uIorP).xy;

    const int SAMPLES = 16;
    vec3 color = vec3(0.0);
    for (int i = 0; i < SAMPLES; i++) {
      float slide = float(i) / float(SAMPLES) * 0.045;
      float r = sampleBand(uv, refrR, slide).r * 0.5;
      float y = dot(sampleBand(uv, refrY, slide), vec3(2.0, 2.0, -1.0)) / 6.0;
      float g = sampleBand(uv, refrG, slide * 2.0).g * 0.5;
      float c = dot(sampleBand(uv, refrC, slide * 2.5), vec3(-1.0, 2.0, 2.0)) / 6.0;
      float b = sampleBand(uv, refrB, slide * 3.0).b * 0.5;
      float p = dot(sampleBand(uv, refrP, slide), vec3(2.0, -1.0, 2.0)) / 6.0;
      color += vec3(
        r + (2.0 * p + 2.0 * y - c) / 3.0,
        g + (2.0 * y + 2.0 * c - p) / 3.0,
        b + (2.0 * c + 2.0 * p - y) / 3.0
      );
    }
    color /= float(SAMPLES);
    float luma = dot(color, vec3(0.2125, 0.7154, 0.0721));
    color = mix(vec3(luma), color, uSaturation);

    float shine = specular(n, eye, uLight, uShininess, uDiffuseness)
      + 0.6 * specular(n, eye, vec3(1.0, 1.0, -1.0), uShininess * 0.6, uDiffuseness * 0.5);
    color += shine * mix(1.0, 0.35, uBackside);
    float fresnel = pow(clamp(1.0 + dot(eye, n), 0.0, 1.0), uFresnelPower);
    color = mix(color, vec3(1.0), fresnel * mix(0.55, 0.25, uBackside));
    color += vec3(0.004, 0.005, 0.007);

    gl_FragColor = vec4(max(color, vec3(0.0)), 1.0);
    #include <colorspace_fragment>
  }
`;

function makeGlassMaterial(texture, resolution, backside) {
  return new ShaderMaterial({
    vertexShader: glassVertex,
    fragmentShader: glassFragment,
    side: backside ? BackSide : FrontSide,
    toneMapped: false,
    uniforms: {
      uTexture: { value: texture },
      uResolution: { value: resolution },
      uIorR: { value: 1.15 },
      uIorY: { value: 1.16 },
      uIorG: { value: 1.18 },
      uIorC: { value: 1.22 },
      uIorB: { value: 1.22 },
      uIorP: { value: 1.22 },
      uRefractPower: { value: backside ? 0.22 : 0.30 },
      uChromatic: { value: 0.5 },
      uSaturation: { value: 0.86 },
      uShininess: { value: 90 },
      uDiffuseness: { value: 0.02 },
      uFresnelPower: { value: 5 },
      uLight: { value: new Vector3(-1, 1, 1) },
      uBackside: { value: backside ? 1 : 0 },
    },
  });
}

function drawHeadline(context, width, height, resolution, mobile) {
  context.canvas.width = resolution.x;
  context.canvas.height = resolution.y;
  context.setTransform(resolution.x / width, 0, 0, resolution.y / height, 0, 0);
  const glow = context.createRadialGradient(
    width * 0.6, height * 0.37, 0,
    width * 0.6, height * 0.37, Math.max(width, height) * 0.64,
  );
  glow.addColorStop(0, BACKDROP_GLOW);
  glow.addColorStop(1, BACKDROP_EDGE);
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);

  let fontSize = Math.min(height * 0.21, width * (mobile ? 0.21 : 0.118));
  const font = (size) => `800 ${size}px Poppins, Inter, Arial, sans-serif`;
  context.font = font(fontSize);
  const widest = Math.max(...HEADLINE.map((word) => context.measureText(word).width));
  const maxWidth = width * (mobile ? 0.9 : 0.5);
  fontSize *= Math.min(1, maxWidth / widest);

  context.font = font(fontSize);
  context.fillStyle = HEADLINE_COLOR;
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  const x = width * (mobile ? 0.5 : 0.505);
  const y = height * (mobile ? 0.45 : 0.468);
  HEADLINE.forEach((word, index) => {
    context.fillText(word, x, y + fontSize * (0.35 + (index - 1) * 1.07));
  });
}

function modelGeometry(scene) {
  const parts = [];
  scene.updateMatrixWorld(true);

  try {
    scene.traverse((object) => {
      if (!object.isMesh || !object.geometry.attributes.position) return;
      const source = object.geometry.clone();
      try {
        Object.keys(source.attributes).forEach((name) => {
          if (name !== 'position') source.deleteAttribute(name);
        });
        source.morphAttributes = {};
        const geometry = mergeVertices(source, 1e-4);
        parts.push(geometry);
        geometry.computeVertexNormals();
        geometry.applyMatrix4(object.matrixWorld);
      } finally {
        source.dispose();
      }
    });

    const merged = parts.length && mergeGeometries(parts);
    if (!merged) return null;
    merged.computeBoundingBox();
    const size = merged.boundingBox.getSize(new Vector3());
    const largest = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(largest) || largest <= 0) {
      merged.dispose();
      return null;
    }
    merged.center();
    merged.scale(1 / largest, 1 / largest, 1 / largest);
    return merged;
  } finally {
    parts.forEach((part) => part.dispose());
  }
}

function disposeModel(scene) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  scene.traverse((object) => {
    if (!object.isMesh) return;
    geometries.add(object.geometry);
    const meshMaterials = Array.isArray(object.material) ? object.material : [object.material];
    meshMaterials.forEach((material) => {
      if (!material) return;
      materials.add(material);
      Object.values(material).forEach((value) => {
        if (value?.isTexture) textures.add(value);
      });
    });
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  textures.forEach((texture) => texture.dispose());
}

/** Owns the canvas and returns controls for the surrounding React hero. */
export function createGlassScene(canvas, { onReady, onUnavailable } = {}) {
  const headlineCanvas = document.createElement('canvas');
  const context = headlineCanvas.getContext('2d');
  if (!context) throw new Error('Unable to create the headline texture.');

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setClearColor(BACKDROP_EDGE, 1);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.debug.onShaderError = () => { throw new Error('Unable to render the glass material.'); };

  const camera = new PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.z = 10;
  const scene = new Scene();
  const pivot = new Group();
  const spinner = new Group();
  const viewRotation = (index) => new Quaternion().setFromEuler(new Euler(...VIEW_ANGLES[index]));
  spinner.quaternion.copy(viewRotation(1));
  scene.add(pivot);
  pivot.add(spinner);

  const backdrop = new Scene();
  const headline = new CanvasTexture(headlineCanvas);
  headline.colorSpace = SRGBColorSpace;
  headline.minFilter = LinearFilter;
  headline.magFilter = LinearFilter;
  headline.generateMipmaps = false;
  const backdropMaterial = new ShaderMaterial({
    vertexShader: backdropVertex,
    fragmentShader: backdropFragment,
    uniforms: { uTex: { value: headline } },
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const backdropMesh = new Mesh(new PlaneGeometry(2, 2), backdropMaterial);
  backdropMesh.frustumCulled = false;
  backdrop.add(backdropMesh);

  const targetType = renderer.extensions.has('EXT_color_buffer_float') ? HalfFloatType : UnsignedByteType;
  const backTarget = new WebGLRenderTarget(1, 1, { type: targetType, depthBuffer: false });
  const frontTarget = new WebGLRenderTarget(1, 1, { type: targetType });
  const resolution = new Vector2();
  const backMaterial = makeGlassMaterial(backTarget.texture, resolution, true);
  const frontMaterial = makeGlassMaterial(frontTarget.texture, resolution, false);
  const cube = new Mesh(new RoundedBoxGeometry(1, 1, 1, 8, 0.12), frontMaterial);
  spinner.add(cube);

  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarsePointer = window.matchMedia('(pointer: coarse)');
  const rotation = new Quaternion();
  const inertia = new Vector2();
  let releasedAt = performance.now();
  let previousFrame = null;
  let pointer = null;
  let spin = 0;
  let targetView = null;
  let frameId = 0;
  let fontTimer = 0;
  let visible = true;
  let fontsReady = false;
  let layoutDirty = true;
  let backdropDirty = true;
  let paused = false;
  let ready = false;
  let disposed = false;

  function applyRotation(horizontal, vertical) {
    spinner.quaternion.premultiply(rotation.setFromAxisAngle(AXIS_Y, horizontal));
    spinner.quaternion.premultiply(rotation.setFromAxisAngle(AXIS_X, vertical));
  }

  function canAnimate() {
    return !paused && !motionPreference.matches;
  }

  function schedule() {
    if (!disposed && fontsReady && visible && !document.hidden && !frameId) {
      frameId = requestAnimationFrame(renderFrame);
    }
  }

  function stop() {
    cancelAnimationFrame(frameId);
    frameId = 0;
    previousFrame = null;
  }

  function markLayoutDirty() {
    layoutDirty = true;
    schedule();
  }

  function layout() {
    const { width, height } = canvas.getBoundingClientRect();
    if (width < 1 || height < 1) return false;
    const mobile = width < 768 || width / height < 1;
    const pixelBudget = mobile || coarsePointer.matches ? MOBILE_DRAWING_PIXELS : MAX_DRAWING_PIXELS;
    const dpr = Math.min(
      window.devicePixelRatio || 1,
      2,
      Math.sqrt(pixelBudget / (width * height)),
      renderer.capabilities.maxTextureSize / Math.max(width, height),
    );
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    renderer.getDrawingBufferSize(resolution);
    backTarget.setSize(resolution.x, resolution.y);
    frontTarget.setSize(resolution.x, resolution.y);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    const visibleHeight = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.z;
    const visibleWidth = visibleHeight * camera.aspect;
    const screenX = mobile ? 0.5 : 0.517;
    const screenY = mobile ? 0.45 : 0.488;
    const edgePixels = Math.min(height * 0.44, width * (mobile ? 0.45 : 0.29));
    pivot.position.set((screenX - 0.5) * visibleWidth, (0.5 - screenY) * visibleHeight, 0);
    pivot.scale.setScalar(edgePixels / height * visibleHeight);

    // The GPU allocation uses the original canvas dimensions until it is released.
    if (headlineCanvas.width !== resolution.x || headlineCanvas.height !== resolution.y) {
      headline.dispose();
    }
    drawHeadline(context, width, height, resolution, mobile);
    headline.needsUpdate = true;
    backdropDirty = true;
    layoutDirty = false;
    return true;
  }

  function updateRotation(now, frames) {
    if (pointer || !canAnimate()) return;

    if (targetView) {
      spinner.quaternion.slerp(targetView, 1 - Math.pow(0.89, frames));
      if (spinner.quaternion.angleTo(targetView) < 0.001) {
        spinner.quaternion.copy(targetView);
        targetView = null;
        releasedAt = now;
      }
      return;
    }

    if (spin !== 0) {
      const step = Math.abs(spin) < 0.0005 ? spin : spin * Math.min(1, 0.09 * frames);
      spin -= step;
      applyRotation(step, 0);
      releasedAt = now;
      return;
    }

    const damping = Math.pow(0.94, frames);
    const blend = Math.min(1, Math.max(0, (now - releasedAt - 600) / 1000));
    applyRotation((inertia.x + blend * 0.0035) * frames, (inertia.y + blend * 0.0012) * frames);
    inertia.multiplyScalar(damping);
  }

  function renderFrame(now) {
    frameId = 0;
    if (disposed || !visible || document.hidden) return;

    try {
      if (layoutDirty && !layout()) return;
      const seconds = previousFrame === null ? FRAME_SECONDS : Math.min((now - previousFrame) / 1000, 0.05);
      previousFrame = now;
      updateRotation(now, seconds / FRAME_SECONDS);

      // The un-refracted text target can be reused until the headline changes.
      renderer.autoClear = true;
      if (backdropDirty) {
        renderer.setRenderTarget(backTarget);
        renderer.render(backdrop, camera);
        backdropDirty = false;
      }

      renderer.setRenderTarget(frontTarget);
      renderer.render(backdrop, camera);
      renderer.autoClear = false;
      cube.material = backMaterial;
      renderer.render(scene, camera);

      renderer.setRenderTarget(null);
      renderer.autoClear = true;
      renderer.render(backdrop, camera);
      renderer.autoClear = false;
      renderer.clearDepth();
      cube.material = frontMaterial;
      renderer.render(scene, camera);
      renderer.autoClear = true;

      if (!ready) {
        ready = true;
        onReady?.();
      }
    } catch (error) {
      unavailable(error);
      return;
    }

    if (canAnimate() && !pointer) schedule();
  }

  function cancelMomentum() {
    inertia.set(0, 0);
    spin = 0;
    targetView = null;
  }

  function pointerDown(event) {
    if (pointer || !event.isPrimary || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, time: performance.now() };
    cancelMomentum();
    canvas.classList.add('dragging');
  }

  function pointerMove(event) {
    if (pointer?.id !== event.pointerId) return;
    const now = performance.now();
    const horizontal = (event.clientX - pointer.x) * 0.008;
    const vertical = (event.clientY - pointer.y) * 0.008;
    const sampleFrames = Math.max(0.5, (now - pointer.time) / 1000 / FRAME_SECONDS);
    inertia.set(horizontal / sampleFrames, vertical / sampleFrames).clampLength(0, 0.2);
    pointer = { id: pointer.id, x: event.clientX, y: event.clientY, time: now };
    applyRotation(horizontal, vertical);
    schedule();
  }

  function pointerEnd(event) {
    if (pointer?.id !== event.pointerId) return;
    releasedAt = performance.now();
    if (event.type !== 'pointerup' || releasedAt - pointer.time > 100) inertia.set(0, 0);
    pointer = null;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    canvas.classList.remove('dragging');
    previousFrame = null;
    schedule();
  }

  function refreshVisibility() {
    if (visible && !document.hidden) schedule();
    else stop();
  }

  function refreshMotion() {
    if (!canAnimate()) {
      cancelMomentum();
      stop();
    }
    releasedAt = performance.now();
    schedule();
  }

  const sizeObserver = new ResizeObserver(markLayoutDirty);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refreshVisibility();
  });
  const pointerEvents = {
    pointerdown: pointerDown,
    pointermove: pointerMove,
    pointerup: pointerEnd,
    pointercancel: pointerEnd,
    lostpointercapture: pointerEnd,
  };

  function unavailable(error) {
    dispose();
    onUnavailable?.(error);
  }

  function contextLost(event) {
    event.preventDefault();
    unavailable(new Error('The WebGL context was lost.'));
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    stop();
    clearTimeout(fontTimer);
    sizeObserver.disconnect();
    visibilityObserver.disconnect();
    window.removeEventListener('resize', markLayoutDirty);
    document.removeEventListener('visibilitychange', refreshVisibility);
    document.fonts?.removeEventListener('loadingdone', markLayoutDirty);
    motionPreference.removeEventListener('change', refreshMotion);
    coarsePointer.removeEventListener('change', markLayoutDirty);
    canvas.removeEventListener('webglcontextlost', contextLost);
    Object.entries(pointerEvents).forEach(([name, listener]) => canvas.removeEventListener(name, listener));
    if (pointer && canvas.hasPointerCapture(pointer.id)) canvas.releasePointerCapture(pointer.id);
    canvas.classList.remove('dragging');
    cube.geometry.dispose();
    backdropMesh.geometry.dispose();
    backdropMaterial.dispose();
    backMaterial.dispose();
    frontMaterial.dispose();
    headline.dispose();
    backTarget.dispose();
    frontTarget.dispose();
    renderer.dispose();
  }

  sizeObserver.observe(canvas);
  visibilityObserver.observe(canvas);
  window.addEventListener('resize', markLayoutDirty);
  document.addEventListener('visibilitychange', refreshVisibility);
  document.fonts?.addEventListener('loadingdone', markLayoutDirty);
  motionPreference.addEventListener('change', refreshMotion);
  coarsePointer.addEventListener('change', markLayoutDirty);
  canvas.addEventListener('webglcontextlost', contextLost);
  Object.entries(pointerEvents).forEach(([name, listener]) => canvas.addEventListener(name, listener));

  const fontLoading = document.fonts
    ? Promise.allSettled([document.fonts.load('800 100px Poppins'), document.fonts.ready])
    : Promise.resolve();
  const fontDeadline = new Promise((resolve) => { fontTimer = setTimeout(resolve, 2500); });
  Promise.race([fontLoading, fontDeadline]).then(() => {
    clearTimeout(fontTimer);
    fontsReady = true;
    releasedAt = performance.now();
    schedule();
  });

  new GLTFLoader().loadAsync(MODEL_URL).then(({ scene: model }) => {
    try {
      if (disposed) return;
      const geometry = modelGeometry(model);
      if (!geometry) return;
      cube.geometry.dispose();
      cube.geometry = geometry;
      schedule();
    } finally {
      disposeModel(model);
    }
  }).catch(() => {
    // The procedural rounded cube is already in use when the model is unavailable.
  });

  return {
    rotate(direction) {
      if (disposed || !direction) return;
      inertia.set(0, 0);
      targetView = null;
      const turn = Math.sign(direction) * Math.PI / 2;
      if (canAnimate()) spin += turn;
      else applyRotation(turn, 0);
      schedule();
    },
    setView(index) {
      if (disposed || !VIEW_ANGLES[index]) return;
      cancelMomentum();
      const view = viewRotation(index);
      if (canAnimate()) targetView = view;
      else spinner.quaternion.copy(view);
      schedule();
    },
    setPaused(value) {
      if (disposed || paused === value) return;
      paused = value;
      refreshMotion();
    },
    dispose,
  };
}
