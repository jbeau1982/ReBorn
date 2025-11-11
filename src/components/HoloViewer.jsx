import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function HoloViewer(){
  const mountRef = useRef(null)

  useEffect(()=>{
    const mount = mountRef.current
    const scene = new THREE.Scene()
    scene.fog = new THREE.Fog('#06070a', 8, 24)

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100)
    camera.position.set(0, 0.6, 6)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 2))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    mount.appendChild(renderer.domElement)

    const group = new THREE.Group()
    scene.add(group)

    // Base hologram geometry (knot) with neon material
    const geo = new THREE.TorusKnotGeometry(1, 0.3, 220, 48)
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#7c3aed'),
      emissive: new THREE.Color('#22d3ee'),
      emissiveIntensity: 1.2,
      metalness: 0.6,
      roughness: 0.15,
      transmission: 0.15,
      thickness: 0.6,
      clearcoat: 1,
      clearcoatRoughness: 0.15,
      iridescence: 0.5,
      reflectivity: 1,
    })
    const mesh = new THREE.Mesh(geo, mat)
    group.add(mesh)

    // Wireframe overlay
    const wire = new THREE.MeshBasicMaterial({ color: '#67e8f9', wireframe: true, transparent: true, opacity: 0.15 })
    const wireMesh = new THREE.Mesh(geo, wire)
    group.add(wireMesh)

    // Particle halo
    const pts = new THREE.BufferGeometry()
    const N = 1200
    const pos = new Float32Array(N*3)
    for (let i=0;i<N;i++){
      const r = 3.0 + Math.random()*1.6
      const a = Math.random()*Math.PI*2
      const y = (Math.random()-0.5)*1.5
      pos[i*3+0] = Math.cos(a)*r
      pos[i*3+1] = y
      pos[i*3+2] = Math.sin(a)*r
    }
    pts.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const starMat = new THREE.PointsMaterial({ size: 0.03, color: '#60a5fa', transparent: true, opacity: 0.7 })
    const stars = new THREE.Points(pts, starMat)
    scene.add(stars)

    // Lights
    const key = new THREE.PointLight('#22d3ee', 40, 30)
    key.position.set(5, 4, 6)
    scene.add(key)
    const rim = new THREE.PointLight('#a78bfa', 30, 30)
    rim.position.set(-6, -2, -4)
    scene.add(rim)
    const fill = new THREE.AmbientLight('#ffffff', 0.25)
    scene.add(fill)

    // Resize
    function onResize(){
      const w = mount.clientWidth
      const h = mount.clientHeight
      camera.aspect = w/h
      camera.updateProjectionMatrix()
      renderer.setSize(w,h)
    }
    const ro = new ResizeObserver(onResize)
    ro.observe(mount)

    let t=0, raf
    function animate(){
      t += 0.016
      const energy = 0.6 + 0.4*Math.sin(t*0.7)
      mesh.rotation.y += 0.004
      mesh.rotation.x = Math.sin(t*0.3)*0.15
      wireMesh.rotation.copy(mesh.rotation)
      mat.emissiveIntensity = 1.0 + 0.6*Math.sin(t*1.3)
      wire.opacity = 0.1 + 0.1*Math.sin(t*1.1)
      group.position.y = Math.sin(t*1.2)*0.1
      starMat.size = 0.02 + 0.02*(0.5+0.5*Math.sin(t*1.7))
      renderer.render(scene, camera)
      raf = requestAnimationFrame(animate)
    }
    animate()

    return ()=>{
      cancelAnimationFrame(raf)
      ro.disconnect()
      mount.removeChild(renderer.domElement)
      renderer.dispose()
      geo.dispose()
      pts.dispose()
    }
  }, [])

  return (
    <div ref={mountRef} style={{ width:'100%', height:'60vh', background:'transparent' }} />
  )
}
