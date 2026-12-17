import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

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

export function HeroThreeAccent() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);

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
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));

    const w = container.clientWidth || 168;
    const h = container.clientHeight || 168;
    renderer.setSize(w, h);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 20);
    camera.position.set(0, 0.4, 3.3);

    const key = new THREE.DirectionalLight('#FFFFFF', 2.0);
    key.position.set(2.5, 3, 3);
    scene.add(key);

    const hemi = new THREE.HemisphereLight('#93C5FD', '#1E1B4B', 1.1);
    scene.add(hemi);

    // Composite floating sculptural garment silhouette + atelier ring
    const group = new THREE.Group();

    const coatMat = new THREE.MeshPhysicalMaterial({
      color: '#1E3A8A',
      roughness: 0.42,
      metalness: 0.15,
      sheen: 0.8,
      sheenColor: new THREE.Color('#A5B4FC'),
      clearcoat: 0.25,
    });
    const ringMat = new THREE.MeshPhysicalMaterial({
      color: '#E0E7FF',
      metalness: 0.92,
      roughness: 0.14,
      anisotropy: 0.7,
    });

    const torsoPts = [
      new THREE.Vector2(0.01, -0.52),
      new THREE.Vector2(0.36, -0.5),
      new THREE.Vector2(0.28, -0.04),
      new THREE.Vector2(0.38, 0.34),
      new THREE.Vector2(0.14, 0.46),
      new THREE.Vector2(0.01, 0.48),
    ];
    const torsoGeo = new THREE.LatheGeometry(torsoPts, 32);
    torsoGeo.scale(1.05, 1, 0.6);
    const torsoMesh = new THREE.Mesh(torsoGeo, coatMat);
    group.add(torsoMesh);

    const sleeveGeo = new THREE.CylinderGeometry(0.1, 0.08, 0.72, 20);
    [-1, 1].forEach((side) => {
      const s = new THREE.Mesh(sleeveGeo, coatMat);
      s.position.set(side * 0.42, 0.08, 0);
      s.rotation.z = side * -0.24;
      group.add(s);
    });

    const orbitRingGeo = new THREE.TorusGeometry(0.76, 0.016, 16, 64);
    const orbitRing = new THREE.Mesh(orbitRingGeo, ringMat);
    orbitRing.rotation.x = Math.PI / 2.6;
    orbitRing.rotation.y = 0.25;
    group.add(orbitRing);

    scene.add(group);

    let frameId = 0;
    let disposed = false;
    let pointerX = 0;
    let pointerY = 0;
    const clock = new THREE.Clock();

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 0.7;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 0.35;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED) {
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

    function tick() {
      if (disposed) return;
      const elapsed = clock.getElapsedTime();
      if (!prefersReducedMotion) {
        group.rotation.y = elapsed * 0.55 + pointerX;
        group.rotation.x = pointerY * 0.5;
        group.position.y = Math.sin(elapsed * 1.4) * 0.05;
      }
      renderer.render(scene, camera);

      if (prefersReducedMotion) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      torsoGeo.dispose();
      sleeveGeo.dispose();
      orbitRingGeo.dispose();
      coatMat.dispose();
      ringMat.dispose();
      renderer.dispose();
    };
  }, []);

  if (fallback) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#0F1733] rounded-xl border border-white/15">
        <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none">
          <path
            d="M24 16 L33 10 L47 10 L56 16 L70 28 L63 46 L56 43 L56 70 L24 70 L24 43 L17 46 L10 28 Z"
            fill="#2563EB"
            stroke="#E0E7FF"
            strokeWidth="2"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="w-full h-full"
      aria-label="3D floating garment sculpture"
    />
  );
}
