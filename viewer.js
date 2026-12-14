// Orthographic software renderer. Sweep a rounded bottle or jar profile around the vertical axis.
export default function viewer(canvas,id,name){
 const ctx=canvas.getContext('2d'),jar=id%2,cap=['#85041b','#85041b','#51210c','#40104c','#073c20','#d29b56','#261621','#bf4929'][id],body=['#ffaf80','#f7b99d','#e49737','#c49edb','#9ebd5e','#ffe4bf','#ae526c','#fdb692'][id]
 canvas.width=800;canvas.height=800
 const rings=jar?[[248,200],[254,216],[336,216],[344,211],[352,220],[554,220],[574,205],[580,182]]:[[316,48],[324,170],[342,192],[370,200],[596,200],[628,185],[639,158]]
 const power=t=>Math.sign(t)*Math.abs(t)**(jar?1:.42)
 let angle=-.35,last
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,800,800)
  ctx.translate(400,400);ctx.scale(Math.min(1,h/w),Math.min(1,w/h));ctx.translate(-400,-400)
  const gradient=ctx.createRadialGradient(400,280,10,400,360,530)
  gradient.addColorStop(0,'white');gradient.addColorStop(1,body)
  ctx.fillStyle=gradient;ctx.fillRect(-900,-600,2600,2000)
  ctx.fillStyle='#54151c33';ctx.beginPath();ctx.ellipse(400,655,185,14,0,0,7);ctx.fill()
  const faces=[]
  function point(t,[y,r]){
   const x=r*power(Math.sin(t)),z=r*power(Math.cos(t))*(jar?1:.55)
   const depth=z*Math.cos(angle)-x*Math.sin(angle)
   return [400+x*Math.cos(angle)+z*Math.sin(angle),y+depth*.095,depth]
  }
  for(let j=1;j<rings.length;j++)for(let n=0;n<128;n++){
   const a=n*Math.PI/64,b=(n+1)*Math.PI/64
   const pts=[point(a,rings[j-1]),point(b,rings[j-1]),point(b,rings[j]),point(a,rings[j])]
   const dx=pts[1][0]-pts[0][0],dz=pts[1][2]-pts[0][2]
   const normal=Math.atan2(-dz,dx)
   faces.push({pts,z:pts[0][2]+pts[1][2],color:jar&&j<4?cap:body,light:.76+.22*Math.cos(normal+.6)+.09*Math.cos(n*1.7)+.5*Math.exp(-60*(normal-.7)**2)})
  }
  for(const f of faces.sort((a,b)=>a.z-b.z)){
   ctx.beginPath();for(const p of f.pts)ctx.lineTo(p[0],p[1]);ctx.closePath()
   ctx.fillStyle=ctx.strokeStyle='rgb('+[1,3,5].map(i=>Math.round(parseInt(f.color.slice(i,i+2),16)*f.light)).join(',')+')'
   ctx.fill();ctx.stroke()
  }
  function top(y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(400,y,r,r*.095,0,0,7);ctx.fill()}
  if(jar)top(248,202,cap)
  else{
   ctx.fillStyle='#bc762d';ctx.fillRect(348,270,104,56);top(324,52,'#db9846')
   const g=ctx.createRadialGradient(354,145,3,392,188,125)
   ;['white',cap,'#270010',cap].forEach((c,i)=>g.addColorStop([0,.19,.84,1][i],c))
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(400,191,111,0,7);ctx.fill()
  }
  if(Math.cos(angle)>.15){
   ctx.save();ctx.translate(400+(jar?220:110)*Math.sin(angle),446);ctx.scale(Math.cos(angle),1);ctx.textAlign='center';ctx.fillStyle='#410a12';ctx.font='36px Georgia';ctx.fillText('O R V È N E',0,0);ctx.font='17px Arial';ctx.fillText(name.toUpperCase(),0,42);ctx.restore()
  }
 }
 canvas.onpointerdown=e=>{last=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(last!==undefined){angle+=(e.clientX-last)*.018;last=e.clientX;draw()}}
 canvas.onlostpointercapture=()=>last=undefined
 canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){angle+=e.key==='ArrowLeft'?-.25:.25;draw()}}
 canvas.focus({preventScroll:true});draw();return a=>{angle=a;draw()}
}
