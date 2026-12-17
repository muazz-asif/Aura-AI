import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ShoppingBag,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  STUDIO_3D_MODELS,
  STUDIO_SWATCHES,
  formatPkr,
} from '../data/catalog';
import { FabricFinish, GarmentModelType } from '../types/store';
import {
  GarmentHandles,
  buildGarmentModel,
  updateGarmentAppearance,
} from './three/garmentBuilder';

interface ThreeProductViewerProps {
  onAddConfiguredToCart: (payload: {
    linkedProductId: string;
    colorName: string;
    colorHex: string;
    size: string;
  }) => void;
  onInspectProduct: (productId: string) => void;
}

type CameraPreset = 'studio' | 'front' | 'detail' | 'back';

const PRESET_POSITIONS: Record<CameraPreset, [number, number, number]> = {
  studio: [2.1, 1.85, 3.05],
  front: [0, 1.55, 3.55],
  detail: [0.85, 2.05, 1.85],
  back: [-0.25, 1.65, -3.45],
};

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      10,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, 'rgba(5, 8, 22, 0.55)');
    grad.addColorStop(0.55, 'rgba(11, 18, 38, 0.24)');
    grad.addColorStop(1, 'rgba(11, 18, 38, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function ThreeProductViewer({
  onAddConfiguredToCart,
  onInspectProduct,
}: ThreeProductViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [selectedModel, setSelectedModel] = useState<GarmentModelType>('blazer');
  const [selectedColor, setSelectedColor] = useState(STUDIO_SWATCHES[0]);
  const [fabricFinish, setFabricFinish] = useState<FabricFinish>('wool');
  const [selectedSize, setSelectedSize] = useState('M');
  const [autoRotate, setAutoRotate] = useState(true);
  const [exploded, setExploded] = useState(false);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('studio');
  const [webglFailed, setWebglFailed] = useState(false);
  const [fallbackAngle, setFallbackAngle] = useState(0);
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Refs for imperative Three.js bridge without tearing down canvas
  const sceneCtxRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    renderer: THREE.WebGLRenderer;
    garment: GarmentHandles | null;
    maxAnisotropy: number;
    isSoftwareGl: boolean;
    targetCamPos: THREE.Vector3 | null;
    targetExplode: number;
    currentExplode: number;
    autoRotate: boolean;
    requestRender: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 540;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0B1226');
    scene.fog = new THREE.FogExp2('#0B1226', 0.065);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(...PRESET_POSITIONS.studio);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.38, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 1.8;
    controls.maxDistance = 5.4;
    controls.minPolarAngle = 0.45;
    controls.maxPolarAngle = Math.PI / 1.9;
    controls.autoRotate = !isSoftwareGl && !prefersReducedMotion;
    controls.autoRotateSpeed = 1.1;
    controls.update();

    // Three-point studio lighting rig
    const keyLight = new THREE.DirectionalLight('#FFF5E8', 2.2);
    keyLight.position.set(3.4, 4.8, 3.6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    const d = 2.4;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight('#DBEAFE', '#111827', 0.9);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight('#6366F1', 1.45);
    rimLight.position.set(-3.2, 3.0, -3.5);
    scene.add(rimLight);

    // Architectural Studio Stage Floor & Soft Contact Shadow
    const stageFloorGeo = new THREE.CircleGeometry(7, 64);
    const stageFloorMat = new THREE.MeshStandardMaterial({
      color: '#0D152E',
      roughness: 0.78,
      metalness: 0.14,
    });
    const stageFloor = new THREE.Mesh(stageFloorGeo, stageFloorMat);
    stageFloor.rotation.x = -Math.PI / 2;
    stageFloor.position.y = -0.01;
    stageFloor.receiveShadow = true;
    scene.add(stageFloor);

    const shadowTex = createContactShadowTexture();
    const contactPlaneGeo = new THREE.PlaneGeometry(2.8, 2.8);
    const contactPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    });
    const contactPlane = new THREE.Mesh(contactPlaneGeo, contactPlaneMat);
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = 0.004;
    scene.add(contactPlane);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const initialGarment = buildGarmentModel(
      selectedModel,
      selectedColor.hex,
      fabricFinish,
      maxAnisotropy
    );
    scene.add(initialGarment.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const stateObj = {
      scene,
      camera,
      controls,
      renderer,
      garment: initialGarment as GarmentHandles | null,
      maxAnisotropy,
      isSoftwareGl,
      targetCamPos: null as THREE.Vector3 | null,
      targetExplode: 0,
      currentExplode: 0,
      autoRotate: !isSoftwareGl && !prefersReducedMotion,
      requestRender: () => {},
    };

    function stepFrame() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.1);
      let needsAnotherFrame = false;

      if (stateObj.targetCamPos) {
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          stateObj.targetCamPos.x,
          6,
          dt
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          stateObj.targetCamPos.y,
          6,
          dt
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          stateObj.targetCamPos.z,
          6,
          dt
        );
        if (camera.position.distanceTo(stateObj.targetCamPos) < 0.015) {
          camera.position.copy(stateObj.targetCamPos);
          stateObj.targetCamPos = null;
        } else {
          needsAnotherFrame = true;
        }
      }

      if (Math.abs(stateObj.currentExplode - stateObj.targetExplode) > 0.005) {
        stateObj.currentExplode = THREE.MathUtils.damp(
          stateObj.currentExplode,
          stateObj.targetExplode,
          7,
          dt
        );
        if (stateObj.garment) {
          for (const item of stateObj.garment.partsToExplode) {
            item.mesh.position
              .copy(item.basePos)
              .addScaledVector(item.offset, stateObj.currentExplode);
          }
        }
        needsAnotherFrame = true;
      }

      controls.autoRotate = stateObj.autoRotate && !isSoftwareGl && !prefersReducedMotion;
      controls.update();

      renderer.render(scene, camera);

      const finishCycle = () => {
        renderBusy = false;
        if (disposed) return;
        if (renderDirty || needsAnotherFrame || controls.autoRotate) {
          stateObj.requestRender();
        }
      };

      if (isSoftwareGl) {
        afterDraw(finishCycle);
      } else {
        finishCycle();
      }
    }

    stateObj.requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        stepFrame();
      });
    };

    sceneCtxRef.current = stateObj;
    if (isSoftwareGl || prefersReducedMotion) {
      setAutoRotate(false);
    }

    const onControlChange = () => stateObj.requestRender();
    const onControlStart = () => {
      stateObj.targetCamPos = null;
    };
    controls.addEventListener('change', onControlChange);
    controls.addEventListener('start', onControlStart);

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      stateObj.requestRender();
    };
    window.addEventListener('resize', onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => {
      setWebglFailed(false);
      stateObj.requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    stateObj.requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('change', onControlChange);
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      stateObj.garment?.dispose();
      stageFloorGeo.dispose();
      stageFloorMat.dispose();
      contactPlaneGeo.dispose();
      contactPlaneMat.dispose();
      shadowTex.dispose();
      renderer.dispose();
      sceneCtxRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Swap 3D garment silhouette cleanly without rebuilding WebGL context
  useEffect(() => {
    const ctx = sceneCtxRef.current;
    if (!ctx) return;

    if (ctx.garment) {
      ctx.scene.remove(ctx.garment.root);
      ctx.garment.dispose();
    }

    const nextGarment = buildGarmentModel(
      selectedModel,
      selectedColor.hex,
      fabricFinish,
      ctx.maxAnisotropy
    );
    ctx.garment = nextGarment;
    ctx.scene.add(nextGarment.root);
    ctx.currentExplode = exploded ? 1 : 0;
    for (const item of nextGarment.partsToExplode) {
      item.mesh.position
        .copy(item.basePos)
        .addScaledVector(item.offset, ctx.currentExplode);
    }
    ctx.requestRender();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedModel]);

  // Update color & fabric finish in-place
  useEffect(() => {
    const ctx = sceneCtxRef.current;
    if (!ctx || !ctx.garment) return;
    updateGarmentAppearance(ctx.garment, selectedColor.hex, fabricFinish);
    ctx.requestRender();
  }, [selectedColor, fabricFinish]);

  // Update auto-rotate state
  useEffect(() => {
    const ctx = sceneCtxRef.current;
    if (!ctx) return;
    ctx.autoRotate = autoRotate;
    ctx.requestRender();
  }, [autoRotate]);

  // Update exploded seam inspection state
  useEffect(() => {
    const ctx = sceneCtxRef.current;
    if (!ctx) return;
    ctx.targetExplode = exploded ? 1 : 0;
    ctx.requestRender();
  }, [exploded]);

  const handleCameraPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    const ctx = sceneCtxRef.current;
    if (ctx) {
      ctx.targetCamPos = new THREE.Vector3(...PRESET_POSITIONS[preset]);
      ctx.requestRender();
    }
    if (webglFailed) {
      const map: Record<CameraPreset, number> = {
        studio: -18,
        front: 0,
        detail: 16,
        back: 180,
      };
      setFallbackAngle(map[preset]);
    }
  };

  const handleZoom = (direction: 'in' | 'out') => {
    const ctx = sceneCtxRef.current;
    if (!ctx) return;
    ctx.targetCamPos = null;
    const offset = ctx.camera.position.clone().sub(ctx.controls.target);
    const factor = direction === 'in' ? 0.82 : 1.22;
    const nextLen = THREE.MathUtils.clamp(offset.length() * factor, 1.85, 5.2);
    offset.setLength(nextLen);
    ctx.camera.position.copy(ctx.controls.target).add(offset);
    ctx.controls.update();
    ctx.requestRender();
  };

  const handleResetView = () => {
    setExploded(false);
    handleCameraPreset('studio');
  };

  const activeStudioItem =
    STUDIO_3D_MODELS.find((m) => m.id === selectedModel) || STUDIO_3D_MODELS[0];

  const handleAddConfigured = () => {
    onAddConfiguredToCart({
      linkedProductId: activeStudioItem.linkedProductId,
      colorName: selectedColor.name,
      colorHex: selectedColor.hex,
      size: selectedSize,
    });
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <section
      id="studio-3d"
      className="bg-[#0B1226] text-white py-16 md:py-24 border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-widest uppercase text-[#A5B4FC] mb-2">
              Interactive 3D Atelier
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
              Inspect every silhouette in 360° real-time 3D
            </h2>
          </div>
          <p className="text-sm text-slate-300 max-w-md leading-relaxed">
            Drag to orbit, zoom into lapels and cuffs, switch fabric finishes, or inspect construction layers before adding to your bag.
          </p>
        </div>

        {/* Unobstructed 3D Viewport Container */}
        <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#080D1C] shadow-2xl">
          {/* Minimal Top-Left Spec Label (Non-occluding) */}
          <div className="absolute top-4 left-4 z-10 pointer-events-none">
            <div className="bg-[#0B1226]/90 border border-white/10 rounded-lg px-3.5 py-2">
              <div className="text-xs font-medium text-[#A5B4FC]">
                {activeStudioItem.label}
              </div>
              <div className="text-xs text-slate-300 mt-0.5">
                {selectedColor.name} · {fabricFinish.charAt(0).toUpperCase() + fabricFinish.slice(1)} Finish
              </div>
            </div>
          </div>

          {/* 3D Canvas Mount OR Polished 3D-CSS Fallback */}
          {!webglFailed ? (
            <div
              ref={mountRef}
              className="w-full h-[460px] sm:h-[540px] lg:h-[600px] cursor-grab active:cursor-grabbing"
              aria-label={`Interactive 3D model of ${activeStudioItem.productTitle}`}
            />
          ) : (
            <div className="w-full h-[460px] sm:h-[540px] lg:h-[600px] flex flex-col items-center justify-center bg-gradient-to-b from-[#0E1733] to-[#080D1C] p-6 select-none">
              <div
                className="transition-transform duration-500 ease-out flex flex-col items-center"
                style={{
                  transform: `perspective(900px) rotateY(${fallbackAngle}deg)`,
                }}
              >
                <div
                  className="w-56 h-72 rounded-2xl border border-white/15 shadow-2xl flex flex-col items-center justify-center p-6"
                  style={{
                    background: `radial-gradient(circle at 30% 25%, ${selectedColor.hex}, #0B1226 90%)`,
                  }}
                >
                  <svg
                    viewBox="0 0 120 140"
                    className="w-36 h-40 drop-shadow-xl"
                    fill="none"
                  >
                    <path
                      d="M36 22 L48 14 L72 14 L84 22 L106 38 L96 66 L86 62 L86 122 L34 122 L34 62 L24 66 L14 38 Z"
                      fill={selectedColor.hex}
                      stroke="#E2E8F0"
                      strokeWidth="2"
                    />
                    <path d="M48 14 L60 44 L72 14" stroke="#E2E8F0" strokeWidth="1.8" />
                  </svg>
                  <span className="mt-3 text-xs font-medium text-white/90">
                    3D Interactive Preview ({fallbackAngle}°)
                  </span>
                </div>
              </div>
              <div className="mt-5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFallbackAngle((a) => a - 35)}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium"
                >
                  Rotate Left
                </button>
                <button
                  type="button"
                  onClick={() => setFallbackAngle((a) => a + 35)}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium"
                >
                  Rotate Right
                </button>
              </div>
            </div>
          )}

          {/* Collapsible Bottom Control Dock (Zero side-panel clutter, no backdrop-blur over WebGL) */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[min(940px,94%)] flex flex-col items-center pointer-events-none">
            <button
              type="button"
              onClick={() => setDockExpanded((prev) => !prev)}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg bg-[#101A38] border border-b-0 border-white/15 text-[11px] font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap"
            >
              {dockExpanded ? (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  Hide Controls
                </>
              ) : (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  Show Studio Controls
                </>
              )}
            </button>

            {dockExpanded && (
              <div className="pointer-events-auto w-full rounded-xl bg-[#0F1733]/95 border border-white/15 p-3 sm:p-4 shadow-2xl flex flex-col gap-3">
                {/* Row 1: Garment Model Tabs + Camera Presets */}
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {STUDIO_3D_MODELS.map((model) => {
                      const active = selectedModel === model.id;
                      return (
                        <button
                          key={model.id}
                          type="button"
                          onClick={() => setSelectedModel(model.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-gradient-to-r from-[#2563EB] to-[#6D28D9] text-white shadow-sm'
                              : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          {model.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(['studio', 'front', 'detail', 'back'] as CameraPreset[]).map(
                      (preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => handleCameraPreset(preset)}
                          className={`px-2.5 py-1.5 rounded-md text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                            cameraPreset === preset
                              ? 'bg-white text-[#0B1226]'
                              : 'bg-white/5 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          {preset === 'studio' ? '3/4 View' : preset}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {/* Row 2: Color Swatches, Fabric Finish, Inspection & Zoom */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                  {/* Color Swatches */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 mr-1">Color</span>
                    {STUDIO_SWATCHES.map((swatch) => {
                      const active = selectedColor.name === swatch.name;
                      return (
                        <button
                          key={swatch.name}
                          type="button"
                          onClick={() => setSelectedColor(swatch)}
                          title={swatch.name}
                          aria-label={`Select color ${swatch.name}`}
                          className={`w-6 h-6 rounded-full transition-transform ${
                            active
                              ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0F1733] scale-110'
                              : 'border border-white/25 hover:scale-105'
                          }`}
                          style={{ backgroundColor: swatch.hex }}
                        />
                      );
                    })}
                  </div>

                  {/* Fabric Finish */}
                  <div className="flex items-center gap-1 bg-white/5 p-1 rounded-lg">
                    {(['cotton', 'wool', 'silk'] as FabricFinish[]).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFabricFinish(f)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                          fabricFinish === f
                            ? 'bg-[#2563EB] text-white'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>

                  {/* Inspection Controls */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setExploded((v) => !v)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        exploded
                          ? 'bg-[#6D28D9] text-white'
                          : 'bg-white/5 text-slate-200 hover:bg-white/10'
                      }`}
                      title="Separate garment construction layers"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      {exploded ? 'Assemble' : 'Layers'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setAutoRotate((v) => !v)}
                      aria-label={autoRotate ? 'Pause rotation' : 'Auto rotate'}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 transition-colors"
                      title={autoRotate ? 'Pause 360° spin' : 'Resume 360° spin'}
                    >
                      {autoRotate ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleZoom('in')}
                      aria-label="Zoom in"
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 transition-colors"
                      title="Zoom in"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleZoom('out')}
                      aria-label="Zoom out"
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 transition-colors"
                      title="Zoom out"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleResetView}
                      aria-label="Reset 3D camera"
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 transition-colors"
                      title="Reset view"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Clean Studio Purchase Bar Below Viewport */}
        <div className="mt-6 rounded-xl bg-[#111A36] border border-white/10 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h3 className="text-lg font-semibold text-white">
                {activeStudioItem.productTitle}
              </h3>
              <span className="text-sm font-mono tabular-nums text-[#A5B4FC]">
                {formatPkr(activeStudioItem.pricePkr)}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              {activeStudioItem.subtitle} · Selected Shade: {selectedColor.name}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 bg-white/5 p-1 rounded-lg">
              {['S', 'M', 'L', 'XL'].map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    selectedSize === size
                      ? 'bg-white text-[#0B1226]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onInspectProduct(activeStudioItem.linkedProductId)}
              className="px-4 py-2.5 rounded-lg border border-white/15 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              Product Details
            </button>

            <button
              type="button"
              onClick={handleAddConfigured}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#2563EB] to-[#6D28D9] hover:from-[#1D4ED8] hover:to-[#5B21B6] text-xs font-semibold text-white shadow-lg transition-all whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4" />
              {addedFeedback ? 'Added to Bag' : 'Add Custom Piece to Bag'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
