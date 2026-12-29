import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Play,
  Pause,
  RefreshCw,
  ArrowRight,
  MessageSquare,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface LabPartInfo {
  key: string;
  name: string;
  category: string;
  summary: string;
  specs: string[];
  hardwareId?: string;
}

const LAB_PARTS: Record<string, LabPartInfo> = {
  mcu: {
    key: 'mcu',
    name: 'Microcontroller Board (Uno R3 Class)',
    category: 'Microcontrollers',
    summary:
      '5V ATmega328P development board with 14 digital I/O pins (6 PWM), 6 analog inputs, USB-to-serial bridge, and regulated power rails.',
    specs: ['Clock: 16 MHz 8-bit', 'Logic: 5 V DC', 'Flash: 32 KB', 'Interfaces: UART · I2C · SPI'],
    hardwareId: 'arduino-uno',
  },
  breadboard: {
    key: 'breadboard',
    name: 'Solderless Prototyping Breadboard',
    category: 'PCB & Passives',
    summary:
      'Interlocking spring-clip matrix for rapid circuit assembly without soldering. Power rails run horizontally; terminal strips connect vertically in groups of 5.',
    specs: ['400 Tie Points', 'Pitch: 2.54 mm (0.1 in)', 'Rails: 2x (+/-)', 'Current: ~1 A typical'],
    hardwareId: 'pcb',
  },
  ultrasonic: {
    key: 'ultrasonic',
    name: 'HC-SR04 Ultrasonic Rangefinder',
    category: 'Sensors',
    summary:
      'Emits an 8-cycle 40 kHz acoustic burst and times the returning echo to compute non-contact obstacle distance from 2 cm to 400 cm.',
    specs: ['Frequency: 40 kHz', 'Range: 2 – 400 cm', 'Voltage: 5 V DC', 'Pins: VCC · TRIG · ECHO · GND'],
    hardwareId: 'ultrasonic-sensor',
  },
  servo: {
    key: 'servo',
    name: 'Micro Positional Servo (SG90 Class)',
    category: 'Actuators',
    summary:
      'Closed-loop DC gearmotor controlled with a 50 Hz PWM signal. Pulse widths from ~1.0 ms to 2.0 ms position the horn across 0°–180°.',
    specs: ['Torque: ~1.8 kg·cm', 'Control: 50 Hz PWM', 'Angle: 0° – 180°', 'Voltage: 4.8 – 6 V'],
    hardwareId: 'servo-motor',
  },
  oled: {
    key: 'oled',
    name: 'I2C OLED Telemetry Display',
    category: 'Computing',
    summary:
      'High-contrast 128×64 monochrome OLED panel driven over a two-wire I2C bus (SDA/SCL) displaying live sensor distance and servo angle.',
    specs: ['Resolution: 128 × 64 px', 'Bus: I2C (0x3C)', 'Supply: 3.3 – 5 V', 'Self-emissive pixels'],
    hardwareId: 'esp32',
  },
};

function createMatTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#182235';
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle cutting-mat grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 1024; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(96, 165, 250, 0.24)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 1024; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(203, 213, 225, 0.55)';
  ctx.font = '600 22px monospace';
  ctx.fillText('PROPORIX HARDWARE BENCH  ·  METRIC 1:1', 42, 976);
  ctx.fillText('ESD SAFE MAT', 816, 976);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createPcbTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0e6d7a';
  ctx.fillRect(0, 0, 512, 384);

  // Subtle copper traces
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.28)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 16; i++) {
    const y = 30 + i * 20;
    ctx.beginPath();
    ctx.moveTo(60, y);
    ctx.lineTo(180 + (i % 3) * 30, y);
    ctx.lineTo(220 + (i % 3) * 30, y + 18);
    ctx.lineTo(440, y + 18);
    ctx.stroke();
  }

  // Border silkscreen
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.85)';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, 484, 356);

  // Labels
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('PROPORIX UNO', 178, 86);
  ctx.font = '600 14px monospace';
  ctx.fillText('DIGITAL (PWM~)  0..13', 160, 42);
  ctx.fillText('POWER   ANALOG IN A0..A5', 160, 352);

  // Gold pads along edges
  ctx.fillStyle = '#eab308';
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    ctx.arc(160 + i * 22, 24, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.arc(185 + i * 22, 360, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createBreadboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, 512, 384);

  // Power rail stripes
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(24, 22, 464, 6);
  ctx.fillRect(24, 338, 464, 6);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(24, 58, 464, 6);
  ctx.fillRect(24, 360, 464, 6);

  // Center trench
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(20, 180, 472, 24);

  // Tie holes
  ctx.fillStyle = '#1e293b';
  for (let col = 0; col < 24; col++) {
    const x = 36 + col * 19;
    // Top rail
    ctx.fillRect(x, 36, 6, 6);
    ctx.fillRect(x, 48, 6, 6);
    // Bottom rail
    ctx.fillRect(x, 326, 6, 6);
    ctx.fillRect(x, 348, 6, 6);
    // Upper strip
    for (let r = 0; r < 5; r++) {
      ctx.fillRect(x, 82 + r * 18, 6, 6);
    }
    // Lower strip
    for (let r = 0; r < 5; r++) {
      ctx.fillRect(x, 222 + r * 18, 6, 6);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function drawOledCanvas(
  ctx: CanvasRenderingContext2D,
  angleDeg: number,
  distanceCm: number,
  active: boolean,
) {
  ctx.fillStyle = '#040a14';
  ctx.fillRect(0, 0, 256, 128);

  // Top yellow band typical of 0.96" dual-color OLED
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('PROPORIX LAB  I2C 0x3C', 14, 26);

  // Bottom cyan readout
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(`DIST: ${distanceCm.toFixed(1)} cm`, 14, 68);
  ctx.font = '600 20px monospace';
  ctx.fillText(`SERVO: ${Math.round(angleDeg)} deg`, 14, 98);
  ctx.font = '500 14px monospace';
  ctx.fillStyle = active ? '#4ade80' : '#94a3b8';
  ctx.fillText(active ? 'SWEEP: ACTIVE' : 'SWEEP: PAUSED', 14, 118);
}

function createCurvedWire(
  start: THREE.Vector3,
  mid: THREE.Vector3,
  end: THREE.Vector3,
  color: number,
): THREE.Mesh {
  const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
  const geo = new THREE.TubeGeometry(curve, 20, 0.025, 8, false);
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.48,
    metalness: 0.05,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

export function Hardware3DLab({ compact = false }: { compact?: boolean }) {
  const { navigate, openTutor } = useApp();
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedKey, setSelectedKey] = useState<string>('mcu');
  const [sweepActive, setSweepActive] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [webglError, setWebglError] = useState('');

  const sweepRef = useRef(sweepActive);
  const autoRotateRef = useRef(autoRotate);
  const resetViewRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    sweepRef.current = sweepActive;
  }, [sweepActive]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!gl) {
        setWebglError('WebGL is not available in this browser context.');
        return;
      }
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      const rendererName = debugInfo
        ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '')
        : '';
      const isSoftwareGl = /swiftshader|llvmpipe|software/i.test(rendererName);

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: isSoftwareGl ? 'default' : 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setSize(container.clientWidth || 640, container.clientHeight || 420);
      container.innerHTML = '';
      container.appendChild(renderer.domElement);
    } catch {
      setWebglError('Unable to initialize the 3D Hardware Lab WebGL context.');
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#e2e8f0');
    scene.fog = new THREE.Fog('#e2e8f0', 14, 30);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    const defaultPos = new THREE.Vector3(5.6, 4.4, 6.2);
    const defaultTarget = new THREE.Vector3(0, 0.25, 0);
    camera.position.copy(defaultPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.minDistance = 2.6;
    controls.maxDistance = 14;
    controls.update();

    resetViewRef.current = () => {
      camera.position.copy(defaultPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    // Lighting: warm key + cool hemisphere fill + soft rim
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x334155, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.9);
    keyLight.position.set(6, 9, 5);
    keyLight.castShadow = renderer.shadowMap.enabled;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.65);
    rimLight.position.set(-6, 5, -5);
    scene.add(rimLight);

    // Collect selectable groups
    const selectableMeshes: THREE.Object3D[] = [];
    const tagPart = (group: THREE.Group, key: string) => {
      group.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.userData.partKey = key;
          selectableMeshes.push(child);
        }
      });
    };

    // Studio Desk / Mat
    const matTexture = createMatTexture();
    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 0.16, 6.4),
      new THREE.MeshStandardMaterial({ color: 0xffffff, map: matTexture, roughness: 0.78, metalness: 0.08 }),
    );
    desk.position.set(0, -0.08, 0);
    desk.receiveShadow = true;
    scene.add(desk);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60),
      new THREE.MeshStandardMaterial({ color: 0xdbe3ee, roughness: 0.92, metalness: 0 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.17;
    floor.receiveShadow = true;
    scene.add(floor);

    // 1. Microcontroller PCB (Uno R3 style)
    const mcuGroup = new THREE.Group();
    mcuGroup.position.set(-1.65, 0, 0.85);
    const pcbTex = createPcbTexture();
    const pcbBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.08, 1.9),
      new THREE.MeshStandardMaterial({ map: pcbTex, roughness: 0.36, metalness: 0.18 }),
    );
    pcbBoard.position.y = 0.09;
    pcbBoard.castShadow = true;
    pcbBoard.receiveShadow = true;
    mcuGroup.add(pcbBoard);

    // USB-B connector
    const usbPort = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.36, 0.42),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.9 }),
    );
    usbPort.position.set(-1.12, 0.31, -0.35);
    usbPort.castShadow = true;
    mcuGroup.add(usbPort);

    // Barrel jack
    const barrelJack = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.34, 0.36),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55, metalness: 0.15 }),
    );
    barrelJack.position.set(-1.1, 0.3, 0.52);
    barrelJack.castShadow = true;
    mcuGroup.add(barrelJack);

    // Pin headers (digital & analog)
    const headerMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 });
    const headerTop = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.22, 0.12), headerMat);
    headerTop.position.set(0.25, 0.24, -0.82);
    headerTop.castShadow = true;
    mcuGroup.add(headerTop);

    const headerBottom = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 0.12), headerMat);
    headerBottom.position.set(0.32, 0.24, 0.82);
    headerBottom.castShadow = true;
    mcuGroup.add(headerBottom);

    // ATmega328P DIP IC
    const mcuChip = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.16, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.1 }),
    );
    mcuChip.position.set(0.32, 0.2, 0.32);
    mcuChip.castShadow = true;
    mcuGroup.add(mcuChip);

    // Crystal oscillator
    const crystal = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.12, 0.14),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.92 }),
    );
    crystal.position.set(-0.22, 0.19, -0.1);
    mcuGroup.add(crystal);

    // Reset button
    const resetBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.1, 0.22),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.7 }),
    );
    resetBase.position.set(-0.98, 0.18, -0.78);
    mcuGroup.add(resetBase);
    const resetCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 }),
    );
    resetCap.position.set(-0.98, 0.25, -0.78);
    mcuGroup.add(resetCap);

    // Power LED
    const pwrLedMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x16a34a,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    });
    const pwrLed = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.06), pwrLedMat);
    pwrLed.position.set(0.95, 0.16, -0.42);
    mcuGroup.add(pwrLed);

    tagPart(mcuGroup, 'mcu');
    scene.add(mcuGroup);

    // 2. Breadboard
    const bbGroup = new THREE.Group();
    bbGroup.position.set(1.75, 0, 0.95);
    const bbTex = createBreadboardTexture();
    const bbBase = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.24, 1.85),
      new THREE.MeshStandardMaterial({ map: bbTex, roughness: 0.55, metalness: 0.04 }),
    );
    bbBase.position.y = 0.12;
    bbBase.castShadow = true;
    bbBase.receiveShadow = true;
    bbGroup.add(bbBase);

    // Three LEDs mounted on breadboard
    const ledColors = [0x1d4ed8, 0x22c55e, 0xf59e0b];
    const ledMeshes: THREE.MeshStandardMaterial[] = [];
    ledColors.forEach((hex, idx) => {
      const mat = new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: idx === 0 ? 0.9 : 0.35,
        roughness: 0.18,
        metalness: 0.05,
        transparent: true,
        opacity: 0.92,
      });
      ledMeshes.push(mat);
      const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.2, 16), mat);
      dome.position.set(-0.6 + idx * 0.55, 0.42, -0.25);
      dome.castShadow = true;
      bbGroup.add(dome);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), mat);
      cap.position.set(-0.6 + idx * 0.55, 0.52, -0.25);
      bbGroup.add(cap);
    });
    tagPart(bbGroup, 'breadboard');
    scene.add(bbGroup);

    // 3. HC-SR04 Ultrasonic Sensor
    const usGroup = new THREE.Group();
    usGroup.position.set(1.55, 0, -1.25);
    const usStand = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.12, 0.65),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 }),
    );
    usStand.position.y = 0.06;
    usStand.castShadow = true;
    usGroup.add(usStand);

    const usPcb = new THREE.Mesh(
      new THREE.BoxGeometry(1.65, 0.78, 0.09),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35, metalness: 0.18 }),
    );
    usPcb.position.set(0, 0.5, 0);
    usPcb.castShadow = true;
    usGroup.add(usPcb);

    const metalCanMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.92 });
    const meshFaceMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65, metalness: 0.35 });
    [-0.44, 0.44].forEach((offsetX) => {
      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.36, 24), metalCanMat);
      can.rotation.x = Math.PI / 2;
      can.position.set(offsetX, 0.52, 0.18);
      can.castShadow = true;
      usGroup.add(can);
      const face = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.02, 24), meshFaceMat);
      face.rotation.x = Math.PI / 2;
      face.position.set(offsetX, 0.52, 0.36);
      usGroup.add(face);
    });
    tagPart(usGroup, 'ultrasonic');
    scene.add(usGroup);

    // 4. Micro Servo Motor (SG90 style) with sweeping horn
    const servoGroup = new THREE.Group();
    servoGroup.position.set(-0.2, 0, -1.25);
    const servoBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.92, 0.52),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.3, metalness: 0.1 }),
    );
    servoBody.position.y = 0.46;
    servoBody.castShadow = true;
    servoGroup.add(servoBody);

    const servoTabs = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 0.08, 0.52),
      new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.35 }),
    );
    servoTabs.position.y = 0.68;
    servoGroup.add(servoTabs);

    const shaftHub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.16, 20),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }),
    );
    shaftHub.position.set(0.2, 0.98, 0);
    servoGroup.add(shaftHub);

    const servoHornPivot = new THREE.Group();
    servoHornPivot.position.set(0.2, 1.06, 0);
    const hornArm = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.07, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32 }),
    );
    hornArm.position.x = 0.25;
    hornArm.castShadow = true;
    servoHornPivot.add(hornArm);
    const hornCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.1, 12),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.3, metalness: 0.8 }),
    );
    servoHornPivot.add(hornCap);
    servoGroup.add(servoHornPivot);
    tagPart(servoGroup, 'servo');
    scene.add(servoGroup);

    // 5. OLED I2C Telemetry Display Module
    const oledGroup = new THREE.Group();
    oledGroup.position.set(-2.3, 0, -1.25);
    oledGroup.rotation.y = 0.28;

    const oledStand = new THREE.Mesh(
      new THREE.BoxGeometry(1.65, 0.14, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }),
    );
    oledStand.position.y = 0.07;
    oledGroup.add(oledStand);

    const oledPcb = new THREE.Mesh(
      new THREE.BoxGeometry(1.56, 1.02, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.38, metalness: 0.2 }),
    );
    oledPcb.position.set(0, 0.62, 0);
    oledPcb.rotation.x = -0.22;
    oledPcb.castShadow = true;
    oledGroup.add(oledPcb);

    const oledCanvas = document.createElement('canvas');
    oledCanvas.width = 256;
    oledCanvas.height = 128;
    const oledCtx = oledCanvas.getContext('2d')!;
    drawOledCanvas(oledCtx, 90, 42.5, true);
    const oledTex = new THREE.CanvasTexture(oledCanvas);
    oledTex.colorSpace = THREE.SRGBColorSpace;
    const oledScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.38, 0.72),
      new THREE.MeshBasicMaterial({ map: oledTex }),
    );
    oledScreen.position.set(0, 0.62, 0.055);
    oledScreen.rotation.x = -0.22;
    oledGroup.add(oledScreen);
    tagPart(oledGroup, 'oled');
    scene.add(oledGroup);

    // Jumper wires connecting MCU -> Breadboard / Sensors / OLED
    scene.add(
      createCurvedWire(
        new THREE.Vector3(-0.7, 0.34, 1.65),
        new THREE.Vector3(0.05, 0.82, 1.55),
        new THREE.Vector3(0.85, 0.28, 1.25),
        0xdc2626,
      ),
    );
    scene.add(
      createCurvedWire(
        new THREE.Vector3(-0.92, 0.34, 1.65),
        new THREE.Vector3(0.05, 0.96, 1.8),
        new THREE.Vector3(1.05, 0.28, 1.5),
        0x111827,
      ),
    );
    scene.add(
      createCurvedWire(
        new THREE.Vector3(-1.3, 0.34, 0.03),
        new THREE.Vector3(-1.75, 0.88, -0.55),
        new THREE.Vector3(-2.25, 0.22, -1.05),
        0x2563eb,
      ),
    );
    scene.add(
      createCurvedWire(
        new THREE.Vector3(-1.08, 0.34, 0.03),
        new THREE.Vector3(-0.62, 0.9, -0.58),
        new THREE.Vector3(-0.2, 0.28, -1.0),
        0xf59e0b,
      ),
    );
    scene.add(
      createCurvedWire(
        new THREE.Vector3(-0.85, 0.34, 0.03),
        new THREE.Vector3(0.42, 1.0, -0.4),
        new THREE.Vector3(1.45, 0.22, -1.05),
        0x16a34a,
      ),
    );

    // Raycast selection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const handlePointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(selectableMeshes, false);
      if (hits.length > 0) {
        const key = hits[0].object.userData.partKey as string | undefined;
        if (key && LAB_PARTS[key]) {
          setSelectedKey(key);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    // Resize observer
    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    // Animation loop
    let rafId = 0;
    let simTime = 0;
    let lastTimestamp = performance.now();
    let lastOledRefresh = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
      lastTimestamp = now;

      controls.autoRotate = autoRotateRef.current;
      controls.autoRotateSpeed = 1.2;
      controls.update();

      if (sweepRef.current) {
        simTime += dt;
      }

      const angleRad = Math.sin(simTime * 1.1) * 0.9;
      servoHornPivot.rotation.y = angleRad;
      const angleDeg = 90 + (angleRad * 180) / Math.PI;
      const distanceCm = 28 + Math.sin(simTime * 1.7 + 0.5) * 14.5;

      // Cycle indicator LEDs softly
      ledMeshes.forEach((mat, i) => {
        mat.emissiveIntensity = sweepRef.current
          ? 0.25 + 0.85 * Math.max(0, Math.sin(simTime * 3.0 - i * 1.2))
          : 0.25;
      });

      // Throttle OLED texture repaint (~8 fps)
      if (now - lastOledRefresh > 120) {
        drawOledCanvas(oledCtx, angleDeg, distanceCm, sweepRef.current);
        oledTex.needsUpdate = true;
        lastOledRefresh = now;
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      envTarget.dispose();
      matTexture.dispose();
      pcbTex.dispose();
      bbTex.dispose();
      oledTex.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, []);

  const selected = LAB_PARTS[selectedKey] || LAB_PARTS.mcu;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* 3D Viewport */}
        <div className="lg:col-span-8 relative bg-[#e2e8f0]">
          {webglError ? (
            <div className="h-[460px] flex items-center justify-center p-8 text-center text-sm text-slate-700">
              {webglError}
            </div>
          ) : (
            <div
              ref={mountRef}
              className={`w-full ${compact ? 'h-[440px]' : 'h-[540px]'} cursor-grab active:cursor-grabbing`}
            />
          )}

          {/* Collapsible solid bottom dock (no backdrop-filter over WebGL) */}
          <div className="absolute bottom-3 left-3 right-3 flex flex-col items-start gap-2 pointer-events-none">
            <div className="pointer-events-auto bg-[#0B1528] text-slate-100 rounded-xl border border-slate-700 shadow-lg overflow-hidden max-w-full">
              <div className="flex items-center justify-between gap-4 px-3.5 py-2">
                <span className="text-xs font-semibold text-slate-200 whitespace-nowrap">
                  Click any module to inspect · Drag to orbit
                </span>
                <button
                  type="button"
                  onClick={() => setDockOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-300 hover:text-white cursor-pointer"
                >
                  {dockOpen ? 'Hide' : 'Controls'}
                  {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
                </button>
              </div>
              {dockOpen && (
                <div className="px-3.5 pb-3 pt-1 border-t border-slate-700 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSweepActive((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold cursor-pointer"
                  >
                    {sweepActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {sweepActive ? 'Pause Servo' : 'Run Servo'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAutoRotate((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      autoRotate
                        ? 'bg-slate-700 border-blue-400 text-white'
                        : 'bg-slate-800 border-slate-600 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Orbit
                  </button>
                  <button
                    type="button"
                    onClick={() => resetViewRef.current?.()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-600 text-slate-200 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset View
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Component Inspector Sidebar */}
        <div className="lg:col-span-4 p-6 border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col justify-between bg-white">
          <div>
            <p className="text-xs font-semibold text-[#1D4ED8] mb-1">
              Interactive 3D Workbench · {selected.category}
            </p>
            <h3 className="text-xl font-bold text-[#0B1528] mb-2">{selected.name}</h3>
            <p className="text-sm text-slate-600 leading-relaxed mb-5">{selected.summary}</p>

            <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 mb-5">
              {selected.specs.map((spec) => (
                <div key={spec} className="px-3.5 py-2.5 text-xs font-medium text-slate-700">
                  {spec}
                </div>
              ))}
            </div>

            <div className="space-y-1.5 mb-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Bench Modules
              </p>
              <div className="flex flex-wrap gap-1.5">
                {Object.values(LAB_PARTS).map((part) => (
                  <button
                    key={part.key}
                    type="button"
                    onClick={() => setSelectedKey(part.key)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      selectedKey === part.key
                        ? 'bg-[#0B1528] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {part.name.split(' (')[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() =>
                openTutor({
                  context: `3D Hardware Lab: ${selected.name}`,
                  prompt: `Explain how the ${selected.name} works with a microcontroller and give me a beginner lab idea.`,
                })
              }
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-semibold cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Ask AI Tutor About This Module
            </button>
            {selected.hardwareId && (
              <button
                type="button"
                onClick={() => {
                  navigate('hardware', { hardwareId: selected.hardwareId });
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 text-[#0B1528] hover:bg-slate-50 text-xs font-semibold cursor-pointer"
              >
                Open Full Guide <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
