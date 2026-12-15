import { useEffect, useRef, useState } from "react";
import "./LoadingScreen.css";

interface LoadingScreenProps { onReveal: () => void; onComplete: () => void }
const DURATION = 4100;
const REVEAL = 650;
const STAGES = ["Blockout", "Layout", "Gameplay", "Polish"];
const platforms = [
  {x:55,y:224,w:150,build:0.04,polish:0.76},
  {x:250,y:198,w:126,build:0.13,polish:0.81},
  {x:428,y:166,w:126,build:0.25,polish:0.86},
  {x:612,y:136,w:152,build:0.39,polish:0.91}
];
const clamp = (n:number) => Math.max(0, Math.min(1,n));
const mix = (a:number,b:number,t:number) => a+(b-a)*t;
const smooth = (t:number) => t*t*(3-2*t);
const route = [
  {a:0,b:.19,x1:80,x2:180,y1:224,y2:224,jump:0},
  {a:.19,b:.33,x1:180,x2:273,y1:224,y2:198,jump:48},
  {a:.33,b:.47,x1:273,x2:352,y1:198,y2:198,jump:0},
  {a:.47,b:.61,x1:352,x2:454,y1:198,y2:166,jump:53},
  {a:.61,b:.73,x1:454,x2:530,y1:166,y2:166,jump:0},
  {a:.73,b:.88,x1:530,x2:638,y1:166,y2:136,jump:56},
  {a:.88,b:1,x1:638,x2:730,y1:136,y2:136,jump:0}
];
function pose(p:number) {
  const s = route.find(r=>p<=r.b) || route[route.length-1];
  const t=clamp((p-s.a)/(s.b-s.a));
  const moving=p<1;
  const x=mix(s.x1,s.x2,t);
  const y=mix(s.y1,s.y2,t)-s.jump*4*t*(1-t);
  const stride=Math.sin(p* Math.PI* 34);
  const land=s.jump===0 && s.a>0 ? Math.max(0,1-t*9):0;
  const swing=moving?(s.jump ? 0.65 : stride):0;
  return {x,y,air:!!s.jump, swing, land, bob:moving&&!s.jump?Math.abs(stride)*2:0, lean:moving?12:0};
}
function Mannequin({p}:{p:number}) {
  const q=pose(p);
  const knee=(v:number)=>q.air? -12: 12*v;
  return <g transform={`translate(${q.x} ${q.y})`} opacity={clamp((p-.045)*18)}>
    <ellipse cx="0" cy={q.air? 5:1} rx={q.air? 9:12} ry="2.5" fill="#0a0710" opacity=".6" />
    <g transform={`translate(0 ${-q.bob+q.land*3}) rotate(${q.lean} 0 -22)`}>
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        <g stroke="#aaa6c2" strokeWidth="5.5" transform={`rotate(${-q.swing*38} 0 -23)`}>
          <path d="M0 -23 L-1 -12" /><path d="M-1 -12 L-5 -2" transform={`rotate(${knee(-q.swing)} -1 -12)`}/>
        </g>
        <path d="M0 -40 L-8 -30 L-4 -23" stroke="#aaa6c2" strokeWidth="4.5" transform={`rotate(${q.swing*42} 0 -40)`}/>
        <g stroke="#f0ecff" strokeWidth="6" transform={`rotate(${q.swing*38} 0 -23)`}>
          <path d="M0 -23 L2 -12"/><path d="M2 -12 L7 -2" transform={`rotate(${knee(q.swing)} 2 -12)`}/>
        </g>
        <path d="M0 -40 L8 -31 L13 -36" stroke="#f5f2ff" strokeWidth="4.5" transform={`rotate(${-q.swing*42} 0 -40)`}/>
      </g>
      <path d="M-5 -42 Q0 -45 6 -41 L5 -28 L-4 -25Z" fill="#eeebf8" stroke="#c2bad8" strokeWidth="1"/>
      <ellipse cx="1" cy="-49" rx="6.2" ry="7.5" fill="#faf8ff"/>
      <path d="M-3 -23 L5 -23" stroke="#d6d0e8" strokeWidth="6" strokeLinecap="round"/>
    </g>
    {q.air && <g stroke="#b28aff" strokeWidth="1.4" opacity=".55"><path d="M-24 -29h-20"/><path d="M-19 -22h-11"/></g>}
  </g>;
}
const events = [
  {p:.05,f:170,d:.09},{p:.14,f:205,d:.08},{p:.26,f:240,d:.09},{p:.39,f:270,d:.09},
  ...[.10,.16,.36,.43,.65,.70,.93,.97].map(p=>({p,f:90,d:.035})),
  ...[.19,.47,.73].map(p=>({p,f:310,d:.13})),
  ...[.33,.61,.88].map(p=>({p,f:65,d:.12})),
  {p:.80,f:420,d:.15},{p:.91,f:480,d:.15},{p:1,f:220,d:.38}
].sort((a,b)=>a.p-b.p);

export default function LoadingScreen({onReveal,onComplete}:LoadingScreenProps) {
  const [progress,setProgress]=useState(0);
  const [revealing,setRevealing]=useState(false);
  const [sound,setSound]=useState(false);
  const audio=useRef<AudioContext|null>(null);
  const soundOn=useRef(false);
  const callbacks=useRef({onReveal,onComplete});
  callbacks.current={onReveal,onComplete};
  const toggleSound=async()=>{
    if(soundOn.current){soundOn.current=false;setSound(false);void audio.current?.suspend().catch(()=>{});return;}
    try {
      const C=window.AudioContext;
      if(!C)return;
      const ctx=audio.current || new C();audio.current=ctx;
      await ctx.resume();
      if(audio.current!==ctx || ctx.state!=="running")return;
      soundOn.current=true;setSound(true);
    }catch{/* Browser permission failure: remain silent. */}
  };
  useEffect(()=>{
    let stopped=false,started=false,ready=false,frame=0,timeout=0,finish=0,eventIndex=0;
    const media=document.querySelector<HTMLVideoElement>("#home video");
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    const start=performance.now();
    const play=(f:number,d:number)=>{
      const ctx=audio.current;
      if(!soundOn.current||!ctx||ctx.state!=="running"||document.hidden)return;
      const now=ctx.currentTime;
      const osc=ctx.createOscillator(), gain=ctx.createGain();
      osc.type=f<120?"triangle":"sine";
      osc.frequency.setValueAtTime(f,now);osc.frequency.exponentialRampToValueAtTime(Math.max(35,f*.55),now+d);
      gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.035,now+.008);gain.gain.exponentialRampToValueAtTime(.0001,now+d);
      osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now+d+.01);osc.onended=()=>{osc.disconnect();gain.disconnect();};
    };
    const complete=()=>{if(stopped)return;callbacks.current.onReveal();callbacks.current.onComplete();};
    const launch=()=>{
      if(started||stopped)return;started=true;setProgress(1);play(220,.38);
      callbacks.current.onReveal();setRevealing(true);finish=window.setTimeout(complete,REVEAL);
    };
    const loaded=()=>{ready=true;window.clearTimeout(timeout);};
    const tick=(now:number)=>{
      if(stopped||started)return;
      const p=Math.min(ready?1:.985,(now-start)/DURATION);
      setProgress(p);
      while(eventIndex<events.length&&events[eventIndex].p<=p){const e=events[eventIndex++];if(e.p<1 && p-e.p<.07)play(e.f,e.d);}
      if(p>=1){launch();return;}frame=requestAnimationFrame(tick);
    };
    const skip=()=>{if(reduced.matches&&!stopped){started=true;complete();}};
    const silence=()=>{if(document.hidden){soundOn.current=false;setSound(false);void audio.current?.suspend().catch(()=>{});}};
    if(reduced.matches){complete();return;}
    reduced.addEventListener("change",skip);
    document.addEventListener("visibilitychange",silence);
    if(!media||media.readyState>=2||media.error)loaded();
    else {media.addEventListener("loadeddata",loaded);media.addEventListener("canplay",loaded);media.addEventListener("error",loaded);timeout=window.setTimeout(loaded,7000);}
    frame=requestAnimationFrame(tick);
    return()=>{stopped=true;cancelAnimationFrame(frame);window.clearTimeout(timeout);window.clearTimeout(finish);reduced.removeEventListener("change",skip);document.removeEventListener("visibilitychange",silence);media?.removeEventListener("loadeddata",loaded);media?.removeEventListener("canplay",loaded);media?.removeEventListener("error",loaded);soundOn.current=false;const ctx=audio.current;audio.current=null;if(ctx&&ctx.state!=="closed")void ctx.close().catch(()=>{});};
  },[]);
  const stage=Math.min(3,Math.floor(progress*4));
  return <div className="reconstruction-screen parkour-intro" data-revealing={revealing}>
    <div className="parkour-backdrop" aria-hidden="true"/>
    <div className="parkour-content">
      <div className="parkour-kicker"><span>LEVEL DESIGN</span><span>TRAVERSAL STUDY / 01</span></div>
      <svg className="parkour-scene" viewBox="0 0 820 300" aria-hidden="true">
        <defs>
          <pattern id="pk-grid" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0V26" fill="none" stroke="#aa8cdd" strokeWidth=".6" opacity=".17"/></pattern>
          <linearGradient id="pk-top" x2="0" y2="1"><stop stopColor="#6e638d"/><stop offset="1" stopColor="#353044"/></linearGradient>
          <linearGradient id="pk-front" x2="0" y2="1"><stop stopColor="#30283e"/><stop offset="1" stopColor="#171321"/></linearGradient>
        </defs>
        <rect width="820" height="300" fill="url(#pk-grid)"/>
        <path d="M20 260H800 M20 30V260" stroke="#a591ca" opacity=".25" strokeDasharray="3 6" fill="none"/>
        {platforms.map((s,i)=>{
          const build=smooth(clamp((progress-s.build)/.12));
          const polish=smooth(clamp((progress-s.polish)/.09));
          const {x,y,w}=s;
          return <g key={i} opacity={build} transform={`translate(0 ${(1-build)*12})`}>
            <path d={`M${x} ${y}h${w}l20 -12h-${w}Z`} fill="#1e182b" stroke="#9f83e1" strokeWidth="1"/>
            <path d={`M${x} ${y}v24h${w}v-24 M${x+w} ${y+24}l20 -12v-24`} fill="#15111e" stroke="#8e73c6" strokeWidth="1"/>
            {Array.from({length:5},(_,j)=><path key={j} d={`M${x+j*w/5} ${y}l20 -12 M${x+j*w/5} ${y}v24`} stroke="#b298ed" strokeWidth=".65" opacity=".32"/>)}
            <g opacity={polish}>
              <path d={`M${x} ${y}h${w}l20 -12h-${w}Z`} fill="url(#pk-top)" stroke="#aea0ca" strokeWidth="1"/>
              <path d={`M${x} ${y}v24h${w}v-24Z`} fill="url(#pk-front)" stroke="#665779"/>
              <path d={`M${x+w} ${y}l20 -12v24l-20 12Z`} fill="#4b415e"/>
              <path d={`M${x+5} ${y+5}h${w-10}`} stroke="#b894fa" strokeWidth="2"/>
              {Array.from({length:4},(_,j)=><path key={j} d={`M${x+12+j*(w-22)/4} ${y+10}v10`} stroke="#8b789e" opacity=".55"/>)}
              <path d={`M${x+18} ${y+24}v${260-y-24} M${x+w-15} ${y+24}v${260-y-24}`} stroke="#4c425b" strokeWidth="5"/>
            </g>
            <path d={`M${x} ${y+37}h${w} m-${w} -4v8 m${w} -8v8`} stroke="#8d78b4" strokeWidth=".7" fill="none" opacity=".55"/>
            <text x={x+w/2} y={y+49} textAnchor="middle" fill="#a493bf" fontSize="8" letterSpacing="1.1">P0{i+1}</text>
          </g>;
        })}
        {route.filter(r=>r.jump).map((r,i)=><path key={i} d={`M${r.x1} ${r.y1-6} Q${(r.x1+r.x2)/2} ${(r.y1+r.y2)/2-r.jump*2-6} ${r.x2} ${r.y2-6}`} stroke="#bba1f1" strokeWidth="1.1" strokeDasharray="3 5" fill="none" opacity={clamp((progress-.18-i*.12)*6)*.62}/>)}
        <Mannequin p={progress}/>
        <g opacity={clamp((progress-.85)*8)}><path d="M730 126V94h25l-7 8 7 8h-25" fill="#a783f5" stroke="#c7b1ef" strokeWidth=".8"/><circle cx="730" cy="136" r="6" fill="none" stroke="#d3bafa"/></g>
      </svg>
      <div className="parkour-stages">{STAGES.map((name,i)=><span key={name} data-state={i===stage?"active":i<stage?"done":"pending"}><b>0{i+1}</b> {name}</span>)}</div>
      <div className="parkour-status"><div className="parkour-track" role="progressbar" aria-label="Loading portfolio" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(progress*100)}><i style={{transform:`scaleX(${progress})`}}/></div><span>{Math.floor(progress*100)}%</span></div>
    </div>
    <button className="parkour-sound" onClick={toggleSound} aria-pressed={sound} aria-label={sound?"Mute intro sounds":"Enable intro sounds"}>{sound?"Sound on":"Sound off"}</button>
  </div>;
}
