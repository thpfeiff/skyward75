/* ---------- Fassaden: Normal- und Rauheitskarten aus den Fassadenbildern ---------- */
/* Fenster werden als vertiefte, glatte Glasflächen erkannt (dunkler als die Wand) und spiegeln die Umgebung;
   Wände erhalten Relief an Kanten und eine raue Oberfläche. */
function derivePBR(tex,glass){const c=tex.image,w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,L=new Float32Array(w*h);
  for(let i=0;i<w*h;i++)L[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;
  let avg=0;for(let i=0;i<w*h;i+=7)avg+=L[i];avg/=w*h/7;
  const N=document.createElement('canvas'),Rc=document.createElement('canvas');N.width=Rc.width=w;N.height=Rc.height=h;const nc=N.getContext('2d'),rc=Rc.getContext('2d'),nd=nc.createImageData(w,h),rd=rc.createImageData(w,h);
  const at=(x,y)=>L[((y+h)%h)*w+((x+w)%w)];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const gx=at(x+1,y)-at(x-1,y),gy=at(x,y+1)-at(x,y-1),s=3.2,nx=-gx*s,ny=gy*s,l=Math.hypot(nx,ny,1),o=(y*w+x)*4;
    nd.data[o]=(nx/l*.5+.5)*255;nd.data[o+1]=(ny/l*.5+.5)*255;nd.data[o+2]=(1/l*.5+.5)*255;nd.data[o+3]=255;
    const isG=L[y*w+x]<avg*.72,rv=isG?glass:.88+((x*7+y*13)%11)/110;rd.data[o]=rd.data[o+1]=rd.data[o+2]=Math.round(rv*255);rd.data[o+3]=255}
  nc.putImageData(nd,0,0);rc.putImageData(rd,0,0);const nt=new T.CanvasTexture(N),rt=new T.CanvasTexture(Rc);for(const t of[nt,rt]){t.wrapS=tex.wrapS;t.wrapT=tex.wrapT;t.repeat.copy(tex.repeat);t.anisotropy=4}return[nt,rt]}
for(const k in FAC){const m=bMats[k],[nt,rt]=derivePBR(FAC[k][0],k==='tow'?.06:.12);m.normalMap=nt;m.normalScale=new T.Vector2(.9,.9);m.roughnessMap=rt;m.roughness=1;m.metalness=k==='tow'?.25:.04;m.envMapIntensity=1.25;m.needsUpdate=true}

