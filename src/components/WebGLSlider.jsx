"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const slideData = [
  { title: "Mount Fuji", src: "https://images.pexels.com/photos/36697124/pexels-photo-36697124.jpeg" },
  { title: "Lakha", src: "https://images.pexels.com/photos/30153989/pexels-photo-30153989.jpeg" },
  { title: "Kumari", src: "https://images.unsplash.com/photo-1720867543317-4cb7a30e6b99?q=80&w=1169&auto=format&fit=crop" },
  { title: "Nara", src: "https://images.unsplash.com/photo-1764769759517-84efd7a6410d?q=80&w=687&auto=format&fit=crop" },
  { title: "Mahakali Dance", src: "https://images.unsplash.com/photo-1622598661631-3a46559a4817?q=80&w=687&auto=format&fit=crop" },
  { title: "Shirakawa", src: "https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?q=80&w=536&auto=format" },
  { title: "Itsukushima", src: "https://plus.unsplash.com/premium_photo-1666700698920-d2d2bba589f8?q=80&w=1032&auto=format" },
  { title: "Kamakura", src: "https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?q=80&w=870&auto=format" },
];

export default function WebGLSlider() {
  const canvasRef = useRef(null);
  const sliderRef = useRef(null);
  const titlesListRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || !sliderRef.current) return;

    let isMounted = true;
    let gui = null;
    let animationFrameId = null;
    let triggerInstance = null;
    let onMouseMove = null;
    let handleResize = null;

    const init = async () => {
      if (typeof window === "undefined" || typeof document === "undefined") return;

      const { default: dat } = await import("dat.gui");
      if (!isMounted) return;

      const canvas = canvasRef.current;
      const scene = new THREE.Scene();
      const fov = 75;

    const getCameraDistance = () =>
      window.innerHeight / (2 * Math.tan((fov * Math.PI) / 360));

    const camera = new THREE.PerspectiveCamera(
      fov,
      window.innerWidth / window.innerHeight,
      0.1,
      5000
    );
    camera.position.z = getCameraDistance();

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const settings = {
      bendFactor: 0.0004,
      hoverSpeed: 3.0,
      hoverFrequency: 10.0,
      hoverStrength: 25.0,
    };

      gui = new dat.GUI({ autoPlace: false });
      gui.domElement.style.position = "fixed";
      gui.domElement.style.top = "10px";
      gui.domElement.style.right = "10px";
      gui.domElement.style.zIndex = "2000";
      document.body.appendChild(gui.domElement);

      gui.add(settings, "bendFactor", 0, 0.002);
      gui.add(settings, "hoverSpeed", 0, 10);
      gui.add(settings, "hoverFrequency", 0, 30);
      gui.add(settings, "hoverStrength", 0, 100);

    const raycaster = new THREE.Raycaster();
    const targetMouse = new THREE.Vector2(-1, -1);
    const smoothMouse = new THREE.Vector2(-1, -1);
    let hoveredPlane = null;

    onMouseMove = (e) => {
      targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", onMouseMove);

    const vertexShader = `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uBend;
      uniform float uHover;
      uniform vec2 uHoverPoint;
      #define PI 3.14159265359

      void main() {
        vUv = uv;
        vec3 pos = position;
        pos.x += sin(uv.y * PI) * uBend * 40.0;
        if (uHover > 0.0) {
          float d = distance(uv, uHoverPoint);
          pos.z += sin(d * 10.0 - uTime * 3.0) * exp(-d * 3.0) * uHover * 25.0;
        }
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `;

    const fragmentShader = `
      uniform sampler2D uTexture;
      uniform float uHover;
      uniform vec2 uHoverPoint;
      uniform vec2 uMeshSize;      
      uniform vec2 uTextureSize;   
      varying vec2 vUv;

      vec2 cover(vec2 uv, vec2 containerSize, vec2 imageSize) {
        float containerRatio = containerSize.x / containerSize.y;
        float imageRatio = imageSize.x / imageSize.y;
        vec2 scale;
        vec2 offset;
        
        if(imageRatio > containerRatio) {
          scale = vec2(containerSize.y / imageSize.y);
          offset = vec2((containerSize.x - imageSize.x * scale.x) * 0.5, 0.0);
        } else {
          scale = vec2(containerSize.x / imageSize.x);
          offset = vec2(0.0, (containerSize.y - imageSize.y * scale.y) * 0.5);
        }
        
        return (uv * containerSize - offset) / (imageSize * scale);
      }

      void main() {
        // 1. Calculate and clamp the base object-fit UVs
        vec2 coverUV = clamp(cover(vUv, uMeshSize, uTextureSize), vec2(0.001), vec2(0.999));

        // 2. Compute chromatic aberration displacement direction
        vec2 dir = normalize(vUv - uHoverPoint);
        float shift = uHover * 0.01;

        // 3. Sample texture channels using clean offset coverUVs
        vec4 color;
        color.r = texture2D(uTexture, coverUV + dir * shift).r;
        color.g = texture2D(uTexture, coverUV).g;
        color.b = texture2D(uTexture, coverUV - dir * shift).b;
        color.a = 1.0;
        
        gl_FragColor = color;
      }
    `;

    const planes = [];
    const textureLoader = new THREE.TextureLoader();

    const viewWidth = window.innerWidth;
    const viewHeight = window.innerHeight;
    const itemWidth = viewWidth * 0.55;
    const itemHeight = itemWidth * 0.565;

    slideData.forEach((slide, index) => {
      // 1. Create the material first with fallback/empty vector sizes
      const material = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uTexture: { value: null },
          uBend: { value: 0 },
          uHover: { value: 0 },
          uHoverPoint: { value: new THREE.Vector2(0.5, 0.5) },
          uMeshSize: { value: new THREE.Vector2(itemWidth, itemHeight) },
          uTextureSize: { value: new THREE.Vector2(1, 1) }, // Fallback placeholder
        },
        vertexShader,
        fragmentShader,
      });

      // 2. Asynchronously load texture and configure image dimensions + scaling quality
      textureLoader.load(slide.src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        tex.generateMipmaps = true;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;

        material.uniforms.uTexture.value = tex;
        material.uniforms.uTextureSize.value.set(tex.image.width, tex.image.height);
      });

      const geometry = new THREE.PlaneGeometry(itemWidth, itemHeight, 32, 32);
      const plane = new THREE.Mesh(geometry, material);
      const initialLeft = (viewWidth * 0.225) + (index * itemWidth * 1.2);
      plane.position.x = initialLeft + itemWidth / 2 - viewWidth / 2;
      plane.position.y = 0; 
      plane.userData.initialX = plane.position.x;

      scene.add(plane);
      planes.push(plane);
    });

    const totalTitles = slideData.length;
    const titlesTl = gsap.timeline({ paused: true }).fromTo(
      titlesListRef.current,
      { yPercent: 0 },
      {
        yPercent: -(100 - (100 / totalTitles)),
        ease: "none",
      },
      0
    );

    const totalScrollWidth = (totalTitles - 1) * (itemWidth * 1.2);
    const startupTime = Date.now();

      triggerInstance = ScrollTrigger.create({
      trigger: containerRef.current,
      start: "top top",
      end: () => `+=${totalScrollWidth}`,
      scrub: 1,
      pin: true,
      onUpdate(self) {
        const progress = self.progress;
        let velocity = Math.abs(self.getVelocity()) < 10 ? 0 : self.getVelocity();

        if (Date.now() - startupTime < 1000) {
          velocity = 0;
        }

        titlesTl.progress(progress);

        planes.forEach((plane) => {
          plane.position.x = plane.userData.initialX - progress * totalScrollWidth;

          gsap.to(plane.material.uniforms.uBend, {
            value: velocity * settings.bendFactor,
            duration: 0.2,
            ease: "power2.out",
          });
        });
      },
    });

    function checkHover() {
      raycaster.setFromCamera(smoothMouse, camera);
      const hits = raycaster.intersectObjects(planes);

      if (hits.length) {
        const hit = hits[0].object;
        if (hoveredPlane !== hit) {
          if (hoveredPlane) {
            gsap.to(hoveredPlane.material.uniforms.uHover, { value: 0, duration: 0.3 });
          }
          hoveredPlane = hit;
          gsap.to(hit.material.uniforms.uHover, { value: 1, duration: 0.3 });
        }
        hit.material.uniforms.uHoverPoint.value.copy(hits[0].uv);
      } else if (hoveredPlane) {
        gsap.to(hoveredPlane.material.uniforms.uHover, { value: 0, duration: 0.3 });
        hoveredPlane = null;
      }
    }

      let time = 0;

      const animate = () => {
      time += 0.016;
      smoothMouse.lerp(targetMouse, 0.1);
      checkHover();

      planes.forEach((p) => (p.material.uniforms.uTime.value = time));
      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };
    animate();

    handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      camera.position.z = getCameraDistance();
      renderer.setSize(window.innerWidth, window.innerHeight);
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", handleResize);

      };
      void init();

    return () => {
      isMounted = false;
      if (typeof window !== "undefined" && onMouseMove) {
        window.removeEventListener("mousemove", onMouseMove);
      }
      if (typeof window !== "undefined" && handleResize) {
        window.removeEventListener("resize", handleResize);
      }
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }
      if (triggerInstance) {
        triggerInstance.kill();
      }
      if (gui) {
        gui.destroy();
      }
    };
  }, []);

  return (
    <div ref={containerRef} className="w-full min-h-screen overflow-hidden antialiased select-none relative z-[100] py-[120px]">
      <canvas ref={canvasRef} className="absolute inset-0 z-10 pointer-events-auto" />

      <header className="fixed top-0 left-0 w-full hidden justify-between p-[2vw_2.5vw] z-[1000]">
        <a href="https://codepen.io/ReGGae/live/povjKxV" target="_blank" rel="noopener noreferrer" className="relative text-white no-underline text-base overflow-hidden group h-6 block">
          <div className="transition-transform duration-[850ms] ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:-translate-y-full">fullscreen is best</div>
          <div className="absolute top-0 left-0 text-pink-300 transition-transform duration-[850ms] ease-[cubic-bezier(0.19,1,0.22,1)] translate-y-full group-hover:translate-y-0">fullscreen is best</div>
        </a>
        <div className="flex gap-[2vw]">
          <a href="#" className="relative text-white no-underline text-base overflow-hidden group h-6 block">
            <div className="transition-transform duration-[850ms] ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:-translate-y-full">about</div>
            <div className="absolute top-0 left-0 text-pink-300 transition-transform duration-[850ms] ease-[cubic-bezier(0.19,1,0.22,1)] translate-y-full group-hover:translate-y-0">about</div>
          </a>
          <a href="#" className="relative text-white no-underline text-base overflow-hidden group h-6 block">
            <div className="transition-transform duration-[850ms] ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:-translate-y-full">contact</div>
            <div className="absolute top-0 left-0 text-pink-300 transition-transform duration-[850ms] ease-[cubic-bezier(0.19,1,0.22,1)] translate-y-full group-hover:translate-y-0">contact</div>
          </a>
        </div>
      </header>

      <div ref={sliderRef} className="relative px-[22.5vw] flex items-center h-full z-[2]">
        <div className="flex relative w-full h-[56%]">
          {slideData.map((_, index) => (
            <div 
              key={index} 
              className={`overflow-hidden ${index === 0 ? "relative" : "absolute top-0 h-full"}`}
              style={{ 
                left: index === 0 ? "0%" : `${index * 120}%`,
                width: "55vw"
              }}
            >
              <div className="relative overflow-hidden w-full pt-[56.5%]" />
            </div>
          ))}
        </div>
      </div>

      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[6vw] w-full overflow-hidden pointer-events-none z-[1000] mix-blend-difference">
        <div ref={titlesListRef} className="relative w-full text-center">
          {slideData.map((slide, index) => (
            <div key={index} className="flex items-center justify-center text-[6vw] font-bold tracking-[-0.1vw] text-white uppercase h-[6vw] leading-none">
              {slide.title}
            </div>
          ))}
        </div>
      </div>
      <div className="w-full h-1/2 lg:h-[20vh] bg-transparent absolute bottom-0 "></div>
    </div>
  );
}