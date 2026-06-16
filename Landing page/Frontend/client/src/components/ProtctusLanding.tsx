import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Button } from '@/components/ui/button';
import { useLocation } from 'wouter';
import ScrollIndicator from './ScrollIndicator';
import AudioController from './AudioController';
import LoadingSequence from './LoadingSequence';
import ProgressBar from './ProgressBar';
import WaitlistModal from './WaitlistModal';
import Footer from './Footer';
import { Sparkles } from 'lucide-react';
// Logo sourced from public dir below

gsap.registerPlugin(ScrollTrigger);

export default function ProtctusLanding() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef({ isDragging: false, startX: 0, startY: 0, rotX: 0, rotY: 0, targetRotX: 0, targetRotY: 0 });
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [showLoading, setShowLoading] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);
  const [showWaitlistModal, setShowWaitlistModal] = useState(false);
  const [, setLocation] = useLocation();
  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
    
    const xc = rect.width / 2;
    const yc = rect.height / 2;
    const dx = (x - xc) / xc;
    const dy = (y - yc) / yc;
    card.style.transform = `perspective(1000px) rotateX(${-dy * 10}deg) rotateY(${dx * 10}deg) translateY(-6px)`;
  };

  const handleCardMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)`;
  };

  const playHoverSound = () => {
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) return;
      const ctx = new AudioCtxClass();
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(650, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1050, ctx.currentTime + 0.08);
      
      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch (e) {
      // AudioContext blocked
    }
  };

  const particlesRef = useRef<THREE.Points | null>(null);
  const sphereRef = useRef<THREE.Mesh | null>(null);
  const orbitLinesRef = useRef<THREE.Group | null>(null);
  const gridRef = useRef<THREE.Group | null>(null);
  const shieldRef = useRef<THREE.Mesh | null>(null);
  const hexPatternsRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x1c1919, 15, 60);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0, 20);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: false,
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x1c1919);
    rendererRef.current = renderer;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
    directionalLight.position.set(10, 10, 10);
    scene.add(directionalLight);

    const particleCount = 1500;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleVelocities: number[] = [];

    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePositions[i] = (Math.random() - 0.5) * 50;
      particlePositions[i + 1] = (Math.random() - 0.5) * 50;
      particlePositions[i + 2] = (Math.random() - 0.5) * 50;
      particleVelocities.push(
        (Math.random() - 0.5) * 0.02,
        (Math.random() - 0.5) * 0.02,
        (Math.random() - 0.5) * 0.02
      );
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    const particleMaterial = new THREE.PointsMaterial({
      color: 0xaaaaaa,
      size: 0.08,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);
    particlesRef.current = particles;
    (particles as any).velocities = particleVelocities;

    const sphereGeometry = new THREE.SphereGeometry(2.5, 64, 64);
    const sphereMaterial = new THREE.MeshStandardMaterial({
      color: 0x2a2a2a,
      roughness: 0.95,
      metalness: 0.05,
      transparent: true,
      opacity: 0,
    });
    const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
    scene.add(sphere);
    sphereRef.current = sphere;

    const orbitGroup = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const radius = 3.5 + i * 0.6;
      const segments = 128;
      const curve = new THREE.EllipseCurve(
        0, 0,
        radius, radius,
        0, 2 * Math.PI,
        false,
        Math.random() * Math.PI
      );
      const points = curve.getPoints(segments);
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({ 
        color: 0xdddddd, 
        transparent: true, 
        opacity: 0,
        linewidth: 1,
      });
      const line = new THREE.LineLoop(geometry, material);
      line.rotation.x = Math.random() * Math.PI * 0.5;
      line.rotation.y = Math.random() * Math.PI * 0.5;
      line.rotation.z = Math.random() * Math.PI * 0.5;
      orbitGroup.add(line);
    }
    scene.add(orbitGroup);
    orbitLinesRef.current = orbitGroup;

    const gridGroup = new THREE.Group();
    const gridSize = 30;
    const divisions = 60;
    const step = gridSize / divisions;

    for (let i = 0; i <= divisions; i++) {
      const points = [];
      const v = -gridSize / 2 + i * step;
      
      points.push(new THREE.Vector3(-gridSize / 2, v, 0));
      points.push(new THREE.Vector3(gridSize / 2, v, 0));
      const geometry1 = new THREE.BufferGeometry().setFromPoints(points);
      const material1 = new THREE.LineBasicMaterial({ 
        color: 0x666666, 
        transparent: true, 
        opacity: 0 
      });
      const line1 = new THREE.Line(geometry1, material1);
      gridGroup.add(line1);

      const points2 = [];
      points2.push(new THREE.Vector3(v, -gridSize / 2, 0));
      points2.push(new THREE.Vector3(v, gridSize / 2, 0));
      const geometry2 = new THREE.BufferGeometry().setFromPoints(points2);
      const material2 = new THREE.LineBasicMaterial({ 
        color: 0x666666, 
        transparent: true, 
        opacity: 0 
      });
      const line2 = new THREE.Line(geometry2, material2);
      gridGroup.add(line2);
    }

    gridGroup.position.z = -5;
    scene.add(gridGroup);
    gridRef.current = gridGroup;

    const shieldGeometry = new THREE.SphereGeometry(5, 64, 64, 0, Math.PI * 2, 0, Math.PI * 0.6);
    const shieldMaterial = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      roughness: 0.9,
      metalness: 0.1,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
    });
    const shield = new THREE.Mesh(shieldGeometry, shieldMaterial);
    shield.rotation.x = Math.PI;
    scene.add(shield);
    shieldRef.current = shield;

    const hexPatterns = new THREE.Group();
    const hexRadius = 0.3;
    const hexCount = 80;
    
    for (let i = 0; i < hexCount; i++) {
      const angle1 = Math.random() * Math.PI * 2;
      const angle2 = Math.random() * Math.PI * 0.5;
      const distance = 4.5 + Math.random() * 0.5;
      
      const hexShape = new THREE.Shape();
      for (let j = 0; j < 6; j++) {
        const angle = (j / 6) * Math.PI * 2;
        const x = Math.cos(angle) * hexRadius;
        const y = Math.sin(angle) * hexRadius;
        if (j === 0) {
          hexShape.moveTo(x, y);
        } else {
          hexShape.lineTo(x, y);
        }
      }
      hexShape.lineTo(Math.cos(0) * hexRadius, Math.sin(0) * hexRadius);
      
      const hexGeometry = new THREE.ShapeGeometry(hexShape);
      const hexMaterial = new THREE.MeshBasicMaterial({ 
        color: 0x888888, 
        transparent: true, 
        opacity: 0,
        side: THREE.DoubleSide,
      });
      const hexMesh = new THREE.Mesh(hexGeometry, hexMaterial);
      
      hexMesh.position.x = Math.cos(angle1) * Math.sin(angle2) * distance;
      hexMesh.position.y = Math.sin(angle1) * Math.sin(angle2) * distance;
      hexMesh.position.z = Math.cos(angle2) * distance;
      hexMesh.lookAt(0, 0, 0);
      
      hexPatterns.add(hexMesh);
    }
    scene.add(hexPatterns);
    hexPatternsRef.current = hexPatterns;

    let animationFrame: number;
    const animate = () => {
      animationFrame = requestAnimationFrame(animate);

      if (particlesRef.current) {
        const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
        const velocities = (particlesRef.current as any).velocities;
        
        for (let i = 0; i < positions.length; i += 3) {
          positions[i] += velocities[i];
          positions[i + 1] += velocities[i + 1];
          positions[i + 2] += velocities[i + 2];
          
          if (Math.abs(positions[i]) > 25) velocities[i] *= -1;
          if (Math.abs(positions[i + 1]) > 25) velocities[i + 1] *= -1;
          if (Math.abs(positions[i + 2]) > 25) velocities[i + 2] *= -1;
        }
        particlesRef.current.geometry.attributes.position.needsUpdate = true;
      }

      if (sphereRef.current) {
        sphereRef.current.rotation.y += 0.002;
        sphereRef.current.rotation.x += 0.001;
        sphereRef.current.rotation.y += (dragRef.current.targetRotY - sphereRef.current.rotation.y) * 0.05;
        sphereRef.current.rotation.x += (dragRef.current.targetRotX - sphereRef.current.rotation.x) * 0.05;
      }

      if (orbitLinesRef.current) {
        orbitLinesRef.current.children.forEach((line, i) => {
          line.rotation.z += 0.0008 * (i % 2 === 0 ? 1 : -1);
          line.rotation.y += 0.0005 * (i % 2 === 0 ? -1 : 1);
        });
        orbitLinesRef.current.rotation.y += (dragRef.current.targetRotY - orbitLinesRef.current.rotation.y) * 0.05;
        orbitLinesRef.current.rotation.x += (dragRef.current.targetRotX - orbitLinesRef.current.rotation.x) * 0.05;
      }

      if (gridRef.current) {
        gridRef.current.rotation.z += 0.0003;
        gridRef.current.rotation.y += (dragRef.current.targetRotY - gridRef.current.rotation.y) * 0.05;
        gridRef.current.rotation.x += (dragRef.current.targetRotX - gridRef.current.rotation.x) * 0.05;
      }

      if (shieldRef.current) {
        shieldRef.current.rotation.y += 0.001;
        shieldRef.current.rotation.y += (dragRef.current.targetRotY - shieldRef.current.rotation.y) * 0.05;
        shieldRef.current.rotation.x += (dragRef.current.targetRotX - shieldRef.current.rotation.x) * 0.05;
      }

      if (hexPatternsRef.current) {
        hexPatternsRef.current.rotation.y += 0.0005;
        hexPatternsRef.current.rotation.y += (dragRef.current.targetRotY - hexPatternsRef.current.rotation.y) * 0.05;
        hexPatternsRef.current.rotation.x += (dragRef.current.targetRotX - hexPatternsRef.current.rotation.x) * 0.05;
      }

      if (cameraRef.current) {
        const targetX = mouseRef.current.x * 2;
        const targetY = -mouseRef.current.y * 2;
        cameraRef.current.position.x += (targetX - cameraRef.current.position.x) * 0.03;
        cameraRef.current.position.y += (targetY - cameraRef.current.position.y) * 0.03;
        cameraRef.current.lookAt(0, 0, 0);
      }

      if (rendererRef.current && cameraRef.current) {
        rendererRef.current.render(scene, cameraRef.current);
      }
    };

    animate();

    const handleResize = () => {
      if (!cameraRef.current || !rendererRef.current) return;
      cameraRef.current.aspect = window.innerWidth / window.innerHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(window.innerWidth, window.innerHeight);
    };

    const handleMouseDown = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('button, a, input, select, [role="button"]')) return;
      dragRef.current.isDragging = true;
      dragRef.current.startX = e.clientX;
      dragRef.current.startY = e.clientY;
      dragRef.current.rotX = dragRef.current.targetRotX;
      dragRef.current.rotY = dragRef.current.targetRotY;
    };

    const handleMouseMoveDrag = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;

      if (!dragRef.current.isDragging) return;
      const deltaX = e.clientX - dragRef.current.startX;
      const deltaY = e.clientY - dragRef.current.startY;
      
      dragRef.current.targetRotY = dragRef.current.rotY + deltaX * 0.005;
      dragRef.current.targetRotX = dragRef.current.rotX + deltaY * 0.005;
    };

    const handleMouseUp = () => {
      dragRef.current.isDragging = false;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMoveDrag);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMoveDrag);
      window.removeEventListener('mouseup', handleMouseUp);
      cancelAnimationFrame(animationFrame);
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
    };
  }, []);

  useEffect(() => {
    if (!hasStarted || !containerRef.current) return;

    ScrollTrigger.create({
      trigger: '#section-1',
      start: 'top top',
      end: 'bottom top',
      onEnter: () => {
        if (particlesRef.current?.material instanceof THREE.PointsMaterial) {
          gsap.to(particlesRef.current.material, { opacity: 0.7, duration: 2 });
        }
      },
    });

    gsap.utils.toArray('.animate-section').forEach((section: any) => {
      const texts = section.querySelectorAll('.animate-text');
      if (texts.length) {
        gsap.fromTo(
          texts,
          { opacity: 0, y: 40, filter: 'blur(5px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 1.5,
            stagger: 0.3,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 70%',
              end: 'bottom 20%',
              toggleActions: 'play reverse play reverse'
            }
          }
        );
      }
    });

    ScrollTrigger.create({
      trigger: '#section-2',
      start: 'top center',
      end: 'bottom top',
      onEnter: () => {
        if (particlesRef.current?.material instanceof THREE.PointsMaterial) {
          gsap.to(particlesRef.current.material, { opacity: 0.3, duration: 1.5 });
        }
        if (sphereRef.current?.material instanceof THREE.MeshStandardMaterial) {
          gsap.to(sphereRef.current.material, { opacity: 1, duration: 2 });
          gsap.to(sphereRef.current.scale, { x: 1, y: 1, z: 1, duration: 2, ease: 'power2.out' });
        }
        if (orbitLinesRef.current) {
          orbitLinesRef.current.children.forEach((line, i) => {
            if (line instanceof THREE.Line && line.material instanceof THREE.LineBasicMaterial) {
              gsap.to(line.material, { opacity: 0.6, duration: 1.5, delay: i * 0.1 });
            }
          });
        }
        if (cameraRef.current) {
          gsap.to(cameraRef.current.position, { z: 15, duration: 2, ease: 'power2.inOut' });
        }
      },
      onLeave: () => {
        if (sphereRef.current?.material instanceof THREE.MeshStandardMaterial) {
          gsap.to(sphereRef.current.material, { opacity: 0, duration: 1 });
        }
        if (orbitLinesRef.current) {
          orbitLinesRef.current.children.forEach((line) => {
            if (line instanceof THREE.Line && line.material instanceof THREE.LineBasicMaterial) {
              gsap.to(line.material, { opacity: 0, duration: 1 });
            }
          });
        }
      },
    });

    ScrollTrigger.create({
      trigger: '#section-3',
      start: 'top center',
      end: 'bottom top',
      onEnter: () => {
        if (particlesRef.current?.material instanceof THREE.PointsMaterial) {
          gsap.to(particlesRef.current.material, { opacity: 0.2, duration: 1.5 });
        }
        if (gridRef.current) {
          gridRef.current.children.forEach((line, i) => {
            if (line instanceof THREE.Line && line.material instanceof THREE.LineBasicMaterial) {
              gsap.to(line.material, { opacity: 0.5, duration: 1.5, delay: (i % 20) * 0.01 });
            }
          });
        }
        if (cameraRef.current) {
          gsap.to(cameraRef.current.position, { z: 12, duration: 2.5, ease: 'power2.inOut' });
        }
      },
      onLeave: () => {
        if (gridRef.current) {
          gridRef.current.children.forEach((line) => {
            if (line instanceof THREE.Line && line.material instanceof THREE.LineBasicMaterial) {
              gsap.to(line.material, { opacity: 0, duration: 1 });
            }
          });
        }
      },
    });

    ScrollTrigger.create({
      trigger: '#section-features',
      start: 'top center',
      end: 'bottom top',
      onEnter: () => {
        if (particlesRef.current?.material instanceof THREE.PointsMaterial) {
          gsap.to(particlesRef.current.material, { opacity: 0.5, duration: 1.5 });
        }
        if (gridRef.current) {
          gridRef.current.children.forEach((line, i) => {
            if (line instanceof THREE.Line && line.material instanceof THREE.LineBasicMaterial) {
              gsap.to(line.material, { opacity: 0.8, duration: 1.5, delay: (i % 20) * 0.02 });
            }
          });
        }
        if (cameraRef.current) {
          gsap.to(cameraRef.current.position, { z: 8, duration: 3, ease: 'power2.inOut' });
        }
      },
      onLeave: () => {
        if (gridRef.current) {
          gridRef.current.children.forEach((line) => {
            if (line instanceof THREE.Line && line.material instanceof THREE.LineBasicMaterial) {
              gsap.to(line.material, { opacity: 0.2, duration: 1 });
            }
          });
        }
      },
    });

    ScrollTrigger.create({
      trigger: '#section-methodology',
      start: 'top center',
      end: 'bottom top',
      onEnter: () => {
        if (particlesRef.current?.material instanceof THREE.PointsMaterial) {
          gsap.to(particlesRef.current.material, { opacity: 0.4, duration: 1.5 });
        }
        if (hexPatternsRef.current) {
          hexPatternsRef.current.children.forEach((hex, i) => {
            if (hex instanceof THREE.Mesh && hex.material instanceof THREE.MeshBasicMaterial) {
              gsap.to(hex.material, { opacity: 0.6, duration: 2, delay: (i % 10) * 0.05 });
            }
          });
        }
        if (cameraRef.current) {
          gsap.to(cameraRef.current.position, { z: 12, duration: 3, ease: 'power2.inOut' });
        }
      },
      onLeave: () => {
        if (hexPatternsRef.current) {
          hexPatternsRef.current.children.forEach((hex) => {
            if (hex instanceof THREE.Mesh && hex.material instanceof THREE.MeshBasicMaterial) {
              gsap.to(hex.material, { opacity: 0, duration: 1 });
            }
          });
        }
      },
    });

    ScrollTrigger.create({
      trigger: '#section-4',
      start: 'top center',
      end: 'bottom bottom',
      onEnter: () => {
        if (particlesRef.current?.material instanceof THREE.PointsMaterial) {
          gsap.to(particlesRef.current.material, { opacity: 0.1, duration: 2 });
        }
        if (shieldRef.current?.material instanceof THREE.MeshStandardMaterial) {
          gsap.to(shieldRef.current.material, { opacity: 0.8, duration: 2.5 });
          gsap.to(shieldRef.current.scale, { x: 1, y: 1, z: 1, duration: 2.5, ease: 'power2.out' });
        }
        if (hexPatternsRef.current) {
          hexPatternsRef.current.children.forEach((hex, i) => {
            if (hex instanceof THREE.Mesh && hex.material instanceof THREE.MeshBasicMaterial) {
              gsap.to(hex.material, { opacity: 0.3, duration: 2, delay: (i % 10) * 0.05 });
            }
          });
        }
        if (cameraRef.current) {
          gsap.to(cameraRef.current.position, { z: 10, duration: 3, ease: 'power2.inOut' });
        }
      },
    });

    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, [hasStarted]);

  const handleStart = () => {
    setHasStarted(true);
  };

  const handleLoadingComplete = () => {
    setShowLoading(false);
  };

  return (
    <div ref={containerRef} className="relative w-full bg-[#1C1919]">
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes scanline {
          0% { top: -2%; opacity: 0; }
          5% { opacity: 0.8; }
          95% { opacity: 0.8; }
          100% { top: 102%; opacity: 0; }
        }
        .scanner-line {
          animation: scanline 2.5s linear infinite;
        }
      `}} />
      <canvas
        ref={canvasRef}
        className="fixed top-0 left-0 w-full h-screen z-0"
        data-testid="canvas-3d"
      />

      {showLoading && <LoadingSequence onComplete={handleLoadingComplete} />}

      {!showLoading && !hasStarted && (
        <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#1C1919] z-50 transition-opacity duration-1000">
          <div className="text-center mb-8">
            <p className="text-muted-foreground text-xs uppercase tracking-[0.3em] font-extralight mb-4 animate-pulse">
              Click to enter
            </p>
          </div>
          <Button
            onClick={handleStart}
            variant="outline"
            size="lg"
            className="uppercase tracking-[0.25em] text-sm font-light border-primary/40 hover:border-primary/80 hover:bg-primary/5 hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-500"
            data-testid="button-start-experience"
          >
            Initialize
          </Button>
        </div>
      )}

      <div id="section-1" className="animate-section relative min-h-screen flex items-center justify-center z-10">
        <div className="text-center max-w-4xl px-8 relative">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent opacity-50 blur-[50px] -z-10 pointer-events-none rounded-full" />
          <img
            src="/ic_protctus_logo.svg"
            alt="PROTCTUS"
            className="animate-text w-full max-w-2xl h-auto mx-auto mb-16 opacity-90 drop-shadow-[0_0_30px_rgba(255,255,255,0.1)] transition-all duration-1000"
            data-testid="img-logo"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
          <div className="space-y-6">
            <p className="animate-text text-foreground/70 text-sm uppercase tracking-[0.35em] font-extralight leading-relaxed drop-shadow-md">
              Initializing secure environment...
            </p>
            <p className="animate-text text-foreground/80 text-base uppercase tracking-[0.3em] font-light leading-relaxed drop-shadow-md">
              Built not to be seen — but to protect.
            </p>
          </div>
        </div>
      </div>

      <div id="section-2" className="animate-section relative min-h-screen flex items-center justify-center z-10">
        <div className="text-center max-w-3xl px-8">
          <div className="space-y-10 relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/5 via-transparent to-transparent opacity-40 blur-[40px] -z-10 pointer-events-none" />
            <p className="animate-text text-foreground/85 text-lg uppercase tracking-[0.3em] font-light leading-relaxed drop-shadow-[0_0_12px_rgba(255,255,255,0.15)]">
              Every signal inspected.
            </p>
            <p className="animate-text text-foreground/85 text-lg uppercase tracking-[0.3em] font-light leading-relaxed drop-shadow-[0_0_12px_rgba(255,255,255,0.15)]">
              Every breach neutralized before it exists.
            </p>
          </div>
        </div>
      </div>

      <div id="section-3" className="animate-section relative min-h-screen flex items-center justify-center z-10">
        <div className="text-center max-w-3xl px-8">
          <div className="space-y-12 relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent opacity-30 blur-[60px] -z-10 pointer-events-none" />
            <p className="animate-text text-foreground/90 text-2xl uppercase tracking-[0.25em] font-light leading-relaxed drop-shadow-[0_0_15px_rgba(255,255,255,0.2)] hover:text-white transition-colors duration-500">
              It learns.
            </p>
            <p className="animate-text text-foreground/90 text-2xl uppercase tracking-[0.25em] font-light leading-relaxed drop-shadow-[0_0_15px_rgba(255,255,255,0.2)] hover:text-white transition-colors duration-500">
              Adapts.
            </p>
            <p className="animate-text text-foreground/90 text-2xl uppercase tracking-[0.25em] font-light leading-relaxed drop-shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:text-white transition-colors duration-500">
              And evolves.
            </p>
          </div>
        </div>
      </div>

      <div id="section-features" className="animate-section relative min-h-[150vh] flex items-center justify-center z-10 py-32">
        <div className="w-full max-w-4xl px-8 flex flex-col space-y-[40vh]">
          {/* Feature 1 */}
          <div className="text-left relative">
            <p className="animate-text text-primary/70 text-sm uppercase tracking-[0.4em] font-bold mb-4 drop-shadow-[0_0_8px_rgba(255,255,255,0.1)]">AI Threat Engine</p>
            <p className="animate-text text-foreground/85 text-xl md:text-2xl uppercase tracking-[0.2em] font-light leading-relaxed drop-shadow-[0_0_12px_rgba(255,255,255,0.15)]">
              Localized intelligence.
              <br />Zero-day threats neutralized on-device.
            </p>
          </div>
          
          {/* Feature 2 */}
          <div className="text-right relative">
            <p className="animate-text text-primary/70 text-sm uppercase tracking-[0.4em] font-bold mb-4 drop-shadow-[0_0_8px_rgba(255,255,255,0.1)]">Sentinel Service</p>
            <p className="animate-text text-foreground/85 text-xl md:text-2xl uppercase tracking-[0.2em] font-light leading-relaxed drop-shadow-[0_0_12px_rgba(255,255,255,0.15)]">
              Real-time monitoring.
              <br />Silent execution.
            </p>
          </div>
          
          {/* Feature 3 */}
          <div className="text-left relative">
            <p className="animate-text text-primary/70 text-sm uppercase tracking-[0.4em] font-bold mb-4 drop-shadow-[0_0_8px_rgba(255,255,255,0.1)]">DNS Network Shield</p>
            <p className="animate-text text-foreground/85 text-xl md:text-2xl uppercase tracking-[0.2em] font-light leading-relaxed drop-shadow-[0_0_12px_rgba(255,255,255,0.15)]">
              Traffic encrypted.
              <br />Trackers blinded at the source.
            </p>
          </div>
          
          {/* Feature 4 */}
          <div className="text-right relative">
            <p className="animate-text text-primary/70 text-sm uppercase tracking-[0.4em] font-bold mb-4 drop-shadow-[0_0_8px_rgba(255,255,255,0.1)]">Deep System Audit</p>
            <p className="animate-text text-foreground/85 text-xl md:text-2xl uppercase tracking-[0.2em] font-light leading-relaxed drop-shadow-[0_0_12px_rgba(255,255,255,0.15)]">
              Microphone, Camera, and Stalkerware
              <br />heavily surveilled.
            </p>
          </div>

          {/* Feature 5 */}
          <div className="text-left relative">
            <p className="animate-text text-primary/70 text-sm uppercase tracking-[0.4em] font-bold mb-4 drop-shadow-[0_0_8px_rgba(255,255,255,0.1)]">Dark Web Recon</p>
            <p className="animate-text text-foreground/85 text-xl md:text-2xl uppercase tracking-[0.2em] font-light leading-relaxed drop-shadow-[0_0_12px_rgba(255,255,255,0.15)]">
              Your identity cross-referenced
              <br />against the abyss.
            </p>
          </div>
        </div>
      </div>

      <div id="section-methodology" className="animate-section relative min-h-screen flex items-center justify-center z-10 py-32 bg-[#1C1919]/50 backdrop-blur-md border-y border-white/5">
        <div className="text-center max-w-5xl px-8 relative z-20">
          <h2 className="animate-text text-primary/80 text-sm uppercase tracking-[0.4em] font-bold mb-16 drop-shadow-[0_0_8px_rgba(255,255,255,0.1)]">
            Our Security Methodology
          </h2>
          <div className="grid md:grid-cols-3 gap-12 text-left">
            <div className="animate-text flex flex-col space-y-4 relative group">
              <div className="absolute -inset-4 bg-primary/5 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              <h3 className="text-xl uppercase tracking-[0.15em] font-semibold text-white drop-shadow-md">100% On-Device</h3>
              <div className="h-px w-12 bg-primary/50 group-hover:w-full transition-all duration-700"></div>
              <p className="text-foreground/70 font-light leading-relaxed">
                Your data is your property. Our engine executes completely locally without sending telemetric data or payloads to remote servers.
              </p>
            </div>
            <div className="animate-text flex flex-col space-y-4 relative group">
              <div className="absolute -inset-4 bg-primary/5 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              <h3 className="text-xl uppercase tracking-[0.15em] font-semibold text-white drop-shadow-md">Proc Malware Engine</h3>
              <div className="h-px w-12 bg-primary/50 group-hover:w-full transition-all duration-700"></div>
              <p className="text-foreground/70 font-light leading-relaxed">
                We utilize the proprietary Proc Malware Engine combined with advanced machine learning heuristics to match sophisticated zero-day threats in real-time.
              </p>
            </div>
            <div className="animate-text flex flex-col space-y-4 relative group">
              <div className="absolute -inset-4 bg-primary/5 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              <h3 className="text-xl uppercase tracking-[0.15em] font-semibold text-white drop-shadow-md">Zero-Trust DNS</h3>
              <div className="h-px w-12 bg-primary/50 group-hover:w-full transition-all duration-700"></div>
              <p className="text-foreground/70 font-light leading-relaxed">
                Establishing a local VPN tunnel enforces strict DNS filtering, blinding trackers and neutralizing phishing domains at the source.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div id="section-4" className="animate-section relative min-h-screen flex items-center justify-center z-10">
        <div className="text-center max-w-4xl px-8">
          <div className="space-y-14 relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent opacity-60 blur-[80px] -z-10 pointer-events-none" />
            
            <p className="animate-text text-foreground/95 text-3xl uppercase tracking-[0.2em] font-light leading-relaxed drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
              This is not a product.
            </p>
            <p className="animate-text text-foreground/95 text-3xl uppercase tracking-[0.2em] font-light leading-relaxed drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
              It's a shield.
            </p>
            <div className="relative inline-block animate-text">
              <h1 className="text-foreground text-4xl uppercase tracking-[0.2em] font-normal leading-relaxed drop-shadow-[0_0_30px_rgba(255,255,255,0.4)] tracking-widest bg-clip-text">
                PROTCTUS
              </h1>
              <div className="absolute -inset-4 bg-white/5 blur-[20px] rounded-full -z-10 animate-pulse"></div>
            </div>
            
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-6 animate-text">
              <Button
                variant="default"
                size="lg"
                className="uppercase tracking-[0.25em] text-sm font-light bg-primary/90 hover:bg-primary border-0 shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:shadow-[0_0_35px_rgba(255,255,255,0.3)] hover:scale-[1.03] active:scale-[0.98] transition-all duration-500"
                data-testid="button-early-access"
                onClick={() => setShowWaitlistModal(true)}
              >
                Join Early Access
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="uppercase tracking-[0.25em] text-sm font-light border-primary/40 hover:border-primary/80 hover:bg-primary/5 shadow-[0_0_20px_rgba(255,255,255,0.05)] hover:shadow-[0_0_30px_rgba(255,255,255,0.15)] hover:scale-[1.03] active:scale-[0.98] transition-all duration-500"
                onClick={() => setLocation('/features')}
              >
                Explore Engine Architecture
              </Button>
            </div>

            <p className="animate-text text-primary text-xs uppercase tracking-[0.4em] font-medium pt-8">
              Built to protect. Not to show off.
            </p>
          </div>
        </div>
      </div>

      <div id="section-pricing" className="animate-section relative min-h-screen flex items-center justify-center z-10 py-32">
        <div className="text-center max-w-5xl px-8 relative z-20">
          <h2 className="animate-text text-primary/70 text-sm uppercase tracking-[0.4em] font-bold mb-8 drop-shadow-[0_0_8px_rgba(255,255,255,0.1)]">
            What is Protctus?
          </h2>
          <p className="animate-text text-foreground/90 text-xl uppercase tracking-[0.15em] font-light leading-relaxed drop-shadow-[0_0_12px_rgba(255,255,255,0.15)] mb-16">
            Protctus is an advanced, on-device cybersecurity application designed to protect your mobile ecosystem from zero-day threats, stalkerware, and network interception without compromising privacy.
          </p>

          <h2 className="animate-text text-primary/70 text-sm uppercase tracking-[0.4em] font-bold mb-8 drop-shadow-[0_0_8px_rgba(255,255,255,0.1)] mt-16">
            Pricing & Services
          </h2>
          <div className="grid md:grid-cols-2 gap-8 text-left">
            <div className="animate-text bg-white/5 border border-white/10 p-8 rounded-2xl backdrop-blur-sm hover:bg-white/10 transition-colors duration-500">
              <h3 className="text-xl uppercase tracking-[0.2em] font-medium mb-4 text-white">Premium Subscription</h3>
              <p className="text-foreground/70 font-light tracking-wide mb-6 min-h-[60px]">Unlocks full protection including Deep Scanning, Dark Web Recon, and Advanced Threat Engine.</p>
              <p className="text-2xl font-light tracking-widest text-primary">₹349 / Year</p>
            </div>
            <div className="animate-text bg-white/5 border border-white/10 p-8 rounded-2xl backdrop-blur-sm hover:bg-white/10 transition-colors duration-500">
              <h3 className="text-xl uppercase tracking-[0.2em] font-medium mb-4 text-white">Elite Tier</h3>
              <p className="text-foreground/70 font-light tracking-wide mb-6 min-h-[60px]">The ultimate security package offering advanced settings, ghost app detector and maximum defense.</p>
              <p className="text-2xl font-light tracking-widest text-primary">₹799 / Year</p>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION THE PROJECT TEAM */}
      <div id="section-creator" className="animate-section relative flex flex-col items-center justify-center z-10 py-24 bg-black/20 border-t border-white/5">
        <div className="text-center max-w-5xl px-8 relative z-20 w-full">
          <h2 className="animate-text text-primary/70 text-sm uppercase tracking-[0.4em] font-bold mb-12 drop-shadow-[0_0_8px_rgba(255,255,255,0.1)]">
            The Project Team
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                id: '01',
                name: 'Jatin',
                role: 'Lead Developer & Architect',
                desc: 'Dedicated to advancing mobile privacy and zero-trust security.',
                link: 'https://linkedin.com/in/huntwter'
              },
              {
                id: '02',
                name: 'Swapnil Chaurasiya',
                role: 'Collaborator',
                desc: 'Contributing expertise to fortify the Protctus platform.',
                link: 'https://www.linkedin.com/in/swapnil-chaurasiya-9a8b3a321/'
              },
              {
                id: '03',
                name: 'Vinayak Chaurasiya',
                role: 'Tester',
                desc: 'Ensuring the robustness and quality of the platform through testing.'
              },
              {
                id: '04',
                name: 'Kunal Dhakad',
                role: 'Tester',
                desc: 'Performing comprehensive performance testing and system validation.'
              }
            ].map((member) => (
              <div 
                key={member.id}
                className="animate-text flex flex-col items-center gap-4 bg-black/40 border border-white/10 hover:border-primary/50 p-6 rounded-2xl backdrop-blur-md transition-colors duration-300 relative overflow-hidden group cursor-default shadow-[inset_0_0_20px_rgba(255,255,255,0.02)] hover:shadow-[0_0_35px_rgba(122,144,164,0.25)]"
                onMouseMove={handleCardMouseMove}
                onMouseLeave={handleCardMouseLeave}
                onMouseEnter={playHoverSound}
                style={{ transition: 'transform 0.15s ease-out, background-color 0.3s ease, border-color 0.3s ease', transformStyle: 'preserve-3d' } as React.CSSProperties}
              >
                {/* HUD Corner Brackets */}
                <div className="absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t border-l border-primary/30 group-hover:border-primary transition-colors duration-300" />
                <div className="absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t border-r border-primary/30 group-hover:border-primary transition-colors duration-300" />
                <div className="absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b border-l border-primary/30 group-hover:border-primary transition-colors duration-300" />
                <div className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b border-r border-primary/30 group-hover:border-primary transition-colors duration-300" />

                {/* Animated sweep laser scan line */}
                <div className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 scanner-line pointer-events-none z-10 shadow-[0_0_8px_hsl(var(--primary))]" />
                
                {/* Glossy hover radial gradient */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" style={{ background: 'radial-gradient(circle 200px at var(--mouse-x, 0px) var(--mouse-y, 0px), rgba(255,255,255,0.07), transparent)' }} />
                
                {/* Cyber HUD elements */}
                <div className="w-full flex justify-between items-center text-[9px] font-mono text-primary/60 mb-2 relative z-10" style={{ transform: 'translateZ(10px)' }}>
                  <span>SEC-AGENT // {member.id}</span>
                  <span className="flex items-center gap-1.5 text-primary font-bold tracking-widest">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" /> ONLINE
                  </span>
                </div>
                
                <h3 className="text-xl uppercase tracking-[0.2em] font-light text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]" style={{ transform: 'translateZ(25px)' }}>{member.name}</h3>
                <p className="text-primary text-xs uppercase tracking-widest font-semibold" style={{ transform: 'translateZ(15px)' }}>{member.role}</p>
                
                <p className="text-foreground/75 font-light tracking-wide text-xs min-h-[40px] text-center mt-2 relative z-10" style={{ transform: 'translateZ(10px)' }}>
                  {member.desc}
                </p>

                {member.link ? (
                  <a 
                    href={member.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="mt-6 w-full text-center inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-primary/30 bg-primary/5 text-primary hover:bg-primary/20 hover:border-primary/80 transition-all duration-300 text-[10px] uppercase tracking-widest relative z-20"
                    style={{ transform: 'translateZ(20px)' }}
                  >
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85(3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                    </svg>
                    LinkedIn
                  </a>
                ) : (
                  <div className="mt-6 w-full text-center opacity-0 pointer-events-none" style={{ transform: 'translateZ(20px)' }}>
                    <div className="inline-flex items-center gap-2 px-5 py-2.5 text-[10px] uppercase tracking-widest">Placeholder</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />

      {hasStarted && (
        <>
          <ProgressBar />
          <ScrollIndicator />
          <AudioController autoPlay={true} />
          <WaitlistModal open={showWaitlistModal} onOpenChange={setShowWaitlistModal} />
        </>
      )}
    </div>
  );
}
