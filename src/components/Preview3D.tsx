import {useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import type {Configuration,ProductDef} from '../types';
import {drawSection} from '../render/panel';
/** Lets non-React code (PDF export) grab a screenshot. */
export const previewBridge={capture:():string=>''};
const H=2.4,A=1.52,TOP=3.3;
export function Preview3D({product,config}:{product:ProductDef;config:Configuration}){
 const mount=useRef<HTMLDivElement>(null);const [tick,setTick]=useState(0);
 const three=useRef<{tex:Record<string,THREE.CanvasTexture>;cv:Record<string,HTMLCanvasElement>;legs:THREE.MeshStandardMaterial;render:()=>void}>();
 useEffect(()=>{
  const el=mount.current!;const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  el.appendChild(renderer.domElement);const scene=new THREE.Scene();scene.background=new THREE.Color('#e9edf2');
  const cam=new THREE.PerspectiveCamera(40,1,0.1,100);cam.position.set(6,3.5,6);
  const ctl=new OrbitControls(cam,renderer.domElement);ctl.target.set(0,1.6,0);ctl.maxPolarAngle=Math.PI/2.05;
  scene.add(new THREE.HemisphereLight('#ffffff','#9999aa',1.1));const sun=new THREE.DirectionalLight('#ffffff',1.2);sun.position.set(5,8,4);scene.add(sun);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(12,48),new THREE.MeshStandardMaterial({color:'#cfd5dc'}));floor.rotation.x=-Math.PI/2;scene.add(floor);
  const tex:Record<string,THREE.CanvasTexture>={},cv:Record<string,HTMLCanvasElement>={};
  for(const s of product.sections){const c=document.createElement('canvas');c.width=s.width;c.height=s.height;cv[s.id]=c;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;tex[s.id]=t;}
  // roof: 4 triangular faces, each mapped to the full roof texture
  const corners=[[-A,A],[A,A],[A,-A],[-A,-A]],pos:number[]=[],uv:number[]=[];
  for(let i=0;i<4;i++){const a=corners[i],b=corners[(i+1)%4];pos.push(a[0],H,a[1],b[0],H,b[1],0,TOP,0);uv.push(0,0,1,0,.5,1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  scene.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tex.roof,side:THREE.DoubleSide})));
  const vm=new THREE.MeshStandardMaterial({map:tex.valance,side:THREE.DoubleSide});
  const sides:[number,number,number,number][]=[[0,0,A,0],[Math.PI,0,-A,0],[Math.PI/2,0,0,A],[-Math.PI/2,0,0,-A]];
  sides.forEach(([r,,z,x])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(2*A,.38),vm);m.rotation.y=r;m.position.set(x,H-.19,z);scene.add(m);});
  const legs=new THREE.MeshStandardMaterial({color:'#9aa0a6',metalness:.6,roughness:.4});
  corners.forEach(([x,z])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.07,H,.07),legs);m.position.set(x,H/2,z);scene.add(m);});
  const render=()=>renderer.render(scene,cam);
  const resize=()=>{const w=el.clientWidth,h=el.clientHeight;renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();render();};
  const ro=new ResizeObserver(resize);ro.observe(el);resize();
  ctl.addEventListener('change',render);ctl.enableDamping=false; // render on demand, no idle loop
  previewBridge.capture=()=>{render();return renderer.domElement.toDataURL('image/png');};
  three.current={tex,cv,legs,render};setTick(n=>n+1);
  return()=>{ro.disconnect();ctl.dispose();renderer.dispose();el.removeChild(renderer.domElement);};},[product]);
 useEffect(()=>{const t=three.current;if(!t)return;
  for(const s of product.sections){drawSection(t.cv[s.id],config.sections[s.id],()=>setTick(n=>n+1));t.tex[s.id].needsUpdate=true;}
  const hex=product.options.find(o=>o.id==='frame')?.choices.find(c=>c.id===config.options.frame)?.hex;if(hex)t.legs.color.set(hex);
  t.render();},[config,product,tick]);
 return <div ref={mount} style={{position:'absolute',inset:0}}/>;}
