/* ---------- Einstellungen ---------- */
let opt={fm:'arcade',shk:20,ckl:70,assist:true,inv:false,snd:true,hq:true,mus:true,radio:true,mstyle:'track',done:{}};
try{opt={...opt,...JSON.parse(localStorage.getItem('nordwacht1')||'{}')}}catch(e){}
const LG2=k=>{opt.log=opt.log||{};opt.log[k]=(opt.log[k]||0)+1};
if(!opt.v2){opt.mstyle='track';opt.v2=1}if(!opt.v3){opt.v3=1;if(matchMedia('(pointer:coarse)').matches){opt.fm='easy';opt.assist=true}}
const save=()=>{try{localStorage.setItem('nordwacht1',JSON.stringify(opt))}catch(e){}};


