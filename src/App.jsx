import { useState, useEffect, useRef } from "react";

const COLORS = [
  { name:"orange", bg:"#FFF8F2", accent:"#FFB347", light:"#FFE8CC" },
  { name:"pink",   bg:"#FCE4EC", accent:"#E91E8C", light:"#F8BBD0" },
  { name:"teal",   bg:"#E0F2F1", accent:"#00897B", light:"#B2DFDB" },
  { name:"blue",   bg:"#E3F2FD", accent:"#1976D2", light:"#BBDEFB" },
  { name:"green",  bg:"#E8F5E9", accent:"#43A047", light:"#C8E6C9" },
  { name:"purple", bg:"#EDE7F6", accent:"#7B1FA2", light:"#D1C4E9" },
];

const LEVELS = ["Mini","More","Max"];
const LEVEL_SCORE = { Mini:1, More:2, Max:3 };

const levelColors = {
  Mini: { bg:"#FFF3E0", text:"#FB8C00", border:"#FFB347" },
  More: { bg:"#E8F5E9", text:"#388E3C", border:"#66BB6A" },
  Max:  { bg:"#EDE7F6", text:"#6A1B9A", border:"#AB47BC" },
};

const lvCellStyle = {
  Mini: { bg:"#FFF3E0", text:"#FB8C00" },
  More: { bg:"#E8F5E9", text:"#388E3C" },
  Max:  { bg:"#EDE7F6", text:"#6A1B9A" },
  none: { bg:"#F5F5F5", text:"#ccc" },
};

const todayStr = () => new Date().toISOString().slice(0,10);
const pad = (n) => String(n).padStart(2,"0");
const dateRange = (n) => {
  const days = [];
  for (let i=n-1;i>=0;i--) {
    const d = new Date(); d.setDate(d.getDate()-i);
    days.push(d.toISOString().slice(0,10));
  }
  return days;
};
const dayLabel = (d) => ["日","月","火","水","木","金","土"][new Date(d).getDay()];

const initHabits = [
  { id:1, name:"運動", color:COLORS[0], trigger:"起床後", days:["every"],
    levels:{ Mini:"5分ストレッチ", More:"20分ウォーキング", Max:"1時間ジム" }, checks:{} },
  { id:2, name:"読書", color:COLORS[3], trigger:"就寝前", days:["every"],
    levels:{ Mini:"10ページ", More:"30ページ", Max:"1時間読む" }, checks:{} },
  { id:3, name:"瞑想", color:COLORS[2], trigger:"", days:["every"],
    levels:{ Mini:"3分呼吸", More:"10分瞑想", Max:"20分瞑想" }, checks:{} },
];

function EditModal({ habit, onSave, onClose }) {
  const [name, setName]       = useState(habit.name);
  const [color, setColor]     = useState(habit.color);
  const [trigger, setTrigger] = useState(habit.trigger || "");
  const [days, setDays]       = useState(habit.days || ["every"]);
  const [mini, setMini]       = useState(habit.levels.Mini);
  const [more, setMore]       = useState(habit.levels.More);
  const [max, setMax]         = useState(habit.levels.Max);
  const valid = name.trim() && mini.trim() && more.trim() && max.trim();
  const handle = () => {
    if (!valid) return;
    onSave({ ...habit, name:name.trim(), color, trigger:trigger.trim(), days, levels:{ Mini:mini.trim(), More:more.trim(), Max:max.trim() } });
  };
  const base = { width:"100%", padding:"9px 12px", borderRadius:11, fontSize:13, outline:"none", boxSizing:"border-box" };
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.45)",display:"flex",alignItems:"flex-end",justifyContent:"center",zIndex:300}} onClick={onClose}>
      <div style={{background:"#fff",borderRadius:"24px 24px 0 0",padding:"24px 20px 44px",width:"100%",maxWidth:480,maxHeight:"90vh",overflowY:"auto"}} onClick={e=>e.stopPropagation()}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18}}>
          <p style={{fontWeight:700,fontSize:18,margin:0,color:"#333"}}>習慣を編集</p>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:22,color:"#bbb",cursor:"pointer",lineHeight:1}}>×</button>
        </div>
        <p style={{fontSize:12,color:"#aaa",fontWeight:600,marginBottom:6}}>習慣名</p>
        <input value={name} onChange={e=>setName(e.target.value)} style={{...base,border:"1.5px solid #FFB347",marginBottom:14,fontSize:15,fontWeight:600}}/>
        <p style={{fontSize:12,color:"#aaa",fontWeight:600,marginBottom:8}}>カラー</p>
        <div style={{display:"flex",gap:10,marginBottom:16,flexWrap:"wrap"}}>
          {COLORS.map(c=><button key={c.name} onClick={()=>setColor(c)} style={{width:30,height:30,borderRadius:"50%",background:c.accent,border:color.name===c.name?"3px solid #333":"3px solid transparent",cursor:"pointer"}}/>)}
        </div>
        <p style={{fontSize:12,color:"#aaa",fontWeight:600,marginBottom:6}}>Trigger（任意）</p>
        <input value={trigger} onChange={e=>setTrigger(e.target.value)} placeholder="例：起床後、昼食後、帰宅したら..." style={{...base,border:`1.5px solid ${color.light}`,background:color.bg,marginBottom:12}}/>

        <p style={{fontSize:12,color:"#aaa",fontWeight:600,marginBottom:8}}>繰り返す曜日</p>
        <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:16}}>
          {[["every","毎日"],["1","月"],["2","火"],["3","水"],["4","木"],["5","金"],["6","土"],["0","日"]].map(([val,label])=>{
            const sel = days.includes(val);
            const toggle = () => {
              if (val==="every") { setDays(["every"]); return; }
              setDays(prev=>{
                const without = prev.filter(d=>d!=="every");
                const next = without.includes(val) ? without.filter(d=>d!==val) : [...without,val];
                return next.length===0 ? ["every"] : next;
              });
            };
            return (
              <button key={val} onClick={toggle}
                style={{padding:"6px 12px",borderRadius:20,border:`1.5px solid ${sel?color.accent:color.light}`,background:sel?color.accent:"#fff",color:sel?"#fff":color.accent,fontWeight:sel?700:400,fontSize:13,cursor:"pointer"}}>
                {label}
              </button>
            );
          })}
        </div>
        <p style={{fontSize:12,color:"#aaa",fontWeight:600,marginBottom:10}}>レベル設定</p>
        <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:22}}>
          {[["Mini",mini,setMini,"Tiny Habit"],["More",more,setMore,"頑張ったらできること"],["Max",max,setMax,"理想的な達成"]].map(([lv,val,set,ph])=>(
            <div key={lv} style={{display:"flex",alignItems:"center",gap:8}}>
              <span style={{background:levelColors[lv].bg,color:levelColors[lv].text,border:`1.5px solid ${levelColors[lv].border}`,borderRadius:20,padding:"3px 10px",fontSize:11,fontWeight:700,whiteSpace:"nowrap",minWidth:40,textAlign:"center"}}>{lv}</span>
              <input value={val} onChange={e=>set(e.target.value)} placeholder={ph} style={{...base,border:`1.5px solid ${levelColors[lv].border}`,background:levelColors[lv].bg,flex:1}}/>
            </div>
          ))}
        </div>
        <button onClick={handle} disabled={!valid} style={{width:"100%",padding:"12px 0",borderRadius:14,background:valid?"#FFB347":"#eee",color:valid?"#fff":"#bbb",fontWeight:700,fontSize:16,border:"none",cursor:valid?"pointer":"default"}}>保存する</button>
      </div>
    </div>
  );
}

function AddModal({ onAdd, onClose }) {
  const [step, setStep]       = useState(0);
  const [color, setColor]     = useState(COLORS[0]);
  const [trigger, setTrigger] = useState("");
  const [days, setDays]       = useState(["every"]);
  const [name, setName]       = useState("");
  const [mini, setMini]       = useState("");
  const [more, setMore]       = useState("");
  const [max, setMax]         = useState("");
  const validName   = name.trim().length > 0;
  const validLevels = mini.trim() && more.trim() && max.trim();
  const handle = () => {
    if (!validLevels) return;
    onAdd({ name:name.trim(), color, trigger:trigger.trim(), days, levels:{ Mini:mini.trim(), More:more.trim(), Max:max.trim() } });
  };
  const stepLabel = ["カラー選択","習慣名","レベル設定"];
  const dotRow = (
    <div style={{display:"flex",justifyContent:"center",gap:8,marginBottom:20}}>
      {stepLabel.map((l,i)=>(
        <div key={i} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
          <div onClick={()=>i<step&&setStep(i)} style={{width:28,height:28,borderRadius:"50%",background:step===i?"#FFB347":step>i?"#FFE0B2":"#F0F0F0",border:step===i?"2px solid #FF9800":"2px solid transparent",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:step>=i?"#E65100":"#bbb",cursor:i<step?"pointer":"default"}}>{step>i?"✓":i+1}</div>
          <span style={{fontSize:9,color:step===i?"#FFB347":"#ccc",fontWeight:600}}>{l}</span>
        </div>
      ))}
    </div>
  );
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.35)",display:"flex",alignItems:"flex-end",justifyContent:"center",zIndex:200}} onClick={onClose}>
      <div style={{background:"#fff",borderRadius:"24px 24px 0 0",padding:"24px 20px 40px",width:"100%",maxWidth:480,maxHeight:"88vh",overflowY:"auto"}} onClick={e=>e.stopPropagation()}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
          <p style={{fontWeight:700,fontSize:18,margin:0,color:"#333"}}>新しい習慣</p>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:20,color:"#ccc",cursor:"pointer"}}>×</button>
        </div>
        {dotRow}
        {step===0 && (<>
          <p style={{fontSize:12,color:"#aaa",fontWeight:600,marginBottom:12}}>カラーを選ぶ</p>
          <div style={{display:"flex",gap:12,marginBottom:24,flexWrap:"wrap"}}>
            {COLORS.map(c=><button key={c.name} onClick={()=>setColor(c)} style={{width:36,height:36,borderRadius:"50%",background:c.accent,border:color.name===c.name?"3px solid #333":"3px solid transparent",cursor:"pointer"}}/>)}
          </div>
          <p style={{fontSize:12,color:"#aaa",fontWeight:600,marginBottom:8}}>Trigger（任意）</p>
          <p style={{fontSize:11,color:"#bbb",marginBottom:8}}>この習慣を行うきっかけとなる行動や時間帯</p>
          <input value={trigger} onChange={e=>setTrigger(e.target.value)} placeholder="例：起床後、昼食後、帰宅したら..." style={{width:"100%",padding:"10px 14px",borderRadius:12,border:`1.5px solid ${color.light}`,background:color.bg,fontSize:14,outline:"none",boxSizing:"border-box",marginBottom:16}}/>
          <p style={{fontSize:12,color:"#aaa",fontWeight:600,marginBottom:8}}>繰り返す曜日</p>
          <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:20}}>
            {[["every","毎日"],["1","月"],["2","火"],["3","水"],["4","木"],["5","金"],["6","土"],["0","日"]].map(([val,label])=>{
              const sel = days.includes(val);
              const isEvery = val==="every";
              const toggle = () => {
                if (isEvery) { setDays(["every"]); return; }
                setDays(prev=>{
                  const without = prev.filter(d=>d!=="every");
                  const next = without.includes(val) ? without.filter(d=>d!==val) : [...without,val];
                  return next.length===0 ? ["every"] : next;
                });
              };
              return (
                <button key={val} onClick={toggle}
                  style={{padding:"6px 12px",borderRadius:20,border:`1.5px solid ${sel?color.accent:color.light}`,background:sel?color.accent:"#fff",color:sel?"#fff":color.accent,fontWeight:sel?700:400,fontSize:13,cursor:"pointer"}}>
                  {label}
                </button>
              );
            })}
          </div>
          <div style={{background:color.bg,borderRadius:16,padding:"16px 20px",marginBottom:24,border:`1.5px solid ${color.light}`}}>
            <div style={{width:40,height:8,borderRadius:4,background:color.accent,marginBottom:8}}/>
            <div style={{width:"60%",height:8,borderRadius:4,background:color.light}}/>
          </div>
          <button onClick={()=>setStep(1)} style={{width:"100%",padding:"12px 0",borderRadius:14,background:"#FFB347",color:"#fff",fontWeight:700,fontSize:16,border:"none",cursor:"pointer"}}>次へ →</button>
        </>)}
        {step===1 && (<>
          <div style={{background:color.bg,borderRadius:16,padding:"14px 16px",display:"flex",alignItems:"center",gap:12,marginBottom:20,border:`1.5px solid ${color.light}`}}>
            <div style={{width:12,height:12,borderRadius:"50%",background:color.accent,flexShrink:0}}/>
            <span style={{fontSize:14,color:"#aaa"}}>習慣名を入力</span>
          </div>
          <input value={name} onChange={e=>setName(e.target.value)} placeholder="例：読書、運動、瞑想..." autoFocus onKeyDown={e=>e.key==="Enter"&&validName&&setStep(2)} style={{width:"100%",padding:"12px 16px",borderRadius:14,border:"1.5px solid #FFB347",fontSize:16,outline:"none",boxSizing:"border-box",marginBottom:20}}/>
          <div style={{display:"flex",gap:10}}>
            <button onClick={()=>setStep(0)} style={{flex:1,padding:"12px 0",borderRadius:14,background:"#F5F5F5",color:"#888",fontWeight:600,fontSize:15,border:"none",cursor:"pointer"}}>← 戻る</button>
            <button onClick={()=>validName&&setStep(2)} disabled={!validName} style={{flex:2,padding:"12px 0",borderRadius:14,background:validName?"#FFB347":"#eee",color:validName?"#fff":"#bbb",fontWeight:700,fontSize:15,border:"none",cursor:validName?"pointer":"default"}}>次へ →</button>
          </div>
        </>)}
        {step===2 && (<>
          <div style={{background:color.bg,borderRadius:16,padding:"12px 16px",display:"flex",alignItems:"center",gap:10,marginBottom:16,border:`1.5px solid ${color.light}`}}>
            <div style={{width:10,height:10,borderRadius:"50%",background:color.accent,flexShrink:0}}/>
            <span style={{fontSize:15,fontWeight:700,color:"#333"}}>{name}</span>
          </div>
          <p style={{fontSize:12,color:"#aaa",fontWeight:600,marginBottom:10}}>それぞれのレベルの習慣を入力</p>
          <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:20}}>
            {[["Mini",mini,setMini,"Tiny Habit（例：5分歩く）"],["More",more,setMore,"頑張ったらできること（例：30分運動）"],["Max",max,setMax,"理想的な達成（例：1時間ジム）"]].map(([lv,val,set,ph])=>(
              <div key={lv}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:5}}>
                  <span style={{background:levelColors[lv].bg,color:levelColors[lv].text,border:`1.5px solid ${levelColors[lv].border}`,borderRadius:20,padding:"3px 12px",fontSize:12,fontWeight:700}}>{lv}</span>
                </div>
                <input value={val} onChange={e=>set(e.target.value)} placeholder={ph} style={{width:"100%",padding:"10px 14px",borderRadius:12,border:`1.5px solid ${levelColors[lv].border}`,fontSize:13,outline:"none",boxSizing:"border-box",background:levelColors[lv].bg}}/>
              </div>
            ))}
          </div>
          <div style={{display:"flex",gap:10}}>
            <button onClick={()=>setStep(1)} style={{flex:1,padding:"12px 0",borderRadius:14,background:"#F5F5F5",color:"#888",fontWeight:600,fontSize:15,border:"none",cursor:"pointer"}}>← 戻る</button>
            <button onClick={handle} disabled={!validLevels} style={{flex:2,padding:"12px 0",borderRadius:14,background:validLevels?"#FFB347":"#eee",color:validLevels?"#fff":"#bbb",fontWeight:700,fontSize:15,border:"none",cursor:validLevels?"pointer":"default"}}>追加する</button>
          </div>
        </>)}
      </div>
    </div>
  );
}

function MonthView({ habits }) {
  const now = new Date();
  const [viewYear, setViewYear]   = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selId, setSelId]         = useState(habits[0]?.id ?? null);
  const hb = habits.find(h=>h.id===selId) || habits[0] || null;
  const daysInMonth = new Date(viewYear, viewMonth+1, 0).getDate();
  const firstDow    = new Date(viewYear, viewMonth, 1).getDay();
  const monthDays   = Array.from({length:daysInMonth},(_,i)=>`${viewYear}-${pad(viewMonth+1)}-${pad(i+1)}`);
  const prevMonth = ()=>{ if(viewMonth===0){setViewYear(y=>y-1);setViewMonth(11);}else setViewMonth(m=>m-1); };
  const nextMonth = ()=>{ if(viewMonth===11){setViewYear(y=>y+1);setViewMonth(0);}else setViewMonth(m=>m+1); };
  if (!hb) return <div style={{padding:24,textAlign:"center",color:"#ccc"}}>習慣を追加してください</div>;
  return (
    <div style={{padding:"0 12px"}}>
      <div style={{display:"flex",gap:6,overflowX:"auto",paddingBottom:10,marginBottom:4}}>
        {habits.map(h=>(
          <button key={h.id} onClick={()=>setSelId(h.id)} style={{flexShrink:0,display:"flex",alignItems:"center",gap:6,padding:"6px 12px",borderRadius:20,border:`1.5px solid ${selId===h.id?h.color.accent:h.color.light}`,background:selId===h.id?h.color.bg:"#fafafa",cursor:"pointer",whiteSpace:"nowrap"}}>
            <span style={{fontSize:12,fontWeight:selId===h.id?700:400,color:selId===h.id?h.color.accent:"#888"}}>{h.name}</span>
          </button>
        ))}
      </div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
        <button onClick={prevMonth} style={{background:"none",border:"none",fontSize:20,cursor:"pointer",color:"#aaa",padding:"4px 8px"}}>‹</button>
        <span style={{fontWeight:700,fontSize:15,color:"#444"}}>{viewYear}年{viewMonth+1}月</span>
        <button onClick={nextMonth} style={{background:"none",border:"none",fontSize:20,cursor:"pointer",color:"#aaa",padding:"4px 8px"}}>›</button>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3,marginBottom:4}}>
        {["日","月","火","水","木","金","土"].map(d=><div key={d} style={{textAlign:"center",fontSize:11,color:"#bbb",fontWeight:600,padding:"2px 0"}}>{d}</div>)}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3}}>
        {Array.from({length:firstDow}).map((_,i)=><div key={"e"+i}/>)}
        {monthDays.map(d=>{
          const lv=hb.checks[d]||null;
          const c=lv?lvCellStyle[lv]:lvCellStyle.none;
          const isToday=d===todayStr();
          return (
            <div key={d} style={{background:c.bg,borderRadius:10,aspectRatio:"1",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",border:isToday?`2px solid ${hb.color.accent}`:"2px solid transparent"}}>
              <span style={{fontSize:11,fontWeight:isToday?700:400,color:isToday?hb.color.accent:"#888"}}>{parseInt(d.slice(8))}</span>
              {lv&&<span style={{fontSize:8,fontWeight:700,color:c.text,lineHeight:1.2}}>{lv}</span>}
            </div>
          );
        })}
      </div>
      <div style={{display:"flex",gap:10,marginTop:14,flexWrap:"wrap"}}>
        {["Mini","More","Max"].map(lv=>(
          <div key={lv} style={{display:"flex",alignItems:"center",gap:4}}>
            <div style={{width:12,height:12,borderRadius:3,background:lvCellStyle[lv].bg,border:`1px solid ${levelColors[lv].border}`}}/>
            <span style={{fontSize:10,color:lvCellStyle[lv].text,fontWeight:600}}>{lv}</span>
          </div>
        ))}
        <div style={{display:"flex",alignItems:"center",gap:4}}>
          <div style={{width:12,height:12,borderRadius:3,background:"#F5F5F5"}}/>
          <span style={{fontSize:10,color:"#ccc"}}>未達成</span>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [habits, setHabits] = useState(()=>{
    try { const s=localStorage.getItem("habits_mmm_v1"); return s?JSON.parse(s):initHabits; } catch { return initHabits; }
  });
  const [tab, setTab]           = useState("today");
  const [adding, setAdding]     = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editTarget, setEditTarget]     = useState(null);
  const [orderedIds, setOrderedIds]     = useState(()=>initHabits.map(h=>h.id));
  const cardRefs = useRef({});

  useEffect(()=>{
    try { localStorage.setItem("habits_mmm_v1", JSON.stringify(habits)); } catch {}
  }, [habits]);

  // sync orderedIds when habits list changes
  useEffect(()=>{
    setOrderedIds(prev=>{
      const ids = habits.map(h=>h.id);
      return [...new Set([...prev.filter(id=>ids.includes(id)),...ids])];
    });
  }, [habits.map(h=>h.id).join(",")]);

  const today = todayStr();

  // FLIP animation on check change
  const prevCheckKey = useRef("");
  useEffect(()=>{
    const key = habits.map(h=>h.checks[today]||"").join(",");
    if (key === prevCheckKey.current) return;
    prevCheckKey.current = key;

    // record positions before reorder
    const snapshot = {};
    orderedIds.forEach(id=>{
      const el = cardRefs.current[id];
      if (el) snapshot[id] = el.getBoundingClientRect().top;
    });

    const done   = orderedIds.filter(id=>{ const h=habits.find(h=>h.id===id); return h&&!!h.checks[today]; });
    const undone = orderedIds.filter(id=>{ const h=habits.find(h=>h.id===id); return h&&!h.checks[today]; });
    const next = [...undone,...done];
    if (next.join(",")===orderedIds.join(",")) return;

    setOrderedIds(next);

    requestAnimationFrame(()=>{
      requestAnimationFrame(()=>{
        next.forEach(id=>{
          const el = cardRefs.current[id];
          const oldTop = snapshot[id];
          if (!el || oldTop===undefined) return;
          const newTop = el.getBoundingClientRect().top;
          const delta = oldTop - newTop;
          if (delta===0) return;
          el.style.transition = "none";
          el.style.transform = `translateY(${delta}px)`;
          requestAnimationFrame(()=>{
            el.style.transition = "transform 0.45s cubic-bezier(0.4,0,0.2,1)";
            el.style.transform = "translateY(0)";
          });
        });
      });
    });
  }, [habits.map(h=>h.checks[today]||"").join(",")]);

  const setLevel = (id, level) => {
    setHabits(h=>h.map(hb=>{
      if (hb.id!==id) return hb;
      const next = hb.checks[today]===level ? null : level;
      return {...hb, checks:{...hb.checks,[today]:next}};
    }));
  };

  const streak = (hb) => {
    let s=0, d=new Date();
    while(true){ const k=d.toISOString().slice(0,10); if(!hb.checks[k]) break; s++; d.setDate(d.getDate()-1); }
    return s;
  };

  const addHabit = ({name,color,trigger,days,levels}) => {
    const newH = {id:Date.now(),name,color,trigger,days,levels,checks:{}};
    setHabits(h=>[...h,newH]);
    setOrderedIds(prev=>[...prev,newH.id]);
    setAdding(false);
  };

  const updateHabit = (updated) => {
    setHabits(h=>h.map(hb=>hb.id===updated.id?{...hb,...updated}:hb));
    setEditTarget(null);
  };

  const removeHabit = (id) => {
    setHabits(h=>h.filter(hb=>hb.id!==id));
    setOrderedIds(prev=>prev.filter(i=>i!==id));
  };

  const last7 = dateRange(7);
  const todayDone = habits.filter(hb=>!!hb.checks[today]).length;
  const todayRate = habits.length ? Math.round(todayDone/habits.length*100) : 0;

  const levelDot = (level) => level
    ? {Mini:{bg:"#FFB347",label:"Mi"},More:{bg:"#66BB6A",label:"Mo"},Max:{bg:"#AB47BC",label:"Mx"}}[level]
    : {bg:"#E0E0E0",label:""};

  const st = {
    wrap:{fontFamily:"system-ui,sans-serif",maxWidth:420,margin:"0 auto",padding:"0 0 88px"},
    header:{background:"linear-gradient(135deg,#FFB347,#FFCC80)",padding:"28px 20px 20px",borderRadius:"0 0 24px 24px",marginBottom:16},
    tabs:{display:"flex",gap:5,padding:"0 12px",marginBottom:16},
    tab:(a)=>({flex:1,padding:"8px 0",borderRadius:12,border:"none",background:a?"#FFB347":"#F5F5F5",color:a?"#fff":"#888",fontWeight:a?700:400,fontSize:12,cursor:"pointer"}),
    card:(c)=>({background:c.bg,borderRadius:20,padding:"14px 16px",marginBottom:12,border:`1.5px solid ${c.light}`}),
    lvBtn:(lv,active,higher)=>({display:"flex",alignItems:"center",gap:6,padding:"5px 10px 5px 6px",borderRadius:20,border:`1.5px solid ${active?levelColors[lv].border:"#e0e0e0"}`,background:active?levelColors[lv].bg:"#fafafa",cursor:"pointer",marginBottom:6,width:"100%",textAlign:"left",opacity:higher?0.5:1}),
    badge:(c)=>({background:c.accent,color:"#fff",borderRadius:20,fontSize:11,fontWeight:700,padding:"2px 8px"}),
    addBtn:{position:"fixed",bottom:24,right:24,width:56,height:56,borderRadius:"50%",background:"#FFB347",border:"none",color:"#fff",fontSize:28,cursor:"pointer",boxShadow:"0 4px 16px rgba(255,179,71,0.4)",display:"flex",alignItems:"center",justifyContent:"center"},
    sectionTitle:{fontSize:13,color:"#aaa",fontWeight:600,padding:"4px 16px 8px",letterSpacing:1},
    rateCircle:{width:64,height:64,borderRadius:"50%",background:"rgba(255,255,255,0.25)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"},
  };

  return (
    <div style={st.wrap}>
      <div style={st.header}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          <div>
            <p style={{color:"#fff",fontSize:22,fontWeight:700,margin:0}}>Habit Tracker</p>
            <p style={{color:"rgba(255,255,255,0.85)",fontSize:13,marginTop:4}}>{new Date().toLocaleDateString("ja-JP",{month:"long",day:"numeric",weekday:"short"})}</p>
          </div>
          <div style={st.rateCircle}>
            <span style={{color:"#fff",fontSize:20,fontWeight:700}}>{todayRate}%</span>
            <span style={{color:"rgba(255,255,255,0.8)",fontSize:10}}>今日</span>
          </div>
        </div>
        <div style={{marginTop:14,background:"rgba(255,255,255,0.2)",borderRadius:8,height:8}}>
          <div style={{height:8,borderRadius:8,background:"#fff",width:`${todayRate}%`,transition:"width 0.4s"}}/>
        </div>
      </div>

      <div style={st.tabs}>
        {["today","week","month","stats"].map(t=>(
          <button key={t} style={st.tab(tab===t)} onClick={()=>setTab(t)}>
            {{"today":"今日","week":"週間","month":"月間","stats":"統計"}[t]}
          </button>
        ))}
      </div>

      {tab==="today" && (
        <div style={{padding:"0 12px"}}>
          <p style={st.sectionTitle}>習慣 · {habits.length}件</p>
          {habits.length===0 && <div style={{textAlign:"center",padding:"40px 0",color:"#ccc",fontSize:15}}>習慣を追加してみよう ↓</div>}
          {orderedIds.map(id=>{
            const hb = habits.find(h=>h.id===id);
            if (!hb) return null;
            // 曜日フィルタ
            const todayDow = String(new Date().getDay());
            const showToday = !hb.days || hb.days.includes("every") || hb.days.includes(todayDow);
            if (!showToday) return null;
            const cur = hb.checks[today] || null;
            const s = streak(hb);
            let pressTimer = null;
            const onPressStart = () => { pressTimer = setTimeout(()=>setDeleteTarget(hb), 600); };
            const onPressEnd   = () => clearTimeout(pressTimer);
            return (
              <div key={hb.id}
                ref={el=>{ if(el) cardRefs.current[hb.id]=el; }}
                style={{...st.card(hb.color), userSelect:"none", opacity:hb.checks[today]?0.82:1, transition:"opacity 0.3s"}}
                onMouseDown={onPressStart} onMouseUp={onPressEnd} onMouseLeave={onPressEnd}
                onTouchStart={onPressStart} onTouchEnd={onPressEnd} onTouchCancel={onPressEnd}>
                <div style={{marginBottom:10}}>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <span style={{fontWeight:700,fontSize:16,color:"#333",flex:1,minWidth:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{hb.name}</span>
                    {s>0 && <span style={{...st.badge(hb.color),flexShrink:0}}>🔥{s}日</span>}
                    <button
                      style={{flexShrink:0,width:28,height:28,borderRadius:8,background:"rgba(0,0,0,0.06)",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,color:"#888"}}
                      onMouseDown={e=>e.stopPropagation()}
                      onTouchStart={e=>e.stopPropagation()}
                      onClick={e=>{e.stopPropagation();setEditTarget({...hb});}}>✎</button>
                  </div>
                  {hb.trigger && <div style={{marginTop:4}}><span style={{fontSize:11,color:hb.color.accent,fontWeight:500}}>{hb.trigger}</span></div>}
                </div>
                {LEVELS.map(lv=>{
                  const active=cur===lv;
                  const higher=cur&&LEVEL_SCORE[cur]>LEVEL_SCORE[lv];
                  return (
                    <button key={lv} style={st.lvBtn(lv,active,higher)}
                      onMouseDown={e=>e.stopPropagation()} onTouchStart={e=>e.stopPropagation()}
                      onClick={e=>{e.stopPropagation();setLevel(hb.id,lv);}}>
                      <span style={{background:levelColors[lv].bg,color:levelColors[lv].text,border:`1.5px solid ${levelColors[lv].border}`,borderRadius:20,padding:"2px 9px",fontSize:11,fontWeight:700,whiteSpace:"nowrap",minWidth:38,textAlign:"center"}}>{lv}</span>
                      <span style={{fontSize:13,color:active?levelColors[lv].text:"#888",fontWeight:active?600:400,flex:1}}>{hb.levels[lv]}</span>
                      {active&&<span style={{color:levelColors[lv].text,fontSize:14}}>✓</span>}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}

      {tab==="week" && (
        <div style={{padding:"0 12px"}}>
          <p style={st.sectionTitle}>過去7日間</p>
          <div style={{display:"flex",justifyContent:"flex-end",gap:8,marginBottom:8,flexWrap:"wrap"}}>
            {[["Mini","#FFB347"],["More","#66BB6A"],["Max","#AB47BC"]].map(([l,c])=>(
              <div key={l} style={{display:"flex",alignItems:"center",gap:3}}>
                <div style={{width:10,height:10,borderRadius:3,background:c}}/><span style={{fontSize:10,color:"#aaa"}}>{l}</span>
              </div>
            ))}
          </div>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:6,paddingLeft:80}}>
            {last7.map(d=><div key={d} style={{width:32,textAlign:"center",fontSize:11,color:"#aaa"}}>{dayLabel(d)}</div>)}
          </div>
          {habits.map(hb=>(
            <div key={hb.id} style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}>
              <div style={{width:72,flexShrink:0}}>
                <div style={{background:hb.color.bg,border:`2px solid ${hb.color.accent}`,borderRadius:20,padding:"4px 8px"}}>
                  <span style={{fontSize:11,fontWeight:700,color:hb.color.accent,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",display:"block"}}>{hb.name}</span>
                </div>
              </div>
              <div style={{display:"flex",gap:4}}>
                {last7.map(d=>{ const dot=levelDot(hb.checks[d]); return (
                  <div key={d} style={{width:32,height:32,borderRadius:8,background:dot.bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:700,color:"#fff"}}>{dot.label}</div>
                );})}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab==="month" && <MonthView habits={habits}/>}

      {tab==="stats" && (
        <div style={{padding:"0 12px"}}>
          <p style={st.sectionTitle}>達成統計</p>
          {habits.map(hb=>{
            const all=Object.values(hb.checks).filter(Boolean);
            const miniC=all.filter(v=>v==="Mini").length;
            const moreC=all.filter(v=>v==="More").length;
            const maxC =all.filter(v=>v==="Max").length;
            const rate=Math.round(last7.filter(d=>hb.checks[d]).length/7*100);
            return (
              <div key={hb.id} style={{...st.card(hb.color),flexDirection:"column",gap:10,display:"flex"}}>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <span style={{fontWeight:700,fontSize:15,color:"#333",flex:1}}>{hb.name}</span>
                  <span style={st.badge(hb.color)}>🔥{streak(hb)}日</span>
                </div>
                <div style={{display:"flex",gap:8}}>
                  {[["Mini","#FFB347",miniC],["More","#66BB6A",moreC],["Max","#AB47BC",maxC],[null,hb.color.accent,all.length]].map(([lv,c,cnt])=>(
                    <div key={lv||"total"} style={{flex:1,background:"rgba(255,255,255,0.65)",borderRadius:12,padding:"8px 6px",textAlign:"center"}}>
                      <div style={{fontSize:18,fontWeight:700,color:c}}>{cnt}</div>
                      <div style={{fontSize:10,color:"#aaa"}}>{lv||"合計"}</div>
                    </div>
                  ))}
                </div>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <span style={{fontSize:11,color:"#aaa",whiteSpace:"nowrap"}}>週間達成率</span>
                  <div style={{flex:1,background:"rgba(255,255,255,0.4)",borderRadius:8,height:8}}>
                    <div style={{height:8,borderRadius:8,background:hb.color.accent,width:`${rate}%`,transition:"width 0.4s"}}/>
                  </div>
                  <span style={{fontSize:11,fontWeight:700,color:hb.color.accent,minWidth:28}}>{rate}%</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editTarget && <EditModal habit={editTarget} onSave={updateHabit} onClose={()=>setEditTarget(null)}/>}

      {deleteTarget && (
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.4)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200}} onClick={()=>setDeleteTarget(null)}>
          <div style={{background:"#fff",borderRadius:24,padding:"28px 24px 20px",width:280}} onClick={e=>e.stopPropagation()}>
            <div style={{width:44,height:44,borderRadius:"50%",background:deleteTarget.color.bg,border:`2px solid ${deleteTarget.color.accent}`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 14px"}}>
              <span style={{fontWeight:700,fontSize:13,color:deleteTarget.color.accent}}>{deleteTarget.name.slice(0,2)}</span>
            </div>
            <p style={{textAlign:"center",fontWeight:700,fontSize:16,color:"#333",margin:"0 0 4px"}}>「{deleteTarget.name}」を削除</p>
            <p style={{textAlign:"center",fontSize:13,color:"#aaa",margin:"0 0 24px"}}>この習慣と記録がすべて消えます</p>
            <button onClick={()=>{removeHabit(deleteTarget.id);setDeleteTarget(null);}} style={{width:"100%",padding:"12px 0",borderRadius:14,background:"#FF5252",color:"#fff",fontWeight:700,fontSize:15,border:"none",cursor:"pointer",marginBottom:10}}>削除する</button>
            <button onClick={()=>setDeleteTarget(null)} style={{width:"100%",padding:"12px 0",borderRadius:14,background:"#F5F5F5",color:"#888",fontWeight:600,fontSize:15,border:"none",cursor:"pointer"}}>キャンセル</button>
          </div>
        </div>
      )}

      {!adding && <button style={st.addBtn} onClick={()=>setAdding(true)}>+</button>}
      {adding && <AddModal onAdd={addHabit} onClose={()=>setAdding(false)}/>}
    </div>
  );
}