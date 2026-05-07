import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * WebGL hero scene with three floating mascots:
 *   - Mona  — green octopus (sphere body + capsule tentacles)
 *   - Copilot — purple capsule with goggles + glowing antenna
 *   - Ducky — yellow rubber duck
 * Stylized look-alikes — not GitHub's proprietary models.
 */
export default function HeroMascots() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let width = container.clientWidth || 600;
    let height = container.clientHeight || 400;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0, 8);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'low-power',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    /* ---------- Lighting ---------- */
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.9);
    keyLight.position.set(3, 4, 5);
    scene.add(keyLight);
    const purpleFill = new THREE.PointLight(0xbc8cff, 1.6, 18);
    purpleFill.position.set(-3, 1.5, 3);
    scene.add(purpleFill);
    const greenFill = new THREE.PointLight(0x3fb950, 0.8, 14);
    greenFill.position.set(3, -1.5, 3);
    scene.add(greenFill);

    /* ---------- Mona (octopus) ---------- */
    function makeMona() {
      const group = new THREE.Group();
      const skin = new THREE.MeshStandardMaterial({
        color: 0x3fb950,
        roughness: 0.45,
        metalness: 0.05,
      });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.85, 48, 48), skin);
      body.scale.set(1, 0.95, 1);
      group.add(body);

      // Six tentacles around the underside
      for (let i = 0; i < 6; i++) {
        const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.55, 6, 12), skin);
        const angle = (i / 6) * Math.PI * 2;
        t.position.set(Math.cos(angle) * 0.55, -0.65, Math.sin(angle) * 0.55);
        t.rotation.set(
          Math.cos(angle) * 0.35,
          0,
          Math.sin(angle) * 0.35 + 0.1 * (i % 2 ? 1 : -1),
        );
        group.add(t);
      }

      // Big cartoon eyes
      const eyeWhite = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.2,
      });
      const pupilMat = new THREE.MeshStandardMaterial({
        color: 0x0d1117,
        roughness: 0.15,
      });
      const eyeGeom = new THREE.SphereGeometry(0.22, 24, 24);
      const pupilGeom = new THREE.SphereGeometry(0.1, 16, 16);

      const lEye = new THREE.Mesh(eyeGeom, eyeWhite);
      lEye.position.set(-0.28, 0.18, 0.7);
      group.add(lEye);
      const rEye = new THREE.Mesh(eyeGeom, eyeWhite);
      rEye.position.set(0.28, 0.18, 0.7);
      group.add(rEye);
      const lPup = new THREE.Mesh(pupilGeom, pupilMat);
      lPup.position.set(-0.28, 0.18, 0.88);
      group.add(lPup);
      const rPup = new THREE.Mesh(pupilGeom, pupilMat);
      rPup.position.set(0.28, 0.18, 0.88);
      group.add(rPup);

      return group;
    }

    /* ---------- Copilot (purple chibi robot) ---------- */
    function makeCopilot() {
      const group = new THREE.Group();
      const purple = new THREE.MeshStandardMaterial({
        color: 0xbc8cff,
        roughness: 0.35,
        metalness: 0.25,
      });
      const dark = new THREE.MeshStandardMaterial({
        color: 0x161b22,
        roughness: 0.4,
        metalness: 0.1,
      });

      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.65, 0.7, 10, 20), purple);
      group.add(body);

      // Visor band
      const visor = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.13, 12, 28), dark);
      visor.rotation.x = Math.PI / 2;
      visor.position.y = 0.18;
      group.add(visor);

      // Glowing eyes
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const eyeGeom = new THREE.SphereGeometry(0.09, 12, 12);
      const lE = new THREE.Mesh(eyeGeom, eyeMat);
      lE.position.set(-0.22, 0.18, 0.62);
      group.add(lE);
      const rE = new THREE.Mesh(eyeGeom, eyeMat);
      rE.position.set(0.22, 0.18, 0.62);
      group.add(rE);

      // Smile
      const smile = new THREE.Mesh(
        new THREE.TorusGeometry(0.18, 0.025, 8, 16, Math.PI),
        dark,
      );
      smile.rotation.z = Math.PI;
      smile.position.set(0, -0.05, 0.6);
      group.add(smile);

      // Antenna with glowing tip
      const antenna = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.4, 8),
        purple,
      );
      antenna.position.y = 0.95;
      group.add(antenna);
      const tip = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 16, 16),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: 0xbc8cff,
          emissiveIntensity: 1.4,
          roughness: 0.2,
        }),
      );
      tip.position.y = 1.2;
      group.add(tip);

      return group;
    }

    /* ---------- Ducky ---------- */
    function makeDucky() {
      const group = new THREE.Group();
      const body = new THREE.MeshStandardMaterial({
        color: 0xffd60a,
        roughness: 0.45,
      });
      const beak = new THREE.MeshStandardMaterial({
        color: 0xff8c42,
        roughness: 0.5,
      });
      const black = new THREE.MeshStandardMaterial({ color: 0x0d1117 });

      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.7, 32, 32), body);
      torso.scale.set(1.3, 0.9, 1);
      torso.position.y = -0.1;
      group.add(torso);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 32), body);
      head.position.set(0.35, 0.55, 0);
      group.add(head);

      const beakMesh = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.45, 16), beak);
      beakMesh.rotation.z = -Math.PI / 2;
      beakMesh.position.set(0.85, 0.5, 0);
      group.add(beakMesh);

      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), black);
      eye.position.set(0.55, 0.65, 0.4);
      group.add(eye);

      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.45, 12), body);
      tail.rotation.z = Math.PI / 2;
      tail.position.set(-0.85, 0, 0);
      group.add(tail);

      return group;
    }

    const mona = makeMona();
    mona.position.set(-1.6, -0.1, 0);
    mona.scale.setScalar(0.85);
    scene.add(mona);

    const copilot = makeCopilot();
    copilot.position.set(0.05, 0.4, 0.4);
    copilot.scale.setScalar(0.95);
    scene.add(copilot);

    const ducky = makeDucky();
    ducky.position.set(1.7, -0.4, 0);
    ducky.scale.setScalar(0.8);
    scene.add(ducky);

    /* ---------- Star field ---------- */
    const starCount = 120;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 14;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      starPositions[i * 3 + 2] = -2 - Math.random() * 5;
    }
    const starGeom = new THREE.BufferGeometry();
    starGeom.setAttribute(
      'position',
      new THREE.BufferAttribute(starPositions, 3),
    );
    const stars = new THREE.Points(
      starGeom,
      new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.05,
        transparent: true,
        opacity: 0.8,
        sizeAttenuation: true,
      }),
    );
    scene.add(stars);

    /* ---------- Animation ---------- */
    const clock = new THREE.Clock();
    let frameId = 0;
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    function onPointerMove(e: PointerEvent) {
      const rect = container!.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    function tick() {
      const t = clock.getElapsedTime();
      const motionScale = reduceMotion ? 0 : 1;

      mona.position.y = -0.1 + Math.sin(t * 1.1 + 0) * 0.22 * motionScale;
      mona.rotation.y = Math.sin(t * 0.55) * 0.22 * motionScale;
      mona.rotation.z = Math.sin(t * 0.7) * 0.06 * motionScale;

      copilot.position.y = 0.4 + Math.sin(t * 1.1 + 1.6) * 0.28 * motionScale;
      copilot.rotation.y = Math.sin(t * 0.45 + 0.5) * 0.2 * motionScale;
      copilot.rotation.z = Math.sin(t * 0.6 + 1) * 0.05 * motionScale;

      ducky.position.y = -0.4 + Math.sin(t * 1.1 + 3.0) * 0.22 * motionScale;
      ducky.rotation.y = Math.PI * 0.05 + Math.sin(t * 0.6 - 0.3) * 0.22 * motionScale;
      ducky.rotation.z = Math.sin(t * 0.55 + 0.4) * 0.05 * motionScale;

      stars.rotation.z = t * 0.03 * motionScale;

      // Subtle parallax based on cursor
      targetX += (mouseX * 0.25 - targetX) * 0.05;
      targetY += (-mouseY * 0.15 - targetY) * 0.05;
      camera.position.x = targetX;
      camera.position.y = targetY;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(tick);
    }
    tick();

    /* ---------- Resize ---------- */
    function onResize() {
      const w = container!.clientWidth;
      const h = container!.clientHeight;
      if (w === 0 || h === 0) return;
      width = w;
      height = h;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    }
    const ro = new ResizeObserver(onResize);
    ro.observe(container);
    // Trigger an initial sync after first paint just in case
    requestAnimationFrame(onResize);

    /* ---------- Cleanup ---------- */
    return () => {
      cancelAnimationFrame(frameId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          const m = obj.material as THREE.Material | THREE.Material[];
          if (Array.isArray(m)) m.forEach((mm) => mm.dispose());
          else m.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="hero-webgl" aria-hidden="true" />;
}
