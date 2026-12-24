/* 按模型中楼板、屋面和挑檐的实际投影，估计廊下可接收到的天空光。
 * 场景静态，首次载入时生成 4 个高度的遮蔽图，之后共用同一张线性纹理。
 * 不采集屏幕颜色，不改碰撞几何。直射光仍由原有的方向光阴影决定。
 */
function campusSkyCover(){
  const width=768,height=864,left=-240,top=-195,ppm=2;
  const heights=new Float32Array(width*height);
  const matrix=new THREE.Matrix4(),inst=new THREE.Matrix4(),p=new THREE.Vector3();
  const bounds=new THREE.Box3();
  let plates=0,triangles=0;
  const capture=(geometry,m)=>{
    if(!geometry.boundingBox)geometry.computeBoundingBox();
    bounds.copy(geometry.boundingBox).applyMatrix4(m);
    const {min,max}=bounds;
    if(max.y<4.1||max.x<left||min.x>left+width/ppm||max.z<top||min.z>top+height/ppm||
      max.x-min.x<.63||max.z-min.z<.63||(max.x-min.x)*(max.z-min.z)<2.1)return;
    const pos=geometry.attributes.position,ix=geometry.index,n=ix?ix.count:pos.count;
    if(n>18000)return;
    plates++;
    const vertex=i=>p.fromBufferAttribute(pos,ix?ix.getX(i):i).applyMatrix4(m);
    for(let k=0;k<n;k+=3){
      vertex(k);const x0=(p.x-left)*ppm-.5,z0=(p.z-top)*ppm-.5,y0=p.y;
      vertex(k+1);const x1=(p.x-left)*ppm-.5,z1=(p.z-top)*ppm-.5,y1=p.y;
      vertex(k+2);const x2=(p.x-left)*ppm-.5,z2=(p.z-top)*ppm-.5,y2=p.y;
      if(Math.min(y0,y1,y2)<3.81||Math.max(y0,y1,y2)-Math.min(y0,y1,y2)>4.0)continue;
      const ux=x1-x0,uz=z1-z0,vx=x2-x0,vz=z2-z0,det=ux*vz-uz*vx;
      if(Math.abs(det)<.02)continue;
      const a=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),b=Math.min(width-1,Math.floor(Math.max(x0,x1,x2)));
      const c=Math.max(0,Math.ceil(Math.min(z0,z1,z2))),d=Math.min(height-1,Math.floor(Math.max(z0,z1,z2)));
      triangles++;
      for(let z=c;z<=d;z++)for(let x=a;x<=b;x++){
        const dx=x-x0,dz=z-z0,u=(vz*dx-vx*dz)/det,v=(ux*dz-uz*dx)/det;
        if(u<-.000001||v<-.000001||u+v>1.000001)continue;
        const i=z*width+x;
        heights[i]=Math.max(heights[i],y0+u*(y1-y0)+v*(y2-y0));
      }
    }
  };
  scene.updateMatrixWorld(true);
  scene.traverse(o=>{
    if(!o.isMesh||!o.visible||o.userData.noCastShadow||o.userData.botanicalDetail||
      !['BoxGeometry','ExtrudeGeometry','BufferGeometry','ShapeGeometry','PlaneGeometry'].includes(o.geometry.type))return;
    if((Array.isArray(o.material)?o.material:[o.material]).every(m=>m.transparent||m.isShaderMaterial))return;
    if(o.isInstancedMesh){
      for(let i=0;i<o.count;i++){o.getMatrixAt(i,inst);capture(o.geometry,matrix.multiplyMatrices(o.matrixWorld,inst));}
    }else capture(o.geometry,o.matrixWorld);
  });
  // 两个采样半径分别给出近处遮挡和更大范围的漫射衰减。
  const pitch=width+1,integral=new Uint32Array(pitch*(height+1));
  const rgba=new Uint8Array(width*height*4);
  const sample=(x,z,r)=>{
    const a=Math.max(0,x-r),b=Math.min(width,x+r+1);
    const c=Math.max(0,z-r)*pitch,d=Math.min(height,z+r+1)*pitch;
    return (integral[d+b]-integral[d+a]-integral[c+b]+integral[c+a])/((2*r+1)**2);
  };
  const levels=[4.10,6.45,11.74,20.38];
  for(const [channel,y] of levels.entries()){
    for(let z=0;z<height;z++){
      let sum=0;
      for(let x=0;x<width;x++){
        sum+=heights[z*width+x]>=y?1:0;
        const id=(z+1)*pitch+x+1;
        integral[id]=integral[id-pitch]+sum;
      }
    }
    for(let z=0;z<height;z++)for(let x=0;x<width;x++){
      const i=z*width+x;
      const o=.32*sample(x,z,2)+.46*sample(x,z,7)+.22*sample(x,z,16);
      rgba[i*4+channel]=Math.round(255*o);
    }
  }
  const map=new THREE.DataTexture(rgba,width,height,THREE.RGBAFormat);
  map.name='架空层与檐下天空光遮蔽';map.magFilter=map.minFilter=THREE.LinearFilter;
  map.needsUpdate=true;
  return {map,transform:new THREE.Vector4(-left,-top,ppm/width,ppm/height),stats:{plates,triangles,width,height,levels}};
}
