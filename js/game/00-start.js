
window.launchSkyward=function(){
const $=i=>document.getElementById(i), T=window.THREE;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), clamp=(v,a,b)=>v<a?a:v>b?b:v, rnd=(a,b)=>a+Math.random()*(b-a);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)), D=Math.PI/180;
let seed=7; const sr=()=>(seed=(seed*16807)%2147483647)/2147483647;


