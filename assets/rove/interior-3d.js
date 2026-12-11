import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const canvas = document.querySelector(".interior-canvas");
const status = document.querySelector(".model-status");
const journey = document.querySelector(".journey");
let renderer;
let ready = false;

const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => value * value * (3 - 2 * value);
const portion = (value, a, b) => smooth(clamp((value - a) / (b - a)));
const mix = THREE.MathUtils.lerp;

function combineModel(root) {
  root.updateMatrixWorld(true);
  const groups = new Map();
  root.traverse(object => {
    if (!object.isMesh) return;
    const geometry = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone();
    geometry.applyMatrix4(object.matrixWorld);
    for (const name of Object.keys(geometry.attributes)) {
      if (!["position", "normal", "uv"].includes(name)) geometry.deleteAttribute(name);
    }
    if (!geometry.attributes.normal) geometry.computeVertexNormals();
    if (!geometry.attributes.uv) {
      geometry.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(geometry.attributes.position.count * 2), 2));
    }
    const material = object.material;
    if (!groups.has(material)) groups.set(material, []);
    groups.get(material).push(geometry);
  });
  const model = new THREE.Group();
  for (const [material, geometries] of groups) {
    const geometry = mergeGeometries(geometries);
    const mesh = new THREE.Mesh(geometry, material);
    const backdrop = material.name === "Continuous lake panorama";
    mesh.castShadow = !material.transparent && !backdrop;
    mesh.receiveShadow = !material.transparent && !backdrop;
    model.add(mesh);
    geometries.forEach(item => item.dispose());
  }
  return model;
}

function initialize() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#c2ccca");
  const camera = new THREE.PerspectiveCamera(62, 1, .035, 150);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = new RoomEnvironment();
  const environmentMap = pmrem.fromScene(environment, .04);
  scene.environment = environmentMap.texture;
  scene.environmentIntensity = .65;
  environment.dispose();
  pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xdbe8f0, 0x827160, 1.15));

  const daylight = new THREE.DirectionalLight(0xfff3df, 2);
  daylight.position.set(-5, 3, -3);
  daylight.castShadow = true;
  daylight.shadow.mapSize.set(2048, 2048);
  Object.assign(daylight.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: .1, far: 20 });
  daylight.shadow.bias = -.0004;
  daylight.shadow.normalBias = .015;
  scene.add(daylight);
  scene.add(new THREE.AmbientLight(0xffe8c9, .3));
  for (const z of [-1, .8, 2.2]) {
    const light = new THREE.PointLight(0xffe4c7, 1.6, 3, 2);
    light.position.set(.33, 1.89, z);
    scene.add(light);
  }

  function resize() {
    const width = journey.clientWidth;
    const height = journey.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(journey);
  resize();

  new GLTFLoader().load("./assets/rove-interior.glb", gltf => {
    const model = combineModel(gltf.scene);
    scene.add(model);
    ready = true;
    status.hidden = true;
    canvas.setAttribute("aria-label", "사진을 참고해 모델링한 캠핑카 내부 3D 공간");
  }, undefined, () => {
    status.textContent = "3D 공간을 불러오지 못했어요. 새로고침해 주세요.";
  });

  let previousPosition = -1;
  let previousAspect = -1;
  function render() {
    const position = window.roveInteriorProgress || 0;
    if (ready && position >= 3.3 && (position !== previousPosition || previousAspect !== camera.aspect)) {
      const approach = portion(position, 4, 6.3);
      const closeup = portion(position, 6.3, 8.45);
      const drift = Math.sin(approach * Math.PI) * .12;
      const start = new THREE.Vector3(mix(.025, .13, approach) + drift, mix(1.57, 1.46, approach), mix(3.1, -.55, approach));
      const end = new THREE.Vector3(.13, 1.28, -2.08);
      camera.position.copy(start.lerp(end, closeup));
      const look = new THREE.Vector3(mix(0, .13, approach), mix(1.13, 1.28, closeup), mix(-1.6, -2.404, approach));
      camera.lookAt(look);
      camera.fov = mix(62, 44, closeup);
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      previousPosition = position;
      previousAspect = camera.aspect;
    }
    requestAnimationFrame(render);
  }
  render();
}

try {
  initialize();
} catch {
  status.textContent = "이 브라우저에서 3D 표시를 시작하지 못했어요.";
}
