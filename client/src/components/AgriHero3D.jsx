import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Lightweight interactive Three.js 3D agricultural globe & terraced crop showcase.
 */
export default function AgriHero3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const width = container.clientWidth || 380;
    const height = container.clientHeight || 380;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.9, 5.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xe9b949, 1.4);
    sunLight.position.set(4, 6, 4);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x4f8a5b, 0.9);
    rimLight.position.set(-4, -2, -3);
    scene.add(rimLight);

    const group = new THREE.Group();
    scene.add(group);

    // Core fertile earth sphere
    const earthGeo = new THREE.IcosahedronGeometry(1.45, 2);
    const earthMat = new THREE.MeshStandardMaterial({
      color: 0x174d35,
      roughness: 0.55,
      metalness: 0.1,
      flatShading: true,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    group.add(earthMesh);

    // Outer fresh wireframe agricultural grid
    const wireGeo = new THREE.IcosahedronGeometry(1.56, 2);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x6ba677,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    group.add(wireMesh);

    // Golden orbital ring representing supply network
    const ringGeo = new THREE.TorusGeometry(2.05, 0.025, 16, 80);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xe9b949,
      emissive: 0x443006,
      roughness: 0.35,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2.6;
    ring.rotation.y = 0.3;
    group.add(ring);

    // Floating harvest nodes around the ring
    const nodeGeo = new THREE.SphereGeometry(0.08, 16, 16);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xe9b949,
      emissive: 0x7c5c10,
    });
    const nodes = [];
    for (let i = 0; i < 6; i += 1) {
      const angle = (i / 6) * Math.PI * 2;
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.userData = { angle, radius: 2.05 };
      ring.add(node);
      nodes.push(node);
    }

    let mouseX = 0;
    let mouseY = 0;
    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.6;
      mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.4;
    };
    container.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 380;
      const h = container.clientHeight || 380;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let frameId;
    const clock = new THREE.Clock();
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      earthMesh.rotation.y = elapsed * 0.18 + mouseX;
      earthMesh.rotation.x = mouseY * 0.5;
      wireMesh.rotation.y = -elapsed * 0.1 + mouseX;
      ring.rotation.z = elapsed * 0.22;

      nodes.forEach((n, idx) => {
        const a = n.userData.angle + elapsed * 0.4;
        n.position.set(Math.cos(a) * n.userData.radius, Math.sin(a) * n.userData.radius, Math.sin(elapsed + idx) * 0.08);
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      container.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      earthGeo.dispose();
      earthMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="h-[280px] w-full sm:h-[340px] cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D AgriTech Digital Farm Network Visualization"
    />
  );
}
