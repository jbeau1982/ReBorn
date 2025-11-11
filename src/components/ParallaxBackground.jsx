import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function ParallaxBackground(){
  const mountRef = useRef(null)
  useEffect(()=>{
    const mount = mountRef.current
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100)
    camera.position.z = 5
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 2))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    mount.appendChild(renderer.domElement)

    const geom = new THREE.BufferGeometry()
    const N = 2000
    const pos = new Float32Array(N*3)
    for (let i=0;i<N;i++){
      const r = 2 + Math.random()*8
      const a = Math.random()*Math.PI*2
      const h = (Math.random()-0.5)*4
      pos[i*3+0] = Math.cos(a)*r
      pos[i*3+1] = h
      pos[i*3+2] = Math.sin(a)*r
    }
    geom.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const mat = new THREE.PointsMaterial({ size: 0.02, color: '#7c3aed', transparent: true, opacity: 0.6 })
    const pts = new THREE.Points(geom, mat)
    scene.add(pts)

    const mat2 = new THREE.PointsMaterial({ size: 0.025, color: '#22d3ee', transparent: true, opacity: 0.4 })
    const pts2 = new THREE.Points(geom.clone(), mat2)
    scene.add(pts2)

    let mx=0, my=0
    function onMouse(e){
      const rect = mount.getBoundingClientRect()
      mx = (e.clientX - rect.left)/rect.width*2-1
      my = (e.clientY - rect.top)/rect.height*2-1
    }
    window.addEventListener('mousemove', onMouse)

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
      pts.rotation.y += 0.0008
      pts2.rotation.y -= 0.001
      pts.position.x += (mx*0.6 - pts.position.x)*0.02
      pts.position.y += (my*0.4 - pts.position.y)*0.02
      renderer.render(scene, camera)
      raf = requestAnimationFrame(animate)
    }
    animate()

    return ()=>{
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('mousemove', onMouse)
      mount.removeChild(renderer.domElement)
      renderer.dispose()
      geom.dispose()
    }
  }, [])

  return (
    <div ref={mountRef} style={{ position:'fixed', inset:0, zIndex:0, pointerEvents:'none' }} />
  )
}
