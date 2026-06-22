'use client';

import { useEffect, useRef } from 'react';
import type * as THREE from 'three';

interface CountryPoint {
  code: string;
  nameCN: string;
  name: string;
  flag: string;
  lat: number;
  lng: number;
  tracks: any[];
}

interface GlobeSceneProps {
  countries: CountryPoint[];
  selectedCode: string | null;
  onSelect: (code: string) => void;
}

export default function GlobeScene({ countries, selectedCode, onSelect }: GlobeSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<any>(null);
  const lighthouseRef = useRef<{ group: any; animId: number }>({ group: null, animId: 0 });
  const onSelectRef = useRef(onSelect);
  const selectedCodeRef = useRef(selectedCode);
  const countriesRef = useRef(countries);

  // 保持 ref 最新
  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);
  useEffect(() => { selectedCodeRef.current = selectedCode; }, [selectedCode]);
  useEffect(() => { countriesRef.current = countries; }, [countries]);

  // 初始化 globe（只跑一次）
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const GlobeModule = await import('globe.gl');
      const Globe = GlobeModule.default as any;
      const THREE = await import('three');

      if (cancelled || !containerRef.current) return;

      const globe = Globe()(containerRef.current)
        .globeImageUrl('https://unpkg.com/three-globe/example/img/earth-dark.jpg')
        .backgroundColor('#000010')
        .atmosphereColor('#0a1a3a')
        .atmosphereAltitude(0.3)
        .pointLat((d: any) => d.lat)
        .pointLng((d: any) => d.lng)
        .pointColor(() => '#64c8ff')
        .pointAltitude(0.015)
        .pointRadius(0.4)
        .pointResolution(24)
        .pointLabel((d: any) => `${d.flag} ${d.nameCN} · ${d.name}`)
        .onPointClick((d: any) => onSelectRef.current(d.code))
        .enablePointerInteraction(true);

      globe.controls().autoRotate = true;
      globe.controls().autoRotateSpeed = 0.12;
      globe.controls().minDistance = 130;
      globe.controls().maxDistance = 600;

      globeRef.current = globe;
      (window as any).__THREE = THREE; // 供 lighthouse 使用
      (window as any).__GLOBE__ = globe; // 调试用

      // 如果数据已经到了，立即设置
      if (countriesRef.current.length) {
        globe.pointsData(countriesRef.current);
      }
    })();

    return () => {
      cancelled = true;
      if (lighthouseRef.current.animId) cancelAnimationFrame(lighthouseRef.current.animId);
    };
  }, []);

  // 更新光点数据
  useEffect(() => {
    if (!globeRef.current || !countries.length) return;
    globeRef.current.pointsData(countries);
  }, [countries]);

  // 选中国家时：旋转 + 灯塔
  useEffect(() => {
    if (!globeRef.current || !selectedCode) {
      // 清除灯塔
      if (lighthouseRef.current.group) {
        globeRef.current?.scene().remove(lighthouseRef.current.group);
        lighthouseRef.current.group = null;
      }
      if (lighthouseRef.current.animId) {
        cancelAnimationFrame(lighthouseRef.current.animId);
        lighthouseRef.current.animId = 0;
      }
      if (globeRef.current) globeRef.current.controls().autoRotate = true;
      return;
    }

    const country = countries.find((c) => c.code === selectedCode);
    if (!country) return;

    const globe = globeRef.current;
    const THREE: typeof import('three') = (window as any).__THREE;
    if (!THREE) return;

    // 停止自转，旋转到目标
    globe.controls().autoRotate = false;
    globe.pointOfView({ lat: country.lat, lng: country.lng, altitude: 1.4 }, 1000);

    // 延迟创建灯塔（等旋转动画完成）
    const timer = setTimeout(() => {
      createLighthouse(globe, THREE, country.lat, country.lng, lighthouseRef);
    }, 500);

    return () => clearTimeout(timer);
  }, [selectedCode, countries]);

  return <div ref={containerRef} id="globe-container" />;
}

// ═══════ 3D 灯塔特效（从 music-globe 迁移） ═══════
function latLngToVec3(lat: number, lng: number, radius: number, THREE: typeof import('three')) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function createLighthouse(
  globe: any,
  THREE: typeof import('three'),
  lat: number,
  lng: number,
  ref: React.MutableRefObject<{ group: any; animId: number }>
) {
  // 清除旧灯塔
  if (ref.current.group) globe.scene().remove(ref.current.group);
  if (ref.current.animId) cancelAnimationFrame(ref.current.animId);

  const R = globe.getGlobeRadius();
  const group = new THREE.Group();
  const pos = latLngToVec3(lat, lng, R, THREE);
  const dir = pos.clone().normalize();

  // ── 光柱底座 ──
  const baseGeo = new THREE.SphereGeometry(0.6, 32, 32);
  const baseMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.copy(dir.clone().multiplyScalar(R + 0.3));
  group.add(base);

  // ── 光柱主体 ──
  const beamH = 8;
  const beamGeo = new THREE.CylinderGeometry(0.12, 0.3, beamH, 16, 4, true);
  const beamMat = new THREE.MeshBasicMaterial({ color: 0x64c8ff, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.position.copy(dir.clone().multiplyScalar(R + beamH / 2 + 0.5));
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  group.add(beam);

  // ── 外部光晕柱 ──
  const outerGeo = new THREE.CylinderGeometry(0.35, 0.55, beamH * 1.2, 16, 4, true);
  const outerMat = new THREE.MeshBasicMaterial({ color: 0x4488cc, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide });
  const outer = new THREE.Mesh(outerGeo, outerMat);
  outer.position.copy(dir.clone().multiplyScalar(R + beamH / 2 + 0.4));
  outer.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  group.add(outer);

  // ── 顶部闪焰球 ──
  const tipGeo = new THREE.SphereGeometry(0.45, 32, 32);
  const tipMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 });
  const tip = new THREE.Mesh(tipGeo, tipMat);
  tip.position.copy(dir.clone().multiplyScalar(R + beamH + 1.2));
  group.add(tip);

  // ── 顶部光晕 ──
  const haloGeo = new THREE.SphereGeometry(0.9, 16, 16);
  const haloMat = new THREE.MeshBasicMaterial({ color: 0x88ccff, transparent: true, opacity: 0.25, depthWrite: false });
  const halo = new THREE.Mesh(haloGeo, haloMat);
  halo.position.copy(dir.clone().multiplyScalar(R + beamH + 1.2));
  group.add(halo);

  // ── 扩散光环 (3层) ──
  const rings: any[] = [];
  for (let i = 0; i < 3; i++) {
    const ringGeo = new THREE.TorusGeometry(1.3 + i * 1.0, 0.04, 8, 48);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x64c8ff, transparent: true, opacity: 0.4 - i * 0.12, depthWrite: false });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.copy(dir.clone().multiplyScalar(R + 0.1));
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    ring.userData = { baseScale: 1, phase: i * 0.7 };
    group.add(ring);
    rings.push(ring);
  }

  // ── 上升粒子 ──
  const pCount = 80;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const t = Math.random();
    const p = dir.clone().multiplyScalar(R + 1 + t * beamH);
    p.x += (Math.random() - 0.5) * 3;
    p.y += (Math.random() - 0.5) * 3;
    p.z += (Math.random() - 0.5) * 3;
    pPos[i * 3] = p.x;
    pPos[i * 3 + 1] = p.y;
    pPos[i * 3 + 2] = p.z;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ color: 0xaaddff, size: 0.15, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending });
  const particles = new THREE.Points(pGeo, pMat);
  group.add(particles);

  globe.scene().add(group);
  ref.current.group = group;

  // ── 动画循环 ──
  const start = performance.now();
  function anim(now: number) {
    const t = (now - start) / 1000;
    beam.material.opacity = 0.3 + Math.sin(t * 2) * 0.1;
    outer.material.opacity = 0.1 + Math.sin(t * 1.5) * 0.05;
    tip.material.opacity = 0.85 + Math.sin(t * 3) * 0.15;
    halo.material.opacity = 0.2 + Math.sin(t * 2.5) * 0.1;
    base.material.opacity = 0.8 + Math.sin(t * 2) * 0.2;

    rings.forEach((r, i) => {
      const s = r.userData.baseScale + Math.sin(t * 2.5 + r.userData.phase) * 0.25;
      r.scale.setScalar(s);
      r.material.opacity = 0.35 - i * 0.1 + Math.sin(t * 3 + r.userData.phase) * 0.15;
    });

    // 粒子浮动
    const posArr = particles.geometry.attributes.position.array;
    for (let i = 0; i < pCount; i++) {
      posArr[i * 3 + 1] += Math.sin(t * 4 + i * 0.3) * 0.015;
      posArr[i * 3] += Math.cos(t * 3 + i * 0.4) * 0.01;
    }
    particles.geometry.attributes.position.needsUpdate = true;

    ref.current.animId = requestAnimationFrame(anim);
  }
  ref.current.animId = requestAnimationFrame(anim);
}
