
import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";

function ReactorCore() {
  const reactor = useRef();
  const cyanOrbit = useRef();
  const goldOrbit = useRef();
  const innerCore = useRef();

  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime();

    if (reactor.current) {
      reactor.current.rotation.y = t * 0.12 + pointer.x * 0.22;
      reactor.current.rotation.x = pointer.y * 0.18;
    }

    if (cyanOrbit.current) {
      cyanOrbit.current.rotation.y = t * 0.35;
      cyanOrbit.current.rotation.x = 0.6;
    }

    if (goldOrbit.current) {
      goldOrbit.current.rotation.x = t * 0.25;
      goldOrbit.current.rotation.y = 1.1;
    }

    if (innerCore.current) {
      innerCore.current.scale.setScalar(
        1 + Math.sin(t * 2) * 0.035
      );
    }
  });

  return (
    <group>

      {/* Main metallic structure */}

      <group ref={reactor}>

        <mesh>
          <icosahedronGeometry args={[0.95, 1]} />
          <meshStandardMaterial
            color="#173d52"
            metalness={1}
            roughness={0.24}
            flatShading
          />
        </mesh>

        {/* Metallic edge network */}

        <mesh scale={1.012}>
          <icosahedronGeometry args={[0.95, 1]} />
          <meshBasicMaterial
            color="#00cfff"
            wireframe
            transparent
            opacity={0.75}
          />
        </mesh>

        {/* Gold inner geometry */}

        <mesh rotation={[0.4, 0.3, 0]}>
          <octahedronGeometry args={[0.53, 0]} />
          <meshStandardMaterial
            color="#d9a52e"
            metalness={1}
            roughness={0.18}
          />
        </mesh>

        {/* Energy core */}

        <mesh ref={innerCore}>
          <sphereGeometry args={[0.27, 32, 32]} />
          <meshBasicMaterial color="#00d9ff" />
        </mesh>

        {/* Energy core glow shell */}

        <mesh>
          <sphereGeometry args={[0.36, 32, 32]} />
          <meshBasicMaterial
            color="#00bfff"
            transparent
            opacity={0.12}
          />
        </mesh>

        {/* Technical satellites */}

        {[
          [-1.15, 0.4, 0.1],
          [1.15, -0.4, 0.1],
          [0.4, 1.05, 0],
          [-0.4, -1.05, 0]
        ].map((pos, i) => (
          <mesh key={i} position={pos}>
            <octahedronGeometry args={[0.09, 0]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? "#00d9ff" : "#e9ad24"}
              metalness={1}
              roughness={0.2}
              emissive={i % 2 === 0 ? "#0088aa" : "#775000"}
              emissiveIntensity={1.2}
            />
          </mesh>
        ))}

      </group>

      {/* Cyan orbital ring */}

      <mesh ref={cyanOrbit}>
        <torusGeometry args={[1.48, 0.018, 16, 128]} />
        <meshBasicMaterial color="#00d9ff" />
      </mesh>

      {/* Gold orbital ring */}

      <mesh ref={goldOrbit}>
        <torusGeometry args={[1.75, 0.015, 16, 128]} />
        <meshBasicMaterial color="#e9ad24" />
      </mesh>

      {/* Small orbiting satellite */}

      <Float speed={2} floatIntensity={0.7}>
        <mesh position={[1.9, 0.7, 0]}>
          <octahedronGeometry args={[0.13]} />
          <meshStandardMaterial
            color="#00d9ff"
            metalness={1}
            emissive="#007b99"
            emissiveIntensity={1.5}
          />
        </mesh>
      </Float>

    </group>
  );
}

export default function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5.5], fov: 45 }}
      dpr={[1, 1.5]}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: "high-performance"
      }}
    >
      <ambientLight intensity={1.5} />

      <directionalLight
        position={[3, 4, 5]}
        intensity={3}
      />

      <pointLight
        position={[-3, 2, 3]}
        color="#00d9ff"
        intensity={35}
      />

      <pointLight
        position={[3, -2, 2]}
        color="#e9ad24"
        intensity={25}
      />

      <ReactorCore />
    </Canvas>
  );
}
