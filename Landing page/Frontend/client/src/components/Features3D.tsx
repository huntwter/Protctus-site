import React, { useRef, useLayoutEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Text, Instances, Instance, MeshTransmissionMaterial, Line, Environment, RoundedBox, SpotLight, Float } from '@react-three/drei';
import { EffectComposer, DepthOfField, Noise, Vignette, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// ---------------------------------------------------------
// SCENE 1: PROC ENGINE (CPU DIE)
// ---------------------------------------------------------
function ProcEngineScene({ groupRef }: any) {
  const TRACE_COUNT = 800;
  const positions = useMemo(() => {
    const pos = [];
    for (let i = 0; i < TRACE_COUNT; i++) {
      pos.push([(Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 0.5]);
    }
    return pos;
  }, []);

  return (
    <group ref={groupRef} visible={false}>
      <Float speed={2} rotationIntensity={0.1} floatIntensity={0.5}>
        <mesh position={[0, 0, -1]}>
          <boxGeometry args={[12, 12, 0.5]} />
          <meshStandardMaterial color="#0A0A0A" roughness={0.4} metalness={0.9} envMapIntensity={1} />
        </mesh>
        {/* Central Core */}
        <mesh position={[0, 0, -0.6]}>
          <boxGeometry args={[4, 4, 1]} />
          <meshStandardMaterial color="#050505" roughness={0.1} metalness={1} envMapIntensity={2} />
        </mesh>
        <Instances limit={TRACE_COUNT}>
          <boxGeometry args={[0.05, 0.05, 0.05]} />
          <meshStandardMaterial color="#222" emissive="#10B981" emissiveIntensity={2.0} roughness={0.2} metalness={0.8} />
          {positions.map((pos, i) => (
            <Instance key={i} position={pos as any} scale={[Math.random() * 4, 0.1, 1]} />
          ))}
        </Instances>
      </Float>
    </group>
  );
}

// ---------------------------------------------------------
// SCENE 2: SMART SCAN (BLOOM MATRIX)
// ---------------------------------------------------------
function SmartScanScene({ groupRef, probesRef }: any) {
  const GRID_SIZE = 15;
  const positions = useMemo(() => {
    const pos = [];
    for (let x = 0; x < GRID_SIZE; x++) {
      for (let y = 0; y < GRID_SIZE; y++) {
        pos.push([(x - GRID_SIZE/2) * 0.5, (y - GRID_SIZE/2) * 0.5, 0]);
      }
    }
    return pos;
  }, []);

  return (
    <group ref={groupRef} visible={false}>
      <Instances limit={positions.length}>
        <boxGeometry args={[0.2, 0.2, 0.2]} />
        <meshStandardMaterial color="#111" metalness={0.8} roughness={0.2} envMapIntensity={1.5} />
        {positions.map((pos, i) => (
          <Instance key={i} position={pos as any} />
        ))}
      </Instances>
      <group ref={probesRef}>
        {[0, 1, 2].map(i => (
          <mesh key={i} position={[0,0,5]}>
            <cylinderGeometry args={[0.01, 0.01, 15]} />
            <meshBasicMaterial color="#10B981" transparent opacity={0.9} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// ---------------------------------------------------------
// SCENE 3: DEEP SCAN (FILESYSTEM TREE)
// ---------------------------------------------------------
function DeepScanScene({ groupRef, scannerPlaneRef }: any) {
  const NODE_COUNT = 150;
  const nodes = useMemo(() => {
    const pos = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      pos.push([(Math.random() - 0.5) * 8, -(Math.random() * 10), (Math.random() - 0.5) * 8]);
    }
    return pos;
  }, []);

  return (
    <group ref={groupRef} visible={false}>
      <mesh position={[0, 2, 0]}>
        <icosahedronGeometry args={[0.8, 1]} />
        <meshStandardMaterial color="#FFF" roughness={0.1} metalness={0.9} envMapIntensity={2} />
      </mesh>
      <Instances limit={NODE_COUNT}>
        <boxGeometry args={[0.25, 0.25, 0.25]} />
        <meshStandardMaterial color="#333" roughness={0.3} metalness={0.7} />
        {nodes.map((pos, i) => <Instance key={i} position={pos as any} rotation={[Math.random(), Math.random(), 0]} />)}
      </Instances>
      <mesh ref={scannerPlaneRef} position={[0, 3, 0]} rotation={[-Math.PI/2, 0, 0]}>
        <planeGeometry args={[25, 25]} />
        <meshBasicMaterial color="#10B981" transparent opacity={0.15} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------
// SCENE 4: GHOST APP (HIDDEN APP SCANNER)
// ---------------------------------------------------------
function GhostAppScene({ groupRef, redNodeRef, scannerLineRef }: any) {
  return (
    <group ref={groupRef} visible={false}>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
        {/* Premium Glass Phone chassis */}
        <RoundedBox args={[4.5, 9, 0.4]} radius={0.3} smoothness={4} position={[0, 0, 0]}>
          <MeshTransmissionMaterial 
            backside thickness={0.6} roughness={0.05} transmission={1} ior={1.5} 
            chromaticAberration={0.04} distortion={0.1} color="#A3A3A3"
          />
        </RoundedBox>
        {/* Normal apps */}
        <RoundedBox args={[1, 1, 0.1]} radius={0.1} position={[-1.2, 2.5, 0.1]}><meshStandardMaterial color="#FFF" metalness={0.5} roughness={0.2} /></RoundedBox>
        <RoundedBox args={[1, 1, 0.1]} radius={0.1} position={[1.2, 2.5, 0.1]}><meshStandardMaterial color="#FFF" metalness={0.5} roughness={0.2} /></RoundedBox>
        <RoundedBox args={[1, 1, 0.1]} radius={0.1} position={[-1.2, 0.5, 0.1]}><meshStandardMaterial color="#FFF" metalness={0.5} roughness={0.2} /></RoundedBox>
        {/* Hidden Ghost app */}
        <mesh ref={redNodeRef} position={[1.2, -1.5, 0.1]}>
          <boxGeometry args={[1, 1, 0.1]} />
          <meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={2.0} transparent opacity={0} />
        </mesh>
        {/* Scanner line */}
        <mesh ref={scannerLineRef} position={[0, 5, 0.3]}>
          <boxGeometry args={[4.6, 0.05, 0.5]} />
          <meshBasicMaterial color="#10B981" />
        </mesh>
      </Float>
    </group>
  );
}

// ---------------------------------------------------------
// SCENE 5: STALKWARE (PERMISSION GRAPH)
// ---------------------------------------------------------
function StalkwareScene({ groupRef, shieldRef }: any) {
  return (
    <group ref={groupRef} visible={false}>
      <Float speed={1.5} rotationIntensity={0.5} floatIntensity={0.5}>
        <mesh position={[-3, 2, 0]}><icosahedronGeometry args={[0.6, 1]} /><meshStandardMaterial color="#FFF" metalness={0.8} roughness={0.2} /></mesh>
        <mesh position={[3, 2, 0]}><icosahedronGeometry args={[0.6, 1]} /><meshStandardMaterial color="#FFF" metalness={0.8} roughness={0.2} /></mesh>
        <mesh position={[0, -3, 0]}><icosahedronGeometry args={[0.8, 1]} /><meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={2.0} metalness={0.5} roughness={0.2} /></mesh>
        <Line points={[[-3,2,0], [0,-3,0]]} color="#EF4444" lineWidth={3} />
        <Line points={[[3,2,0], [0,-3,0]]} color="#EF4444" lineWidth={3} />
        <mesh ref={shieldRef} position={[0, -0.5, 0]} scale={[0,0,0]}>
          <boxGeometry args={[8, 1.5, 2]} />
          <MeshTransmissionMaterial thickness={0.5} roughness={0.1} transmission={0.9} ior={1.2} color="#10B981" />
        </mesh>
      </Float>
    </group>
  );
}

// ---------------------------------------------------------
// SCENE 6: PHISHING (DNS FUNNEL)
// ---------------------------------------------------------
function DnsFunnelScene({ groupRef, packetsRef }: any) {
  return (
    <group ref={groupRef} visible={false}>
      {[5, 4, 3, 2, 1].map((radius, i) => (
        <mesh key={i} position={[0, 0, -i * 2.5]}>
          <torusGeometry args={[radius, 0.15, 16, 64]} />
          <meshStandardMaterial color={i === 4 ? "#10B981" : "#A3A3A3"} metalness={0.9} roughness={0.1} envMapIntensity={2} />
        </mesh>
      ))}
      <group ref={packetsRef}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <mesh key={i} position={[(Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, 5 + Math.random() * 8]}>
            <sphereGeometry args={[0.25, 32, 32]} />
            <meshStandardMaterial 
              color={i > 5 ? "#10B981" : "#EF4444"} 
              emissive={i > 5 ? "#10B981" : "#EF4444"} 
              emissiveIntensity={2.0}
              roughness={0.2} 
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// ---------------------------------------------------------
// SCENE 7: DARK WEB (NODE SPHERE)
// ---------------------------------------------------------
function DarkWebScene({ groupRef }: any) {
  const NODE_COUNT = 400;
  const nodes = useMemo(() => {
    const pos = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      const phi = Math.acos(-1 + (2 * i) / NODE_COUNT);
      const theta = Math.sqrt(NODE_COUNT * Math.PI) * phi;
      const r = 5.5;
      pos.push([r * Math.cos(theta) * Math.sin(phi), r * Math.sin(theta) * Math.sin(phi), r * Math.cos(phi)]);
    }
    return pos;
  }, []);

  return (
    <group ref={groupRef} visible={false}>
      <Instances limit={NODE_COUNT}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial color="#444" metalness={0.8} roughness={0.2} />
        {nodes.map((pos, i) => <Instance key={i} position={pos as any} />)}
      </Instances>
      {/* Identity Node */}
      <mesh position={[0, 0, 5.5]}>
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshStandardMaterial color="#FFF" emissive="#FFF" emissiveIntensity={2.0} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[5.4, 32, 32]} />
        <meshBasicMaterial color="#EF4444" wireframe transparent opacity={0.08} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------
// SCENE 8: PROTCTUS LAB (SHARDS)
// ---------------------------------------------------------
function LabScene({ groupRef, shardsRef }: any) {
  return (
    <group ref={groupRef} visible={false}>
      <group ref={shardsRef}>
        {[...Array(30)].map((_, i) => (
          <mesh key={i} position={[(Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12]} rotation={[Math.random()*Math.PI, Math.random()*Math.PI, 0]}>
            <octahedronGeometry args={[0.4 + Math.random() * 0.6]} />
            <MeshTransmissionMaterial thickness={0.8} roughness={0} transmission={1} ior={1.3} color="#10B981" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// ---------------------------------------------------------
// MAIN CINEMATIC CONTROLLER
// ---------------------------------------------------------
function CinematicSequence() {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  
  const [s1, s2, s3, s4, s5, s6, s7, s8] = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null)];
  const [t1, t2, t3, t4, t5, t6, t7, t8] = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null)];

  const smartProbesRef = useRef<THREE.Group>(null);
  const deepPlaneRef = useRef<THREE.Mesh>(null);
  const ghostRedNodeRef = useRef<THREE.Mesh>(null);
  const ghostScannerRef = useRef<THREE.Mesh>(null);
  const stalkShieldRef = useRef<THREE.Mesh>(null);
  const dnsPacketsRef = useRef<THREE.Group>(null);
  const labShardsRef = useRef<THREE.Group>(null);

  useLayoutEffect(() => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: "#scene-container", start: "top top", end: "bottom bottom", scrub: 1 } });
    const FADE = 0.5; const HOLD = 2;

    const fadeText = (ref: any, opacity: number, posOffset: number) => {
      tl.to(ref.current.children.map((c:any) => c.material), { opacity, duration: FADE }, "<");
      tl.to(ref.current.position, { y: posOffset, duration: FADE }, "<");
    };

    tl.set(s1.current, { visible: true });
    
    // 1. Proc Engine
    tl.fromTo(s1.current!.rotation, { y: -Math.PI/6 }, { y: Math.PI/6, duration: HOLD }, 0);
    fadeText(t1, 1, 0); tl.to({}, { duration: HOLD/2 }); fadeText(t1, 0, 1); tl.set(s1.current, { visible: false });

    // 2. Smart Scan
    tl.set(s2.current, { visible: true }); fadeText(t2, 1, 0);
    tl.fromTo(s2.current!.rotation, { x: Math.PI/6 }, { x: -Math.PI/8, duration: HOLD }, "<");
    smartProbesRef.current!.children.forEach((probe, i) => {
      tl.to(probe.position, { z: -2, x: (Math.random()-0.5)*5, y: (Math.random()-0.5)*5, duration: 0.5 }, "<");
    });
    fadeText(t2, 0, 1); tl.set(s2.current, { visible: false });

    // 3. Deep Scan
    tl.set(s3.current, { visible: true }); fadeText(t3, 1, 0);
    tl.fromTo(cameraRef.current!.position, { y: 0 }, { y: -8, duration: HOLD }, "<");
    tl.fromTo(deepPlaneRef.current!.position, { y: 3 }, { y: -10, duration: HOLD }, "<");
    fadeText(t3, 0, 1); tl.set(s3.current, { visible: false });

    // 4. Ghost App
    tl.to(cameraRef.current!.position, { y: 0, duration: 0.1 });
    tl.set(s4.current, { visible: true }); fadeText(t4, 1, 0);
    tl.fromTo(s4.current!.rotation, { y: Math.PI/6 }, { y: -Math.PI/6, duration: HOLD }, "<");
    tl.to(ghostScannerRef.current!.position, { y: -5, duration: HOLD }, "<");
    tl.to((ghostRedNodeRef.current!.material as THREE.Material), { opacity: 1, duration: 0.5 }, "<1");
    fadeText(t4, 0, 1); tl.set(s4.current, { visible: false });

    // 5. Stalkware
    tl.set(s5.current, { visible: true }); fadeText(t5, 1, 0);
    tl.fromTo(s5.current!.rotation, { z: -Math.PI/8 }, { z: Math.PI/8, duration: HOLD }, "<");
    tl.to(stalkShieldRef.current!.scale, { x: 1, y: 1, z: 1, duration: 0.5 }, "<1");
    fadeText(t5, 0, 1); tl.set(s5.current, { visible: false });

    // 6. Phishing
    tl.set(s6.current, { visible: true }); fadeText(t6, 1, 0);
    tl.fromTo(s6.current!.rotation, { x: Math.PI/6 }, { x: -Math.PI/8, duration: HOLD }, "<");
    tl.to(dnsPacketsRef.current!.position, { z: -10, duration: HOLD }, "<");
    fadeText(t6, 0, 1); tl.set(s6.current, { visible: false });

    // 7. Dark Web
    tl.set(s7.current, { visible: true }); fadeText(t7, 1, 0);
    tl.fromTo(s7.current!.rotation, { y: 0 }, { y: Math.PI, duration: HOLD }, "<");
    tl.fromTo(cameraRef.current!.position, { z: 15 }, { z: 8, duration: HOLD }, "<");
    fadeText(t7, 0, 1); tl.set(s7.current, { visible: false });

    // 8. Lab
    tl.to(cameraRef.current!.position, { z: 15, duration: 0.1 });
    tl.set(s8.current, { visible: true }); fadeText(t8, 1, 0);
    tl.to(labShardsRef.current!.children.map(c => c.position), { x: 0, y: 0, z: 0, duration: HOLD }, "<");
    tl.to(s8.current!.rotation, { y: Math.PI*2, duration: HOLD }, "<");

    return () => ScrollTrigger.getAll().forEach(t => t.kill());
  }, []);

  const TextBlock = ({ groupRef, title, desc }: any) => (
    <group ref={groupRef} position={[0, -2.5, 4]}>
      <Text fontSize={0.5} font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyeMZhrib2Bg-4.ttf" letterSpacing={0.1} color="#FFFFFF" anchorX="center" anchorY="bottom" maxWidth={10} outlineWidth={0.05} outlineColor="#000000">
        {title}
        <meshBasicMaterial transparent opacity={0} depthTest={false} />
      </Text>
      <Text fontSize={0.2} position={[0, -0.4, 0]} color="#E5E5E5" anchorX="center" anchorY="top" maxWidth={12} lineHeight={1.5} outlineWidth={0.03} outlineColor="#000000">
        {desc}
        <meshBasicMaterial transparent opacity={0} depthTest={false} />
      </Text>
    </group>
  );

  return (
    <>
      <perspectiveCamera ref={cameraRef} position={[0, 0, 15]} fov={45} />
      
      <ProcEngineScene groupRef={s1} />
      <SmartScanScene groupRef={s2} probesRef={smartProbesRef} />
      <DeepScanScene groupRef={s3} scannerPlaneRef={deepPlaneRef} />
      <GhostAppScene groupRef={s4} redNodeRef={ghostRedNodeRef} scannerLineRef={ghostScannerRef} />
      <StalkwareScene groupRef={s5} shieldRef={stalkShieldRef} />
      <DnsFunnelScene groupRef={s6} packetsRef={dnsPacketsRef} />
      <DarkWebScene groupRef={s7} />
      <LabScene groupRef={s8} shardsRef={labShardsRef} />

      <TextBlock groupRef={t1} title="PROC MALWARE ENGINE" desc="The heart of Protctus. The Proc Malware Engine discards stagnant signature databases in favor of real-time behavioral heuristics. By cross-referencing system calls, application intents, and Android permissions directly at the kernel level, it mathematically predicts and isolates zero-day threats before the payload executes." />
      <TextBlock groupRef={t2} title="SMART SCAN" desc="Powered by a highly optimized 64KB MurmurHash3 Bloom Filter. Smart Scan achieves O(1) lookup speeds, scanning installed applications in roughly 300 nanoseconds per file. By using probabilistic data structures, it verifies the cryptographic integrity of your apps without draining your battery or relying on cloud databases." />
      <TextBlock groupRef={t3} title="DEEP SCAN" desc="Deep Scan operates at the lowest storage levels. By invoking a foreground WakeLock, it recursively traverses every hidden directory, nested archive, and obfuscated background payload on your physical storage. It bypasses OS-level hiding techniques to uncover dormant malware waiting for a trigger condition." />
      <TextBlock groupRef={t4} title="GHOST APP DETECTION" desc="Ghost apps are malicious packages designed to run without a visible UI or launcher icon, silently executing in the background. Our detection engine analyzes Android Manifest intents and running headless services, immediately flagging and isolating apps that attempt to cloak their presence from the device owner." />
      <TextBlock groupRef={t5} title="STALKWARE PREVENTION" desc="Stalkware operates by abusing legitimate permissions. Protctus utilizes a strict 4-rule heuristic scoring system. It monitors combinations of sideloaded execution, Accessibility Service requests, and Device Admin privileges, instantly preventing unauthorized apps from surveilling your microphone, camera, or screen." />
      <TextBlock groupRef={t6} title="ON-DEVICE PHISHING (5-LAYER DNS)" desc="A proprietary 5-Layer AI DNS Filter that establishes a local VPN tunnel to intercept traffic on-device. It filters packets through zero-latency RBI Blacklists, Tranco Whitelists, IP validation, Brand Impersonation algorithms, and finally, deep Llama-3 TFLite Machine Learning models—neutralizing phishing domains and blinding trackers at the source." />
      <TextBlock groupRef={t7} title="DARK WEB RECON" desc="Your digital footprint extends far beyond your physical device. By continuously polling the XposedOrNot API against billions of encrypted dark web breach records, Protctus acts as your early warning system. It alerts you the exact millisecond your credentials, passwords, or personal data surface in a new criminal database leak." />
      <TextBlock groupRef={t8} title="PROTCTUS LAB" desc="The ultimate firewall is the user. The Protctus Lab gamifies advanced cybersecurity concepts, transforming users into active defenders through daily micro-learning, interactive threat quizzes, and an XP-driven ranking system that builds real-world threat awareness." />
    </>
  );
}

export default function Features3D() {
  return (
    <div className="w-full h-full bg-[#050505]">
      <Canvas shadows camera={{ position: [0, 0, 15], fov: 45 }}>
        <color attach="background" args={['#050505']} />
        
        {/* Studio Lighting Setup */}
        <ambientLight intensity={0.2} />
        <SpotLight position={[10, 20, 10]} angle={0.3} penumbra={1} intensity={200} castShadow color="#FFFFFF" />
        <SpotLight position={[-10, -10, -10]} angle={0.5} penumbra={1} intensity={100} color="#10B981" />
        <SpotLight position={[0, 0, 10]} angle={0.2} penumbra={1} intensity={50} color="#A3A3A3" />

        {/* Cinematic Environment Reflections */}
        <Environment preset="city" />

        <CinematicSequence />

        <EffectComposer disableNormalPass>
          <Noise opacity={0.02} />
          <DepthOfField target={[0, 0, 4]} focalLength={0.02} bokehScale={6} height={480} />
          <Vignette eskil={false} offset={0.1} darkness={1.1} />
          <Bloom luminanceThreshold={1.2} luminanceSmoothing={0.9} height={300} intensity={1.5} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
