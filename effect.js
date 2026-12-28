// Relative orientation avoids assuming the phone is lying flat.
const tilt={x:0,y:0};
let origin=null,enabled=false;
function orient(e){
  if(!enabled||pointer.down||e.beta==null||e.gamma==null)return;
  if(!origin)origin=[e.gamma,e.beta];
  const a=(screen.orientation?.angle||window.orientation||0)*Math.PI/180;
  const x=(e.gamma-origin[0])/30,y=(e.beta-origin[1])/30;
  tilt.x=clamp(x*cos(a)+y*sin(a),-1,1);
  tilt.y=clamp(y*cos(a)-x*sin(a),-1,1);
}
window.addEventListener('deviceorientation',orient);
if(window.DeviceOrientationEvent)action('Tilt',async btn=>{
  if(!enabled){
    try{
      if(DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')throw Error();
    }catch{btn.textContent='Use drag';return}
  }
  enabled=!enabled;origin=null;tilt.x=tilt.y=0;btn.setAttribute('aria-pressed',enabled);
});
function pan(event,x,y){
  if(event==='end'){origin=null;tilt.x=tilt.y=0;return}
  tilt.x=clamp((x-190)/150,-1,1);tilt.y=clamp((y-250)/180,-1,1);
}
// Draw actual variable glyphs in the DOM, above the instrument readout.
const face=new FontFace('TiltWarp','url(./TiltWarp.ttf)');
document.fonts.add(face);face.load();
const word=document.createElement('div');
word.textContent='Tilt';
Object.assign(word.style,{position:'absolute',left:'50%',top:'48%',pointerEvents:'none',
  transform:'translate(-50%,-50%)',fontFamily:'TiltWarp,system-ui',color:'#253ee4',
  letterSpacing:'-.055em',lineHeight:'1.1',userSelect:'none'});
canvas.parentElement.append(word);
new ResizeObserver(()=>{
  word.style.fontSize=min(canvas.clientWidth*.41,canvas.clientHeight*.32,254)+'px';
}).observe(canvas);
let x=0,y=0;
run(380,500,(dt)=>{
  x=mix(x,tilt.x,1-exp(-12*dt));y=mix(y,tilt.y,1-exp(-12*dt));
  word.style.fontVariationSettings='"XROT" '+round(y*45)+', "YROT" '+round(-x*45);
  word.style.textShadow=(-x*6)+'px '+(-y*6)+'px 0 #a3b5ff';
  for(let i=0;i<2;i++){
    const cx=i?275:105,v=i?x:y;
    text((i?'YROT   ':'XROT   ')+round((i?-1:1)*v*45)+'°',cx,420,13,'#434348');
    box(cx-66,446,132,3,1,'#d8d8d5');dot(cx+v*62,447,7,'#253ee4');
  }
},pan);
