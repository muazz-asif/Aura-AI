import * as THREE from 'three';
import { FabricFinish, GarmentModelType } from '../../types/store';

export interface GarmentHandles {
  root: THREE.Group;
  fabricMeshes: THREE.Mesh[];
  fabricMaterial: THREE.MeshPhysicalMaterial;
  trimMaterial: THREE.MeshStandardMaterial;
  hardwareMaterial: THREE.MeshPhysicalMaterial;
  partsToExplode: { mesh: THREE.Object3D; basePos: THREE.Vector3; offset: THREE.Vector3 }[];
  dispose: () => void;
}

/**
 * Generates a subtle procedural woven fabric bump/roughness texture on a 2D canvas.
 */
export function createWeaveBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    // Subtle diagonal twill weave pattern
    for (let y = 0; y < size; y += 4) {
      for (let x = 0; x < size; x += 4) {
        const shift = ((x + y) / 4) % 2 === 0;
        ctx.fillStyle = shift ? '#9a9a9a' : '#686868';
        ctx.fillRect(x, y, 2, 3);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  texture.anisotropy = Math.min(8, maxAnisotropy || 1);
  return texture;
}

function applyFinishProps(mat: THREE.MeshPhysicalMaterial, finish: FabricFinish) {
  if (finish === 'cotton') {
    mat.roughness = 0.86;
    mat.metalness = 0.02;
    mat.sheen = 0.35;
    mat.sheenRoughness = 0.78;
    mat.clearcoat = 0.0;
    mat.bumpScale = 0.012;
  } else if (finish === 'wool') {
    mat.roughness = 0.72;
    mat.metalness = 0.04;
    mat.sheen = 0.65;
    mat.sheenRoughness = 0.62;
    mat.clearcoat = 0.02;
    mat.bumpScale = 0.018;
  } else {
    // satin / silk sheen
    mat.roughness = 0.36;
    mat.metalness = 0.12;
    mat.sheen = 0.9;
    mat.sheenRoughness = 0.28;
    mat.clearcoat = 0.18;
    mat.clearcoatRoughness = 0.35;
    mat.bumpScale = 0.005;
  }
  mat.needsUpdate = true;
}

export function updateGarmentAppearance(
  handles: GarmentHandles,
  colorHex: string,
  finish: FabricFinish
) {
  const baseColor = new THREE.Color(colorHex);
  handles.fabricMaterial.color.copy(baseColor);

  // Harmonized sheen tint slightly brighter/lavender-shifted
  const sheenTint = baseColor.clone().lerp(new THREE.Color('#E0E7FF'), 0.45);
  handles.fabricMaterial.sheenColor.copy(sheenTint);

  // Ribbed trim slightly darker than base fabric
  const trimColor = baseColor.clone().multiplyScalar(0.84);
  handles.trimMaterial.color.copy(trimColor);

  applyFinishProps(handles.fabricMaterial, finish);
}

/**
 * Builds a composite 5-10 part procedural 3D garment model centered above y=0 plinth.
 */
export function buildGarmentModel(
  type: GarmentModelType,
  colorHex: string,
  finish: FabricFinish,
  maxAnisotropy: number
): GarmentHandles {
  const root = new THREE.Group();
  const fabricMeshes: THREE.Mesh[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const partsToExplode: { mesh: THREE.Object3D; basePos: THREE.Vector3; offset: THREE.Vector3 }[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const bumpMap = createWeaveBumpTexture(maxAnisotropy);

  const fabricMaterial = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(colorHex),
      bumpMap,
      bumpScale: 0.012,
      roughness: 0.72,
      metalness: 0.04,
      sheen: 0.65,
      sheenRoughness: 0.62,
      sheenColor: new THREE.Color('#C7D2FE'),
    })
  );
  applyFinishProps(fabricMaterial, finish);

  const trimMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorHex).multiplyScalar(0.84),
      bumpMap,
      bumpScale: 0.02,
      roughness: 0.88,
      metalness: 0.02,
    })
  );

  const hardwareMaterial = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#D4D8E8'),
      metalness: 0.92,
      roughness: 0.16,
      clearcoat: 0.8,
      anisotropy: 0.6,
    })
  );

  const darkStandMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#131B33'),
      metalness: 0.35,
      roughness: 0.48,
    })
  );

  const woodYokeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1E2436'),
      metalness: 0.1,
      roughness: 0.42,
    })
  );

  // Architectural Grounding Plinth (sits at y = 0)
  const plinthGeo = trackGeo(new THREE.CylinderGeometry(0.92, 0.98, 0.08, 48));
  const plinth = new THREE.Mesh(plinthGeo, darkStandMat);
  plinth.position.y = 0.04;
  plinth.receiveShadow = true;
  root.add(plinth);

  const plinthRingGeo = trackGeo(new THREE.TorusGeometry(0.93, 0.012, 16, 64));
  const plinthRing = new THREE.Mesh(plinthRingGeo, hardwareMaterial);
  plinthRing.rotation.x = Math.PI / 2;
  plinthRing.position.y = 0.082;
  root.add(plinthRing);

  // Support Pole
  const poleHeight = type === 'trousers' ? 1.55 : 2.38;
  const poleGeo = trackGeo(new THREE.CylinderGeometry(0.024, 0.028, poleHeight, 20));
  const pole = new THREE.Mesh(poleGeo, hardwareMaterial);
  pole.position.y = poleHeight / 2 + 0.04;
  pole.castShadow = true;
  root.add(pole);

  const registerPart = (mesh: THREE.Object3D, explodeOffset: THREE.Vector3) => {
    partsToExplode.push({
      mesh,
      basePos: mesh.position.clone(),
      offset: explodeOffset,
    });
  };

  if (type === 'blazer') {
    // 1. Sculpted Tailored Torso
    const torsoPoints = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.46, 0.02),
      new THREE.Vector2(0.44, 0.28),
      new THREE.Vector2(0.36, 0.56), // tailored waist nip
      new THREE.Vector2(0.43, 0.86), // structured chest
      new THREE.Vector2(0.46, 1.06), // shoulder breadth
      new THREE.Vector2(0.18, 1.15), // neck base
      new THREE.Vector2(0.01, 1.16),
    ];
    const torsoGeo = trackGeo(new THREE.LatheGeometry(torsoPoints, 40));
    torsoGeo.scale(1.06, 1.0, 0.62);
    const torso = new THREE.Mesh(torsoGeo, fabricMaterial);
    torso.position.y = 0.92;
    torso.castShadow = true;
    torso.receiveShadow = true;
    root.add(torso);
    fabricMeshes.push(torso);

    // 2. Left & Right Structured Sleeves
    const sleeveGeo = trackGeo(new THREE.CylinderGeometry(0.135, 0.105, 0.98, 24));
    const cuffTrimGeo = trackGeo(new THREE.CylinderGeometry(0.108, 0.108, 0.06, 24));

    [-1, 1].forEach((side) => {
      const sleeveGroup = new THREE.Group();
      sleeveGroup.position.set(side * 0.53, 1.62, 0.0);
      sleeveGroup.rotation.z = side * -0.22;

      const sleeve = new THREE.Mesh(sleeveGeo, fabricMaterial);
      sleeve.castShadow = true;
      sleeveGroup.add(sleeve);
      fabricMeshes.push(sleeve);

      const cuff = new THREE.Mesh(cuffTrimGeo, trimMaterial);
      cuff.position.y = -0.47;
      sleeveGroup.add(cuff);

      // Cuff buttons
      const btnGeo = trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.012, 16));
      for (let b = 0; b < 3; b++) {
        const btn = new THREE.Mesh(btnGeo, hardwareMaterial);
        btn.rotation.x = Math.PI / 2;
        btn.position.set(side * 0.08, -0.44 + b * 0.045, 0.07);
        sleeveGroup.add(btn);
      }

      root.add(sleeveGroup);
      registerPart(sleeveGroup, new THREE.Vector3(side * 0.38, 0.05, 0));
    });

    // 3. Notched Lapels (Extruded)
    const lapelShape = new THREE.Shape();
    lapelShape.moveTo(0, 0);
    lapelShape.lineTo(0.14, 0.52);
    lapelShape.lineTo(0.05, 0.58);
    lapelShape.lineTo(0.11, 0.64);
    lapelShape.lineTo(0.02, 0.72);
    lapelShape.lineTo(-0.04, 0.66);
    lapelShape.lineTo(-0.02, 0.0);
    lapelShape.closePath();

    const lapelGeo = trackGeo(
      new THREE.ExtrudeGeometry(lapelShape, {
        depth: 0.025,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 3,
      })
    );

    [-1, 1].forEach((side) => {
      const lapel = new THREE.Mesh(lapelGeo, trimMaterial);
      lapel.position.set(side * 0.03, 1.36, 0.255);
      lapel.scale.x = side;
      lapel.rotation.y = side * -0.18;
      lapel.rotation.x = -0.12;
      lapel.castShadow = true;
      root.add(lapel);
      registerPart(lapel, new THREE.Vector3(side * 0.14, 0.08, 0.26));
    });

    // 4. Front Buttons & Pocket Welts
    const frontBtnGeo = trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.016, 24));
    [1.34, 1.18].forEach((yPos) => {
      const btn = new THREE.Mesh(frontBtnGeo, hardwareMaterial);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(0.02, yPos, 0.285);
      root.add(btn);
      registerPart(btn, new THREE.Vector3(0, 0, 0.34));
    });

    const pocketGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.032, 0.02));
    [-1, 1].forEach((side) => {
      const pocket = new THREE.Mesh(pocketGeo, trimMaterial);
      pocket.position.set(side * 0.24, 1.18, 0.27);
      pocket.rotation.y = side * 0.24;
      root.add(pocket);
      registerPart(pocket, new THREE.Vector3(side * 0.12, 0, 0.25));
    });

    // 5. Collar Stand & Atelier Hanger
    const collarGeo = trackGeo(new THREE.TorusGeometry(0.165, 0.038, 16, 32, Math.PI * 1.45));
    const collar = new THREE.Mesh(collarGeo, trimMaterial);
    collar.position.set(0, 2.06, -0.02);
    collar.rotation.x = Math.PI / 2 + 0.12;
    collar.rotation.z = Math.PI * 0.78;
    root.add(collar);
    registerPart(collar, new THREE.Vector3(0, 0.24, 0));

    const hangerHookGeo = trackGeo(new THREE.TorusGeometry(0.055, 0.012, 12, 24, Math.PI * 1.3));
    const hangerHook = new THREE.Mesh(hangerHookGeo, hardwareMaterial);
    hangerHook.position.set(0, 2.28, 0);
    hangerHook.rotation.z = -0.3;
    root.add(hangerHook);

    const yokeGeo = trackGeo(new THREE.BoxGeometry(0.68, 0.045, 0.05));
    const yoke = new THREE.Mesh(yokeGeo, woodYokeMat);
    yoke.position.set(0, 2.16, 0);
    root.add(yoke);
  } else if (type === 'hoodie') {
    // 1. Boxy Drop-Shoulder Hoodie Torso
    const bodyPoints = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.45, 0.02),
      new THREE.Vector2(0.51, 0.16),
      new THREE.Vector2(0.52, 0.65),
      new THREE.Vector2(0.5, 0.96),
      new THREE.Vector2(0.22, 1.05),
      new THREE.Vector2(0.01, 1.06),
    ];
    const bodyGeo = trackGeo(new THREE.LatheGeometry(bodyPoints, 40));
    bodyGeo.scale(1.08, 1.0, 0.68);
    const body = new THREE.Mesh(bodyGeo, fabricMaterial);
    body.position.y = 0.96;
    body.castShadow = true;
    body.receiveShadow = true;
    root.add(body);
    fabricMeshes.push(body);

    // 2. Ribbed Waist Hem
    const hemGeo = trackGeo(new THREE.CylinderGeometry(0.47, 0.44, 0.11, 36));
    hemGeo.scale(1.08, 1.0, 0.68);
    const hem = new THREE.Mesh(hemGeo, trimMaterial);
    hem.position.y = 0.99;
    root.add(hem);
    registerPart(hem, new THREE.Vector3(0, -0.2, 0));

    // 3. Relaxed Drop Sleeves & Rib Cuffs
    const sleeveGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.115, 0.95, 24));
    const cuffGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.095, 0.09, 24));

    [-1, 1].forEach((side) => {
      const sleeveGroup = new THREE.Group();
      sleeveGroup.position.set(side * 0.58, 1.58, 0);
      sleeveGroup.rotation.z = side * -0.28;

      const sleeve = new THREE.Mesh(sleeveGeo, fabricMaterial);
      sleeve.castShadow = true;
      sleeveGroup.add(sleeve);
      fabricMeshes.push(sleeve);

      const cuff = new THREE.Mesh(cuffGeo, trimMaterial);
      cuff.position.y = -0.49;
      sleeveGroup.add(cuff);

      root.add(sleeveGroup);
      registerPart(sleeveGroup, new THREE.Vector3(side * 0.4, 0.04, 0));
    });

    // 4. Sculpted Double-Lined Hood
    const hoodGeo = trackGeo(
      new THREE.SphereGeometry(0.28, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.72)
    );
    hoodGeo.scale(0.95, 1.15, 1.05);
    const hood = new THREE.Mesh(hoodGeo, fabricMaterial);
    hood.position.set(0, 2.08, -0.07);
    hood.rotation.x = -0.35;
    hood.castShadow = true;
    root.add(hood);
    fabricMeshes.push(hood);
    registerPart(hood, new THREE.Vector3(0, 0.28, -0.14));

    // 5. Kangaroo Front Pocket
    const pocketShape = new THREE.Shape();
    pocketShape.moveTo(-0.24, 0);
    pocketShape.lineTo(0.24, 0);
    pocketShape.lineTo(0.22, 0.2);
    pocketShape.lineTo(0.15, 0.28);
    pocketShape.lineTo(-0.15, 0.28);
    pocketShape.lineTo(-0.22, 0.2);
    pocketShape.closePath();

    const pocketGeo = trackGeo(
      new THREE.ExtrudeGeometry(pocketShape, {
        depth: 0.045,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.012,
        bevelSegments: 3,
      })
    );
    const pocket = new THREE.Mesh(pocketGeo, trimMaterial);
    pocket.position.set(0, 1.08, 0.31);
    pocket.castShadow = true;
    root.add(pocket);
    registerPart(pocket, new THREE.Vector3(0, 0, 0.32));

    // 6. Drawstrings + Brushed Chrome Aglets
    [-1, 1].forEach((side) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.07, 1.94, 0.2),
        new THREE.Vector3(side * 0.085, 1.76, 0.34),
        new THREE.Vector3(side * 0.08, 1.58, 0.355),
      ]);
      const cordGeo = trackGeo(new THREE.TubeGeometry(curve, 16, 0.008, 8, false));
      const cord = new THREE.Mesh(cordGeo, trimMaterial);
      root.add(cord);

      const agletGeo = trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.036, 12));
      const aglet = new THREE.Mesh(agletGeo, hardwareMaterial);
      aglet.position.set(side * 0.08, 1.56, 0.355);
      root.add(aglet);
      registerPart(aglet, new THREE.Vector3(side * 0.08, 0, 0.35));
    });
  } else if (type === 'kurta') {
    // 1. Elongated Contemporary Kurta Body
    const kurtaPoints = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.46, 0.02),
      new THREE.Vector2(0.43, 0.45),
      new THREE.Vector2(0.41, 0.88),
      new THREE.Vector2(0.44, 1.15),
      new THREE.Vector2(0.45, 1.32),
      new THREE.Vector2(0.17, 1.4),
      new THREE.Vector2(0.01, 1.41),
    ];
    const bodyGeo = trackGeo(new THREE.LatheGeometry(kurtaPoints, 40));
    bodyGeo.scale(1.04, 1.0, 0.58);
    const body = new THREE.Mesh(bodyGeo, fabricMaterial);
    body.position.y = 0.72;
    body.castShadow = true;
    body.receiveShadow = true;
    root.add(body);
    fabricMeshes.push(body);

    // 2. Mandarin Band Collar
    const bandGeo = trackGeo(new THREE.CylinderGeometry(0.175, 0.185, 0.075, 32, 1, true));
    const band = new THREE.Mesh(bandGeo, trimMaterial);
    band.position.set(0, 2.13, 0);
    root.add(band);
    registerPart(band, new THREE.Vector3(0, 0.24, 0));

    // 3. Minimalist Concealed Placket + Mother-of-Pearl Buttons
    const placketGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.48, 0.022));
    const placket = new THREE.Mesh(placketGeo, trimMaterial);
    placket.position.set(0, 1.84, 0.265);
    placket.rotation.x = -0.06;
    root.add(placket);
    registerPart(placket, new THREE.Vector3(0, 0, 0.28));

    const pearlBtnGeo = trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 18));
    for (let i = 0; i < 4; i++) {
      const btn = new THREE.Mesh(pearlBtnGeo, hardwareMaterial);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(0, 2.02 - i * 0.11, 0.28);
      root.add(btn);
      registerPart(btn, new THREE.Vector3(0, 0, 0.36));
    }

    // 4. Tailored Sleeves & Cuffs
    const sleeveGeo = trackGeo(new THREE.CylinderGeometry(0.13, 0.1, 0.96, 24));
    const cuffGeo = trackGeo(new THREE.CylinderGeometry(0.105, 0.105, 0.07, 24));
    [-1, 1].forEach((side) => {
      const sleeveGroup = new THREE.Group();
      sleeveGroup.position.set(side * 0.51, 1.65, 0);
      sleeveGroup.rotation.z = side * -0.2;

      const sleeve = new THREE.Mesh(sleeveGeo, fabricMaterial);
      sleeve.castShadow = true;
      sleeveGroup.add(sleeve);
      fabricMeshes.push(sleeve);

      const cuff = new THREE.Mesh(cuffGeo, trimMaterial);
      cuff.position.y = -0.47;
      sleeveGroup.add(cuff);

      root.add(sleeveGroup);
      registerPart(sleeveGroup, new THREE.Vector3(side * 0.38, 0.04, 0));
    });
  } else {
    // 'trousers' — Double-Pleated Tapered Chinos
    // 1. Contoured Waistband
    const waistGeo = trackGeo(new THREE.CylinderGeometry(0.41, 0.43, 0.14, 36));
    waistGeo.scale(1.05, 1.0, 0.65);
    const waist = new THREE.Mesh(waistGeo, trimMaterial);
    waist.position.y = 1.85;
    waist.castShadow = true;
    root.add(waist);
    registerPart(waist, new THREE.Vector3(0, 0.22, 0));

    // Metallic Side-Tab Buckle
    const buckleGeo = trackGeo(new THREE.BoxGeometry(0.1, 0.05, 0.025));
    const buckle = new THREE.Mesh(buckleGeo, hardwareMaterial);
    buckle.position.set(0.05, 1.85, 0.285);
    root.add(buckle);
    registerPart(buckle, new THREE.Vector3(0, 0.22, 0.26));

    // Belt Loops
    const loopGeo = trackGeo(new THREE.BoxGeometry(0.025, 0.13, 0.024));
    [-0.28, -0.11, 0.15, 0.3].forEach((xPos) => {
      const loop = new THREE.Mesh(loopGeo, fabricMaterial);
      loop.position.set(xPos, 1.85, 0.265);
      root.add(loop);
    });

    // 2. Hip Block
    const hipGeo = trackGeo(new THREE.CylinderGeometry(0.43, 0.44, 0.34, 36));
    hipGeo.scale(1.05, 1.0, 0.66);
    const hip = new THREE.Mesh(hipGeo, fabricMaterial);
    hip.position.y = 1.63;
    hip.castShadow = true;
    root.add(hip);
    fabricMeshes.push(hip);

    // 3. Twin Tapered Legs + Crease Pleats + Folded Ankle Cuffs
    const legGeo = trackGeo(new THREE.CylinderGeometry(0.205, 0.135, 1.18, 28));
    const cuffGeo = trackGeo(new THREE.CylinderGeometry(0.142, 0.142, 0.065, 28));
    const pleatGeo = trackGeo(new THREE.BoxGeometry(0.018, 1.05, 0.02));

    [-1, 1].forEach((side) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(side * 0.215, 0.94, 0);
      legGroup.rotation.z = side * 0.035;

      const leg = new THREE.Mesh(legGeo, fabricMaterial);
      leg.castShadow = true;
      leg.receiveShadow = true;
      legGroup.add(leg);
      fabricMeshes.push(leg);

      const cuff = new THREE.Mesh(cuffGeo, trimMaterial);
      cuff.position.y = -0.58;
      legGroup.add(cuff);

      const pleat = new THREE.Mesh(pleatGeo, trimMaterial);
      pleat.position.set(0, 0.04, 0.165);
      legGroup.add(pleat);

      root.add(legGroup);
      registerPart(legGroup, new THREE.Vector3(side * 0.22, -0.05, 0));
    });
  }

  return {
    root,
    fabricMeshes,
    fabricMaterial,
    trimMaterial,
    hardwareMaterial,
    partsToExplode,
    dispose: () => {
      bumpMap.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
