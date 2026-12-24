/* 同一组内院横幅，楼层顺序从下往上。A039 两面同框；A043/A049、A050/A052/A053/A054
 * 只在能辨认相同连续句的前提下辅助辨字。全角空格为无法确认的字位，不串用其他学期。
 * 尺度由层距换算，误差约 ±1.6 m，挂点偏移约 ±2 m，非现场尺量。 */
const seniorCourtCloth=[
  {row:'前排',length:22.65,high:1.40,offset:.39,end:41,lines:[
    '晨钟暮鼓朝夕同行争分秒；夏酷冬寒师生齐力铸辉煌',
    '乘风破浪，沧海横流方显英雄本色；含英咀华，蟾宫夺桂更展学子豪情',
    '沉潜三百天，夯基固本生铁千锤钢得铸；扎实大一轮，查漏补缺真金万炼色生辉',
    '砺志十二年精研文理养浩气；创优三百天敢教日月换新天',
    '拧成一股绳；狠下一条心；拼尽一份力；共圆一个梦'
  ]},
  {row:'后排',length:24.65,high:1.45,offset:.48,end:39.5,lines:[
    '政史地纵横观今鉴古酬壮志；物化生俯仰究理探微占鳌　',
    '　　沃土育英才，誓携壮志冲云汉；岭南文脉润学子，必载荣光耀梓桑',
    '　战三百日，初心如磐登峰须有凌云志；拼搏一整年，奋楫笃行折桂终是面壁人',
    '养德如潮润物无声滋九畹；迪智以实穿石有恒越千山',
    '青春不作白头空叹蹉跎客；壮志当为金榜高题奋进人'
  ]}
];
function makeSeniorCourtCloth(group,C,level){
  const ribbons=new THREE.Group();ribbons.name='内院倒计时横幅与挂带';group.add(ribbons);
  const tape=new THREE.MeshLambertMaterial({color:0xddd3c1});
  const sx=seniorWorldPoint(1,0,0).distanceTo(seniorWorldPoint(0,0,0));
  function fabric(line,f){
    const tex=makeRecipe(3584,224,(ctx,w,h)=>{
      const cloth=ctx.createLinearGradient(0,0,0,h);
      for(const [t,c] of [[0,'#961524'],[.022,'#d72a3b'],[.15,'#d71a2d'],[.74,'#cb1428'],[.975,'#bc152b'],[1,'#8d1723']])
        cloth.addColorStop(t,c);
      ctx.fillStyle=cloth;ctx.fillRect(0,0,w,h);
      // 按字形的实际墨框对齐字高。标点自占位置并下沉，空位不挪动相邻字。
      const glyphs=Array.from(line),unit=(w*.936)/glyphs.reduce((s,ch)=>s+('；，'.includes(ch)?.71:1),0);
      ctx.font='bold 170px SimHei, "Microsoft YaHei", sans-serif';
      ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.lineJoin='round';
      const ref=ctx.measureText('高'),height=ref.actualBoundingBoxAscent+ref.actualBoundingBoxDescent||158;
      const target=h*(f===5?.675:.65);
      let pen=.032*w;
      for(const ch of glyphs){
        const small='；，'.includes(ch),advance=unit*(small?.71:1);
        if(ch!=='　'){
          const m=ctx.measureText(ch);
          const width=m.actualBoundingBoxLeft+m.actualBoundingBoxRight||151;
          const center=(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2||m.width/2;
          ctx.save();
          ctx.translate(pen+advance/2,h*.50);
          ctx.scale(small?target/height:Math.min(1.13*target/height,unit*.825/width),target/height);
          ctx.fillStyle='#ffdb50';ctx.strokeStyle='#f5c740';ctx.lineWidth=2.2;
          const base=(ref.actualBoundingBoxAscent-ref.actualBoundingBoxDescent)/2||68;
          ctx.strokeText(ch,-center,base);ctx.fillText(ch,-center,base);ctx.restore();
        }
        pen+=advance;
      }
      // 缝边和两角受力的浅褶随布面一同投影。
      for(const sign of [1,-1]){
        ctx.save();if(sign<0){ctx.translate(w,0);ctx.scale(-1,1);}
        for(let i=0;i<7;i++){
          ctx.beginPath();const t=i/6;ctx.moveTo(0,1);
          ctx.quadraticCurveTo(17+t*10,t*63,29+108*t,26+t*h*.84);
          ctx.strokeStyle=i%2?'rgba(51,4,6,.12)':'rgba(255,240,217,.18)';
          ctx.lineWidth=2+i%3;ctx.stroke();
        }
        ctx.fillStyle='rgba(255,200,181,.36)';ctx.fillRect(8,0,2,h);ctx.restore();
      }
      ctx.fillStyle='rgba(255,212,179,.35)';
      for(const t of [4,h-5])ctx.fillRect(0,t,w,1.65);
    });
    tex.name='内院五层横幅排字';return tex;
  }
  for(const [i,run] of seniorCourtCloth.entries())for(const [j,line]of run.lines.entries()){
    const {high:H,length:L,offset,end}=run,sign=i?-1:1;
    const right=Math.min(end,35.08),left=right-L/sx,mid=(left+right)/2;
    const y=level(j+1)+offset,z=i?C.z1-.205:C.z0+.205;
    const n=Math.ceil(L/4.1),geo=new THREE.PlaneGeometry(L/sx,H,n*24,9);
    const p=geo.attributes.position,uv=geo.attributes.uv;
    for(let k=0;k<p.count;k++){
      const u=uv.getX(k),v=uv.getY(k),valley=Math.sin(u*n*Math.PI)**2;
      const sag=(.017+.009*(1-v))*valley,fold=Math.sin((u*L*4.7+j)*2.3+v*.56);
      p.setXYZ(k,p.getX(k),p.getY(k)-sag,.015+(.018+.033*(1-v))*valley+.007*fold);
    }
    geo.computeVertexNormals();
    const map=fabric(line,j+1),m=new THREE.MeshLambertMaterial({color:0xfff8f5,map,emissive:0x481e1a,emissiveMap:map,emissiveIntensity:.66,side:THREE.DoubleSide});
    m.name='内院印字红幅布面';m.userData.campusSurfaceHint='fabric';
    const cloth=new THREE.Mesh(geo,m);cloth.name='内院走廊红色励志横幅';
    cloth.userData.inscription={row:run.row,level:j+2,length:L,height:H,left,right,line};
    cloth.userData.noBatch=true;cloth.userData.noCollision=true;
    cloth.position.set(mid,y,z);if(i)cloth.rotation.y=Math.PI;ribbons.add(cloth);
    for(let k=0;k<=n;k++){
      const x=left+(right-left)*k/n;
      campusBox(ribbons,'高三内院横幅系带',x,y+H*.5-.015,z-.073*sign,.036,.044,.217,tape).userData.noCollision=true;
    }
  }
  batchStaticBoxes(ribbons);
}
