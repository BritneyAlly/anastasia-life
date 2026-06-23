import { useState, useEffect, useCallback } from "react";

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,600&family=DM+Sans:wght@300;400;500;600&display=swap');

@keyframes shimmer {
  0%   { background-position: -200% center; }
  100% { background-position:  200% center; }
}

.shimmer-title {
  background: linear-gradient(90deg,
    #9A8070 0%, #C0A898 30%, #E8D8CC 50%, #C0A898 70%, #9A8070 100%);
  background-size: 200% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: shimmer 4s linear infinite;
  display: inline-block;
}
.shimmer-brand {
  background: linear-gradient(90deg,
    #E8D8CC 0%, #FFFFFF 30%, #F5EEE8 50%, #FFFFFF 70%, #E8D8CC 100%);
  background-size: 200% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: shimmer 4s linear infinite;
  display: inline-block;
}
`;

const C = {
  bg:           "#FAF9F7",
  white:        "#FFFFFF",
  vanilla:      "#EDE0C8",
  vanillaDark:  "#D8C9AC",
  nav:          "#B8A090",
  navDark:      "#A08878",
  accent:       "#B8A090",
  accentDark:   "#9A8070",
  accentLight:  "#EDE0D8",
  text:         "#2E2118",
  textMid:      "#5A4A3A",
  textSoft:     "#8A7968",
  border:       "#E8E4DC",
  borderMid:    "#D8D4CC",
  missedBg:     "#F5EFE8",
};

const DISPLAY = "'Cormorant Garamond', Georgia, serif";
const BODY    = "'DM Sans', sans-serif";

const VERSES = [
  { text: "For God has not given us a spirit of fear, but of power and of love and of a sound mind.", ref: "2 Timothy 1:7" },
  { text: "I can do all things through Christ who strengthens me.", ref: "Philippians 4:13" },
  { text: "She is clothed with strength and dignity, and she laughs without fear of the future.", ref: "Proverbs 31:25" },
  { text: "The Lord is my strength and my shield; my heart trusts in him, and he helps me.", ref: "Psalm 28:7" },
  { text: "Do not be anxious about anything… and the peace of God will guard your hearts.", ref: "Philippians 4:6–7" },
  { text: "Be strong and courageous. Do not be afraid; for the Lord your God is with you.", ref: "Joshua 1:9" },
  { text: "Trust in the Lord with all your heart and lean not on your own understanding.", ref: "Proverbs 3:5" },
  { text: "No weapon formed against you shall prosper.", ref: "Isaiah 54:17" },
  { text: "I am fearfully and wonderfully made.", ref: "Psalm 139:14" },
  { text: "With God all things are possible.", ref: "Matthew 19:26" },
  { text: "The Lord will fight for you; you need only to be still.", ref: "Exodus 14:14" },
  { text: "She believed she could, so she did — and the Lord was with her every step.", ref: "inspired by Psalm 46:5" },
];

const NALANI_QUOTES = [
  "Nalani is watching you show her what a woman of God looks like — fearless, focused, and full of love.",
  "Every sacrifice you make today is a seed Nalani will harvest in her own future.",
  "You are Nalani's first example of what it means to chase a dream without apology.",
  "The version of you that keeps going — that's the mom Nalani brags about one day.",
  "Nalani doesn't need a perfect mom. She needs a present, purpose-driven one. That's you.",
];

function localDateStr(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
const STORAGE_KEY = "anastasia-life-v1";
function loadLocal() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch { return {}; } }
function saveLocal(d) { localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); }

function freshDay() {
  return {
    morning: { god:false, godNote:"", skincare:false, breakfast:false, vitamins:false, tea:false },
    night:   { shower:false, dinner:false, vitamins:false, god:false, godNote:"" },
    meals:   { breakfast:false, lunch:false, dinner:false },
    mood: null, todos: [],
    mcat: { done:false, questions:0, subject:"", chapter:"", notes:"" },
  };
}

function initState(saved) {
  return {
    days:         saved.days         || {},
    notes:        saved.notes        || [],
    sundayReview: saved.sundayReview || {},
    mcatScores:   saved.mcatScores   || [],
    mcatStreak:   saved.mcatStreak   || 0,
    tikTokWeek:   saved.tikTokWeek   || {},
    savings:      saved.savings      || { goal:0, saved:0, notes:"" },
    incomeLog:    saved.incomeLog    || [],
    outings:      saved.outings      || [],
    projects:     saved.projects     || [
      { id:1, title:"Update website — pricing, referral program & packages", done:false },
      { id:2, title:"Create site for hair growth oil", done:false },
      { id:3, title:"New product sales website", done:false },
      { id:4, title:"Landing page for bridal services", done:false },
    ],
    planning: saved.planning || { bills:[], workSchedule:[], weekNotes:"", calEvents:{} },
    _today: localDateStr(),
  };
}

const MOODS       = ["😔","😐","🙂","😊","✨"];
const MOOD_LABELS = ["Low","Okay","Good","Great","Glowing"];
const DAYS_SHORT  = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const MONTHS      = ["January","February","March","April","May","June","July","August","September","October","November","December"];

function Checkbox({ checked, onChange }) {
  return (
    <div onClick={onChange} style={{
      width:18, height:18, borderRadius:5, flexShrink:0, marginTop:1,
      border:`2px solid ${checked ? C.accent : C.borderMid}`,
      background: checked ? C.accent : "transparent",
      display:"flex", alignItems:"center", justifyContent:"center",
      cursor:"pointer", transition:"all 0.15s",
    }}>
      {checked && <span style={{ color:"#fff", fontSize:11, fontWeight:700 }}>✓</span>}
    </div>
  );
}

const inp = {
  fontFamily:BODY, fontSize:13, border:`1px solid ${C.border}`,
  borderRadius:8, padding:"9px 12px", color:C.text,
  background:C.bg, outline:"none", width:"100%", boxSizing:"border-box",
};
const ta = { ...inp, resize:"vertical", marginTop:4 };

function Btn({ children, onClick, variant="primary", style={} }) {
  const base = {
    fontFamily:BODY, fontSize:13, fontWeight:600,
    padding:"9px 18px", borderRadius:8, cursor:"pointer",
    letterSpacing:"0.03em", border:"none", transition:"opacity 0.15s",
  };
  const vars = {
    primary: { background:"#EDE0D8", color:C.text },
    ghost:   { background:"transparent", color:C.text, border:`1px solid ${C.borderMid}` },
    soft:    { background:C.accentLight, color:C.text },
  };
  return <button onClick={onClick} style={{ ...base, ...vars[variant], ...style }}>{children}</button>;
}

function Card({ children, style={}, accent=false }) {
  return (
    <div style={{
      background: C.white,
      border:`1px solid ${C.border}`,
      borderLeft: accent ? `3px solid ${C.accent}` : `1px solid ${C.border}`,
      borderRadius:16, padding:"22px", marginBottom:14,
      boxShadow:"0 1px 4px rgba(0,0,0,0.04)",
      ...style,
    }}>{children}</div>
  );
}

function CardTitle({ children, icon }) {
  return (
    <div style={{
      fontFamily:BODY, fontSize:11, fontWeight:600,
      letterSpacing:"0.1em", textTransform:"uppercase",
      color:C.textSoft, marginBottom:14,
      display:"flex", alignItems:"center", gap:8,
    }}>
      <span style={{ display:"inline-block", width:16, height:1.5, background:C.accent, borderRadius:2 }} />
      {icon && <span>{icon}</span>}
      {children}
    </div>
  );
}

function MissedBadge({ label="missed" }) {
  return (
    <span style={{
      fontSize:10, background:C.accent, color:"#fff",
      borderRadius:20, padding:"2px 9px", fontWeight:600,
      letterSpacing:"0.04em", whiteSpace:"nowrap",
    }}>{label}</span>
  );
}

function ProgressBar({ pct }) {
  return (
    <div style={{ height:4, borderRadius:2, background:C.border, overflow:"hidden", marginTop:6 }}>
      <div style={{
        height:"100%", width:`${Math.min(pct,100)}%`,
        background:`linear-gradient(90deg, ${C.accentDark}, ${C.accent}, ${C.accentLight})`,
        borderRadius:2, transition:"width 0.4s ease",
      }} />
    </div>
  );
}

function Divider() {
  return <div style={{ height:1, background:C.border, margin:"14px 0" }} />;
}

function BibleVerse() {
  const [idx, setIdx]         = useState(0);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const t = setInterval(() => {
      setVisible(false);
      setTimeout(() => { setIdx(i => (i+1) % VERSES.length); setVisible(true); }, 600);
    }, 7000);
    return () => clearInterval(t);
  }, []);
  const v = VERSES[idx];
  return (
    <div style={{ marginTop:10, marginBottom:2 }}>
      <div style={{
        fontFamily:DISPLAY, fontSize:15, fontStyle:"italic",
        color:C.textMid, lineHeight:1.7, marginBottom:4,
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(3px)",
        transition:"opacity 0.5s ease, transform 0.5s ease",
      }}>"{v.text}"</div>
      <div style={{
        fontFamily:BODY, fontSize:10, color:C.accent,
        letterSpacing:"0.09em", textTransform:"uppercase",
        opacity: visible ? 1 : 0, transition:"opacity 0.5s ease 0.1s",
      }}>— {v.ref}</div>
    </div>
  );
}

function McatBanner({ streak }) {
  const diff = Math.max(0, Math.ceil((new Date("2025-09-01") - new Date()) / 86400000));
  return (
    <div style={{
      background:`linear-gradient(135deg, #AB9E95 0%, #8A7D74 100%)`,
      borderRadius:16, padding:"18px 20px", marginBottom:14,
      display:"flex", alignItems:"center", justifyContent:"space-between",
    }}>
      <div>
        <div style={{ fontFamily:BODY, fontSize:10, color:"#F5EEE8", letterSpacing:"0.12em", textTransform:"uppercase", marginBottom:4 }}>✦ MCAT Goal — September 2025</div>
        <div style={{ fontFamily:DISPLAY, fontSize:22, fontWeight:600, color:"#fff" }}>{diff} days to test day</div>
        <div style={{ fontFamily:BODY, fontSize:11, color:"#E8DDD8", marginTop:2 }}>40 questions/day · Mon – Fri</div>
      </div>
      <div style={{ textAlign:"right" }}>
        <div style={{ fontFamily:DISPLAY, fontSize:36, fontWeight:600, color:"#F5EEE8", lineHeight:1 }}>{streak}</div>
        <div style={{ fontFamily:BODY, fontSize:10, color:"#E8DDD8" }}>day streak</div>
      </div>
    </div>
  );
}

function Header({ state }) {
  const today   = state._today;
  const dayData = state.days[today] || freshDay();
  const { morning, night, meals } = dayData;
  const mKeys  = ["god","skincare","breakfast","vitamins","tea"];
  const nKeys  = ["shower","dinner","vitamins","god"];
  const mlKeys = ["breakfast","lunch","dinner"];
  const total  = mKeys.length + nKeys.length + mlKeys.length;
  const done   = mKeys.filter(k=>morning[k]).length + nKeys.filter(k=>night[k]).length + mlKeys.filter(k=>meals[k]).length;
  const pct    = Math.round((done / total) * 100);
  const now    = new Date();
  const dow    = now.getDay();
  const tMin   = now.getHours() * 60 + now.getMinutes();
  const studyWindows = {
    1:{start:450,end:540,label:"7:30–9 AM"},
    3:{start:450,end:540,label:"7:30–9 AM"},
    5:{start:450,end:540,label:"7:30–9 AM"},
    2:{start:780,end:900,label:"1–3 PM"},
    4:{start:780,end:900,label:"1–3 PM"},
  };
  const win = studyWindows[dow];
  const inMcatWindow = win && tMin >= win.start && tMin < win.end && !dayData.mcat?.done;
  const dateLabel = now.toLocaleDateString("en-US",{ weekday:"long", month:"long", day:"numeric", year:"numeric" }).toUpperCase();

  return (
    <div style={{
      background:`#FAF9F7`,
      borderBottom:`1px solid ${C.border}`,
      padding:"24px 24px 20px",
    }}>
      <div style={{ fontFamily:BODY, fontSize:10, color:C.textSoft, letterSpacing:"0.14em", marginBottom:8 }}>{dateLabel}</div>
      <div className="shimmer-title" style={{ fontFamily:DISPLAY, fontSize:42, fontWeight:600, lineHeight:1.05 }}>
        Anastasia's Life
      </div>
      <BibleVerse />
      <div style={{ height:16 }} />
      <div style={{ fontFamily:BODY, fontSize:13, color:C.textSoft, marginBottom:6 }}>
        <span style={{ fontWeight:700, color: pct===100 ? C.accent : C.text, fontSize:17 }}>{pct}%</span>
        <span> of today complete</span>
      </div>
      <ProgressBar pct={pct} />
      {inMcatWindow && (
        <div style={{
          marginTop:16, background:C.accentLight,
          border:`1px solid ${C.accent}`, borderRadius:10,
          padding:"10px 14px", display:"flex", alignItems:"center", gap:10,
        }}>
          <span style={{ fontSize:16 }}>📚</span>
          <div>
            <div style={{ fontFamily:BODY, fontSize:12, fontWeight:700, color:C.accent }}>MCAT Study Block Active</div>
            <div style={{ fontFamily:BODY, fontSize:11, color:C.textSoft }}>{win.label} — open MCAT tab to log your session</div>
          </div>
        </div>
      )}
      <div style={{ marginTop:16, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div style={{ fontFamily:BODY, fontSize:10, color:C.textSoft, letterSpacing:"0.06em" }}>byannastasia</div>
        <div style={{ fontFamily:BODY, fontSize:10, color:C.accent, letterSpacing:"0.1em", fontWeight:600, textTransform:"uppercase" }}>BritAlly</div>
      </div>
    </div>
  );
}

function Nav({ tab, setTab }) {
  const tabs = ["Home","Plan","MCAT","Business","Life","Notes"];
  return (
    <div style={{ display:"flex", background:"#F5F0EB", overflowX:"auto", borderBottom:`1px solid ${C.borderMid}` }}>
      {tabs.map(t => (
        <button key={t} onClick={() => setTab(t)} style={{
          fontFamily:BODY, fontSize:12, fontWeight: tab===t ? 600 : 400,
          color: tab===t ? C.text : C.textSoft,
          background:"none", border:"none",
          borderBottom:`2px solid ${tab===t ? C.accent : "transparent"}`,
          padding:"12px 18px 10px", cursor:"pointer",
          whiteSpace:"nowrap", letterSpacing:"0.04em", transition:"all 0.15s",
        }}>{t}</button>
      ))}
    </div>
  );
}

function RoutineRow({ label, sub, done, missed, onChange }) {
  return (
    <div style={{
      display:"flex", alignItems:"flex-start", gap:12,
      padding:"11px 12px", borderRadius:10, marginBottom:6,
      background: done ? C.accentLight : missed ? C.missedBg : C.bg,
      border:`1px solid ${done ? C.borderMid : missed ? C.borderMid : C.border}`,
      transition:"all 0.2s",
    }}>
      <Checkbox checked={done} onChange={onChange} />
      <div style={{ flex:1 }}>
        <div style={{ fontFamily:BODY, fontSize:14, color: done ? C.textSoft : C.text, textDecoration: done ? "line-through" : "none" }}>{label}</div>
        {sub && <div style={{ fontFamily:BODY, fontSize:11, color:C.textSoft, marginTop:2 }}>{sub}</div>}
      </div>
      {missed && <MissedBadge />}
    </div>
  );
}

function NalaniCard() {
  const [idx] = useState(() => Math.floor(Math.random() * NALANI_QUOTES.length));
  return (
    <div style={{
      background:`linear-gradient(135deg, ${C.vanilla} 0%, ${C.vanillaDark} 100%)`,
      border:`1px solid ${C.borderMid}`, borderRadius:16, padding:"18px 20px", marginBottom:14,
    }}>
      <div style={{ fontFamily:BODY, fontSize:10, color:C.accent, letterSpacing:"0.12em", textTransform:"uppercase", marginBottom:8 }}>✦ For Nalani</div>
      <div style={{ fontFamily:DISPLAY, fontSize:16, fontStyle:"italic", color:C.textMid, lineHeight:1.7 }}>
        {NALANI_QUOTES[idx]}
      </div>
    </div>
  );
}

function TodoSection({ todos, onChange }) {
  const [input, setInput] = useState("");
  const add = () => {
    if (!input.trim()) return;
    onChange([...todos, { id:Date.now(), text:input.trim(), done:false }]);
    setInput("");
  };
  return (
    <Card>
      <CardTitle>Today's To-Dos</CardTitle>
      {todos.map(t => (
        <div key={t.id} style={{
          display:"flex", alignItems:"center", gap:10,
          padding:"9px 12px", borderRadius:8, marginBottom:4,
          background: t.done ? C.accentLight : C.missedBg,
          border:`1px solid ${C.border}`,
        }}>
          <Checkbox checked={t.done} onChange={() => onChange(todos.map(x=>x.id===t.id?{...x,done:!x.done}:x))} />
          <span style={{ flex:1, fontFamily:BODY, fontSize:14, color: t.done ? C.textSoft : C.text, textDecoration: t.done?"line-through":"none" }}>{t.text}</span>
          {!t.done && <MissedBadge label="pending" />}
          <span onClick={() => onChange(todos.filter(x=>x.id!==t.id))} style={{ cursor:"pointer", color:C.textSoft, fontSize:18, lineHeight:1 }}>×</span>
        </div>
      ))}
      <div style={{ display:"flex", gap:8, marginTop:10 }}>
        <input style={inp} placeholder="Add a to-do…" value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key==="Enter" && add()} />
        <Btn onClick={add}>Add</Btn>
      </div>
    </Card>
  );
}

function HomeTab({ state, update }) {
  const today   = state._today;
  const dayData = state.days[today] || freshDay();
  const hour    = new Date().getHours();
  const updateDay = (section, key, val) =>
    update("days", { ...state.days, [today]:{ ...dayData, [section]:{ ...dayData[section], [key]:val } } });
  const studyMap      = { 1:"7:30–9 AM", 2:"1–3 PM", 3:"7:30–9 AM", 4:"1–3 PM", 5:"7:30–9 AM" };
  const todaySchedule = studyMap[new Date().getDay()];
  const morningItems = [
    { key:"god",       label:"Spend time with God",  sub:"Prayer, scripture, quiet time", hasNote:true, noteKey:"godNote" },
    { key:"skincare",  label:"Skincare",              sub:"Morning routine" },
    { key:"breakfast", label:"Breakfast",             sub:"Eat before coffee or tea — non-negotiable" },
    { key:"vitamins",  label:"Vitamins",              sub:"Vitamin D + Vitamin B" },
    { key:"tea",       label:"Tea or coffee",         sub:"After breakfast only" },
  ];
  const nightItems = [
    { key:"shower",   label:"Shower & skincare" },
    { key:"dinner",   label:"Dinner" },
    { key:"vitamins", label:"Vitamins" },
    { key:"god",      label:"Spend time with God", sub:"Wind-down reflection", hasNote:true, noteKey:"godNote" },
  ];
  const mealItems = [
    { key:"breakfast", label:"Breakfast", sub:"Don't skip — sets up your whole day" },
    { key:"lunch",     label:"Lunch" },
    { key:"dinner",    label:"Dinner" },
  ];
  return (
    <div style={{ maxWidth:760, margin:"0 auto", padding:"24px 20px 60px" }}>
      <NalaniCard />
      <Card>
        <CardTitle>How are you feeling today?</CardTitle>
        <div style={{ display:"flex", gap:8, justifyContent:"space-between" }}>
          {MOODS.map((m,i) => (
            <div key={i} onClick={() => update("days",{ ...state.days,[today]:{ ...dayData,mood:i } })} style={{
              flex:1, display:"flex", flexDirection:"column", alignItems:"center",
              gap:4, padding:"12px 4px", borderRadius:12, cursor:"pointer",
              border:`1.5px solid ${dayData.mood===i ? C.accent : C.border}`,
              background: dayData.mood===i ? C.accentLight : C.white,
              transition:"all 0.15s",
            }}>
              <span style={{ fontSize:22 }}>{m}</span>
              <span style={{ fontSize:10, color:C.textSoft, fontFamily:BODY }}>{MOOD_LABELS[i]}</span>
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <CardTitle icon="🌤">Morning Routine</CardTitle>
        {morningItems.map(item => (
          <div key={item.key}>
            <RoutineRow label={item.label} sub={item.sub}
              done={dayData.morning[item.key]||false}
              missed={hour>=10 && !dayData.morning[item.key]}
              onChange={() => updateDay("morning",item.key,!dayData.morning[item.key])} />
            {item.hasNote && dayData.morning[item.key] && (
              <textarea style={{ ...ta, minHeight:60, marginBottom:8 }} placeholder="Reflection…"
                value={dayData.morning[item.noteKey]||""}
                onChange={e => updateDay("morning",item.noteKey,e.target.value)} />
            )}
          </div>
        ))}
      </Card>
      <Card>
        <CardTitle icon="🍽">Meals</CardTitle>
        {mealItems.map(item => (
          <RoutineRow key={item.key} label={item.label} sub={item.sub}
            done={dayData.meals[item.key]||false} missed={!dayData.meals[item.key]}
            onChange={() => updateDay("meals",item.key,!dayData.meals[item.key])} />
        ))}
      </Card>
      {todaySchedule && (
        <div style={{
          background:C.accentLight, border:`1px solid ${C.accent}`,
          borderRadius:12, padding:"11px 16px", marginBottom:14,
          display:"flex", alignItems:"center", justifyContent:"space-between",
        }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <span style={{ fontSize:16 }}>📚</span>
            <div>
              <div style={{ fontFamily:BODY, fontSize:11, fontWeight:600, color:C.text }}>MCAT Study Block Today</div>
              <div style={{ fontFamily:BODY, fontSize:12, color:C.textSoft }}>{todaySchedule}</div>
            </div>
          </div>
          <Checkbox checked={dayData.mcat?.done||false}
            onChange={() => {
              const mcat = dayData.mcat||{};
              update("days",{ ...state.days,[today]:{ ...dayData,mcat:{ ...mcat,done:!mcat.done } } });
              if (!dayData.mcat?.done) update("mcatStreak",(state.mcatStreak||0)+1);
            }} />
        </div>
      )}
      <TodoSection todos={dayData.todos||[]} onChange={val =>
        update("days",{ ...state.days,[today]:{ ...dayData,todos:val } })} />
      <Card>
        <CardTitle icon="🌙">Night Routine</CardTitle>
        {nightItems.map(item => (
          <div key={item.key}>
            <RoutineRow label={item.label} sub={item.sub}
              done={dayData.night[item.key]||false}
              missed={hour>=22 && !dayData.night[item.key]}
              onChange={() => updateDay("night",item.key,!dayData.night[item.key])} />
            {item.hasNote && dayData.night[item.key] && (
              <textarea style={{ ...ta, minHeight:60, marginBottom:8 }} placeholder="Reflection…"
                value={dayData.night[item.noteKey]||""}
                onChange={e => updateDay("night",item.noteKey,e.target.value)} />
            )}
          </div>
        ))}
      </Card>
    </div>
  );
}

function PlanTab({ state, update }) {
  const [calDate, setCalDate]         = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  const [newEvent, setNewEvent]       = useState({ title:"", time:"", note:"" });
  const [newBill, setNewBill]         = useState({ name:"", due:"", amount:"" });
  const [newShift, setNewShift]       = useState({ day:"", time:"", note:"" });
  const year=calDate.getFullYear(), month=calDate.getMonth();
  const firstDay=new Date(year,month,1).getDay();
  const daysInMonth=new Date(year,month+1,0).getDate();
  const today=localDateStr();
  const cells=[];
  for(let i=0;i<firstDay;i++) cells.push(null);
  for(let d=1;d<=daysInMonth;d++) cells.push(d);
  const calEvents=state.planning.calEvents||{};
  const bills=state.planning.bills||[];
  const shifts=state.planning.workSchedule||[];
  const selectedStr=selectedDay?`${year}-${String(month+1).padStart(2,"0")}-${String(selectedDay).padStart(2,"0")}`:null;
  const selectedEvents=selectedStr?(calEvents[selectedStr]||[]):[];
  const addEvent=()=>{ if(!newEvent.title.trim()||!selectedStr) return; update("planning",{...state.planning,calEvents:{...calEvents,[selectedStr]:[...selectedEvents,{id:Date.now(),...newEvent}]}}); setNewEvent({title:"",time:"",note:""}); };
  const removeEvent=(ds,id)=>update("planning",{...state.planning,calEvents:{...calEvents,[ds]:(calEvents[ds]||[]).filter(e=>e.id!==id)}});
  const addBill=()=>{ if(!newBill.name||!newBill.due) return; update("planning",{...state.planning,bills:[...bills,{...newBill,id:Date.now(),paid:false}]}); setNewBill({name:"",due:"",amount:""}); };
  const addShift=()=>{ if(!newShift.day) return; update("planning",{...state.planning,workSchedule:[...shifts,{...newShift,id:Date.now()}]}); setNewShift({day:"",time:"",note:""}); };
  return (
    <div style={{ maxWidth:760, margin:"0 auto", padding:"24px 20px 60px" }}>
      <Card>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
          <CardTitle>{MONTHS[month]} {year}</CardTitle>
          <div style={{ display:"flex", gap:6 }}>
            <Btn variant="ghost" onClick={()=>setCalDate(new Date(year,month-1,1))} style={{padding:"6px 12px"}}>‹</Btn>
            <Btn variant="ghost" onClick={()=>setCalDate(new Date(year,month+1,1))} style={{padding:"6px 12px"}}>›</Btn>
          </div>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:4, marginBottom:14 }}>
          {DAYS_SHORT.map(d=>(
            <div key={d} style={{ textAlign:"center", fontFamily:BODY, fontSize:10, fontWeight:600, color:C.textSoft, padding:"4px 0", letterSpacing:"0.05em" }}>{d}</div>
          ))}
          {cells.map((d,i)=>{
            if(!d) return <div key={`e${i}`}/>;
            const ds=`${year}-${String(month+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
            const isToday=ds===today, isSel=d===selectedDay;
            const hasEvents=!!(calEvents[ds]&&calEvents[ds].length>0);
            return (
              <div key={d} onClick={()=>setSelectedDay(d===selectedDay?null:d)} style={{
                aspectRatio:"1", display:"flex", flexDirection:"column",
                alignItems:"center", justifyContent:"center",
                borderRadius:8, fontSize:12, fontFamily:BODY, position:"relative",
                background:isSel?C.accent:isToday?C.vanilla:hasEvents?C.accentLight:"transparent",
                color:isSel?"#fff":C.text,
                border:`1px solid ${isSel?C.accent:isToday?C.borderMid:C.border}`,
                fontWeight:isToday||isSel?700:400, cursor:"pointer", transition:"all 0.15s",
              }}>
                {d}
                {hasEvents&&!isSel&&<div style={{width:4,height:4,borderRadius:"50%",background:C.accent,position:"absolute",bottom:3}}/>}
              </div>
            );
          })}
        </div>
        {selectedStr&&(
          <div style={{ borderTop:`1px solid ${C.border}`, paddingTop:14 }}>
            <div style={{ fontFamily:BODY, fontSize:12, fontWeight:600, color:C.text, marginBottom:10 }}>
              {new Date(selectedStr+"T12:00:00").toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"})}
            </div>
            {selectedEvents.length===0&&<div style={{fontFamily:BODY,fontSize:12,color:C.textSoft,marginBottom:10}}>Nothing scheduled — add something below.</div>}
            {selectedEvents.map(e=>(
              <div key={e.id} style={{display:"flex",alignItems:"flex-start",gap:10,padding:"9px 12px",borderRadius:8,marginBottom:6,background:C.bg,border:`1px solid ${C.border}`}}>
                <div style={{flex:1}}>
                  <div style={{fontFamily:BODY,fontSize:13,fontWeight:600,color:C.text}}>{e.title}</div>
                  {e.time&&<div style={{fontFamily:BODY,fontSize:11,color:C.accent,marginTop:1}}>⏰ {e.time}</div>}
                  {e.note&&<div style={{fontFamily:BODY,fontSize:11,color:C.textSoft,marginTop:2}}>{e.note}</div>}
                </div>
                <span onClick={()=>removeEvent(selectedStr,e.id)} style={{cursor:"pointer",color:C.textSoft,fontSize:16}}>×</span>
              </div>
            ))}
            <div style={{display:"flex",flexDirection:"column",gap:8,marginTop:8}}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 100px",gap:8}}>
                <input style={inp} placeholder="Event or appointment" value={newEvent.title} onChange={e=>setNewEvent({...newEvent,title:e.target.value})} onKeyDown={e=>e.key==="Enter"&&addEvent()}/>
                <input style={inp} placeholder="Time" value={newEvent.time} onChange={e=>setNewEvent({...newEvent,time:e.target.value})}/>
              </div>
              <div style={{display:"flex",gap:8}}>
                <input style={inp} placeholder="Note (optional)" value={newEvent.note} onChange={e=>setNewEvent({...newEvent,note:e.target.value})}/>
                <Btn onClick={addEvent}>Add</Btn>
              </div>
            </div>
          </div>
        )}
      </Card>
      <Card>
        <CardTitle icon="💳">Bills Due</CardTitle>
        {bills.length===0&&<div style={{fontFamily:BODY,color:C.textSoft,fontSize:13,marginBottom:10}}>No bills added yet.</div>}
        {bills.map(b=>(
          <div key={b.id} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 12px",borderRadius:8,marginBottom:4,background:b.paid?C.accentLight:C.missedBg,border:`1px solid ${C.border}`}}>
            <Checkbox checked={b.paid} onChange={()=>update("planning",{...state.planning,bills:bills.map(x=>x.id===b.id?{...x,paid:!x.paid}:x)})}/>
            <div style={{flex:1}}>
              <div style={{fontFamily:BODY,fontSize:14,textDecoration:b.paid?"line-through":"none",color:b.paid?C.textSoft:C.text}}>{b.name}</div>
              <div style={{fontFamily:BODY,fontSize:11,color:C.textSoft}}>Due: {b.due}{b.amount&&` · $${b.amount}`}</div>
            </div>
            {!b.paid&&<MissedBadge label="unpaid"/>}
            <span onClick={()=>update("planning",{...state.planning,bills:bills.filter(x=>x.id!==b.id)})} style={{cursor:"pointer",color:C.textSoft}}>×</span>
          </div>
        ))}
        <Divider/>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 70px auto",gap:8}}>
          <input style={inp} placeholder="Bill name" value={newBill.name} onChange={e=>setNewBill({...newBill,name:e.target.value})}/>
          <input style={inp} type="date" value={newBill.due} onChange={e=>setNewBill({...newBill,due:e.target.value})}/>
          <input style={inp} placeholder="$" value={newBill.amount} onChange={e=>setNewBill({...newBill,amount:e.target.value})}/>
          <Btn onClick={addBill}>Add</Btn>
        </div>
      </Card>
      <Card>
        <CardTitle icon="💇🏽‍♀️">Work Schedule</CardTitle>
        {shifts.length===0&&<div style={{fontFamily:BODY,color:C.textSoft,fontSize:13,marginBottom:10}}>No shifts added yet.</div>}
        {shifts.map(s=>(
          <div key={s.id} style={{display:"flex",justifyContent:"space-between",padding:"9px 12px",borderRadius:8,marginBottom:4,background:C.bg,border:`1px solid ${C.border}`}}>
            <div>
              <div style={{fontFamily:BODY,fontSize:14,fontWeight:600,color:C.text}}>{s.day}</div>
              <div style={{fontFamily:BODY,fontSize:12,color:C.textSoft}}>{s.time}{s.note&&` · ${s.note}`}</div>
            </div>
            <span onClick={()=>update("planning",{...state.planning,workSchedule:shifts.filter(x=>x.id!==s.id)})} style={{cursor:"pointer",color:C.textSoft}}>×</span>
          </div>
        ))}
        <Divider/>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr auto",gap:8}}>
          <input style={inp} placeholder="Day" value={newShift.day} onChange={e=>setNewShift({...newShift,day:e.target.value})}/>
          <input style={inp} placeholder="Time" value={newShift.time} onChange={e=>setNewShift({...newShift,time:e.target.value})}/>
          <input style={inp} placeholder="Note" value={newShift.note} onChange={e=>setNewShift({...newShift,note:e.target.value})}/>
          <Btn onClick={addShift}>Add</Btn>
        </div>
      </Card>
      <Card>
        <CardTitle>Week Notes</CardTitle>
        <textarea style={{...ta,minHeight:80}} placeholder="Anything important this week…"
          value={state.planning.weekNotes||""} onChange={e=>update("planning",{...state.planning,weekNotes:e.target.value})}/>
      </Card>
    </div>
  );
}

function McatTab({ state, update }) {
  const today=localDateStr();
  const dayData=state.days[today]||freshDay();
  const mcat=dayData.mcat||{done:false,questions:0,subject:"",chapter:"",notes:""};
  const scores=state.mcatScores||[];
  const [newScore,setNewScore]=useState({date:today,score:"",subject:"",notes:""});
  const studyMap={1:"7:30–9 AM",2:"1–3 PM",3:"7:30–9 AM",4:"1–3 PM",5:"7:30–9 AM"};
  const todaySchedule=studyMap[new Date().getDay()];
  const pct=Math.min(100,((mcat.questions||0)/40)*100);
  const updateMcat=(key,val)=>update("days",{...state.days,[today]:{...dayData,mcat:{...mcat,[key]:val}}});
  const addScore=()=>{ if(!newScore.score) return; update("mcatScores",[...scores,{...newScore,id:Date.now()}]); setNewScore({date:today,score:"",subject:"",notes:""}); };
  return (
    <div style={{maxWidth:760,margin:"0 auto",padding:"24px 20px 60px"}}>
      <McatBanner streak={state.mcatStreak}/>
      <Card accent={!!todaySchedule}>
        <CardTitle icon="📖">Today's Session</CardTitle>
        {todaySchedule
          ?<div style={{fontFamily:BODY,fontSize:12,background:C.accentLight,color:C.text,borderRadius:20,padding:"4px 12px",display:"inline-block",marginBottom:14,border:`1px solid ${C.accent}`}}>📅 {todaySchedule}</div>
          :<div style={{fontFamily:BODY,fontSize:12,color:C.textSoft,marginBottom:14}}>Rest day — no study required today.</div>}
        <div style={{fontFamily:BODY,fontSize:10,color:C.textSoft,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:4}}>Questions done</div>
        <input style={inp} type="number" min="0" max="40" placeholder="0" value={mcat.questions||""} onChange={e=>updateMcat("questions",Number(e.target.value))}/>
        <div style={{height:4,borderRadius:2,background:C.border,overflow:"hidden",marginTop:8}}>
          <div style={{height:"100%",width:`${pct}%`,background:`linear-gradient(90deg,${C.accentDark},${C.accent})`,borderRadius:2,transition:"width 0.4s"}}/>
        </div>
        <div style={{fontFamily:BODY,fontSize:11,color:C.textSoft,marginTop:4,marginBottom:14}}>{mcat.questions||0} / 40</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
          <div>
            <div style={{fontFamily:BODY,fontSize:10,color:C.textSoft,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:4}}>Subject</div>
            <input style={inp} placeholder="e.g. Biology" value={mcat.subject||""} onChange={e=>updateMcat("subject",e.target.value)}/>
          </div>
          <div>
            <div style={{fontFamily:BODY,fontSize:10,color:C.textSoft,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:4}}>Chapter</div>
            <input style={inp} placeholder="e.g. Chapter 4" value={mcat.chapter||""} onChange={e=>updateMcat("chapter",e.target.value)}/>
          </div>
        </div>
        <textarea style={{...ta,minHeight:70}} placeholder="Session notes — what clicked, what needs review…" value={mcat.notes||""} onChange={e=>updateMcat("notes",e.target.value)}/>
        <div style={{marginTop:12}}>
          <RoutineRow label="Mark session complete" done={mcat.done} missed={false}
            onChange={()=>{ updateMcat("done",!mcat.done); if(!mcat.done) update("mcatStreak",(state.mcatStreak||0)+1); }}/>
        </div>
      </Card>
      <Card>
        <CardTitle>Weekly Schedule</CardTitle>
        {[{day:"Monday",time:"7:30–9 AM",dow:1},{day:"Tuesday",time:"1–3 PM",dow:2},{day:"Wednesday",time:"7:30–9 AM",dow:3},{day:"Thursday",time:"1–3 PM",dow:4},{day:"Friday",time:"7:30–9 AM",dow:5}].map(({day,time,dow})=>{
          const isToday=new Date().getDay()===dow;
          return (
            <div key={day} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 12px",borderRadius:8,marginBottom:4,background:isToday?C.accentLight:C.bg,border:`1px solid ${isToday?C.accent:C.border}`}}>
              <span style={{fontFamily:BODY,fontSize:14,fontWeight:isToday?600:400,color:C.text}}>{day}</span>
              <span style={{fontFamily:BODY,fontSize:12,color:C.textSoft}}>{time}</span>
              {isToday&&<span style={{fontFamily:BODY,fontSize:10,background:C.accent,color:"#fff",padding:"2px 8px",borderRadius:20}}>Today</span>}
            </div>
          );
        })}
      </Card>
      <Card>
        <CardTitle icon="📊">Practice Test Scores</CardTitle>
        {scores.length===0&&<div style={{fontFamily:BODY,color:C.textSoft,fontSize:13,marginBottom:12}}>No scores logged yet. Keep going!</div>}
        {scores.map(s=>(
          <div key={s.id} style={{display:"flex",gap:14,padding:"10px 12px",borderRadius:8,marginBottom:6,background:C.bg,border:`1px solid ${C.border}`}}>
            <div style={{fontFamily:DISPLAY,fontSize:28,fontWeight:600,color:C.accent,minWidth:48}}>{s.score}</div>
            <div>
              <div style={{fontFamily:BODY,fontSize:13,fontWeight:600,color:C.text}}>{s.subject||"Full Practice Test"}</div>
              <div style={{fontFamily:BODY,fontSize:11,color:C.textSoft}}>{s.date}{s.notes&&` · ${s.notes}`}</div>
            </div>
          </div>
        ))}
        <Divider/>
        <div style={{display:"grid",gridTemplateColumns:"90px 1fr auto",gap:8,marginBottom:8}}>
          <input style={inp} placeholder="Score" value={newScore.score} onChange={e=>setNewScore({...newScore,score:e.target.value})}/>
          <input style={inp} type="date" value={newScore.date} onChange={e=>setNewScore({...newScore,date:e.target.value})}/>
          <Btn onClick={addScore}>Log</Btn>
        </div>
        <input style={inp} placeholder="Subject / notes (optional)" value={newScore.subject} onChange={e=>setNewScore({...newScore,subject:e.target.value})}/>
      </Card>
    </div>
  );
}

function BusinessTab({ state, update }) {
  const weekStart=(() => { const d=new Date(); d.setDate(d.getDate()-d.getDay()); return localDateStr(d); })();
  const tiktok=state.tikTokWeek||{};
  const weekPosts=tiktok[weekStart]||[false,false,false,false,false,false,false];
  const postCount=weekPosts.filter(Boolean).length;
  const projects=state.projects||[];
  const [newProject,setNewProject]=useState("");
  const togglePost=i=>{ const u=[...weekPosts]; u[i]=!u[i]; update("tikTokWeek",{...tiktok,[weekStart]:u}); };
  const addProject=()=>{ if(!newProject.trim()) return; update("projects",[...projects,{id:Date.now(),title:newProject.trim(),done:false}]); setNewProject(""); };
  return (
    <div style={{maxWidth:760,margin:"0 auto",padding:"24px 20px 60px"}}>
      <div style={{background:`linear-gradient(135deg, #AB9E95 0%, #8A7D74 100%)`,borderRadius:16,padding:"22px",marginBottom:14}}>
        <div className="shimmer-brand" style={{fontFamily:DISPLAY, fontSize:32, fontWeight:600, letterSpacing:"0.04em"}}>byannastasia</div>
      </div>
      <Card>
        <CardTitle icon="🎵">TikTok — Post Daily</CardTitle>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14}}>
          <span style={{fontFamily:DISPLAY,fontSize:36,fontWeight:600,color:postCount===7?C.accent:C.text}}>{postCount}</span>
          <span style={{fontFamily:BODY,fontSize:14,color:C.textSoft}}>/ 7 this week</span>
          {postCount===7&&<span style={{fontFamily:BODY,fontSize:11,background:C.accent,color:"#fff",borderRadius:20,padding:"3px 10px"}}>🎉 Perfect week!</span>}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:6}}>
          {DAYS_SHORT.map((d,i)=>(
            <div key={d} onClick={()=>togglePost(i)} style={{padding:"10px 4px",borderRadius:10,textAlign:"center",cursor:"pointer",background:weekPosts[i]?C.accent:C.bg,border:`1px solid ${weekPosts[i]?C.accent:C.border}`,transition:"all 0.15s"}}>
              <div style={{fontFamily:BODY,fontSize:10,color:weekPosts[i]?"rgba(255,255,255,0.8)":C.textSoft}}>{d}</div>
              <div style={{fontSize:16,marginTop:4,color:weekPosts[i]?"#fff":C.textSoft}}>{weekPosts[i]?"✓":"+"}</div>
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <CardTitle icon="📋">Projects on the Radar</CardTitle>
        {projects.map(p=>(
          <RoutineRow key={p.id} label={p.title} done={p.done} missed={false}
            onChange={()=>update("projects",projects.map(x=>x.id===p.id?{...x,done:!x.done}:x))}/>
        ))}
        <Divider/>
        <div style={{display:"flex",gap:8}}>
          <input style={inp} placeholder="Add a project…" value={newProject} onChange={e=>setNewProject(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addProject()}/>
          <Btn onClick={addProject}>Add</Btn>
        </div>
      </Card>
    </div>
  );
}

function LifeTab({ state, update }) {
  const savings=state.savings||{goal:0,saved:0,notes:""};
  const income=state.incomeLog||[];
  const outings=state.outings||[];
  const [newIncome,setNewIncome]=useState({date:localDateStr(),amount:"",note:""});
  const [newOuting,setNewOuting]=useState({date:"",activity:"",notes:""});
  const savingsPct=savings.goal>0?(savings.saved/savings.goal)*100:0;
  return (
    <div style={{maxWidth:760,margin:"0 auto",padding:"24px 20px 60px"}}>
      <Card>
        <CardTitle icon="💰">Savings Goal</CardTitle>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
          <div>
            <div style={{fontFamily:BODY,fontSize:10,color:C.textSoft,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:4}}>Goal</div>
            <input style={inp} type="number" placeholder="$0" value={savings.goal||""} onChange={e=>update("savings",{...savings,goal:parseFloat(e.target.value)||0})}/>
          </div>
          <div>
            <div style={{fontFamily:BODY,fontSize:10,color:C.textSoft,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:4}}>Saved so far</div>
            <input style={inp} type="number" placeholder="$0" value={savings.saved||""} onChange={e=>update("savings",{...savings,saved:parseFloat(e.target.value)||0})}/>
          </div>
        </div>
        {savings.goal>0&&(<><ProgressBar pct={savingsPct}/><div style={{fontFamily:BODY,fontSize:12,color:C.textSoft,marginTop:6}}>${savings.saved?.toLocaleString()} of ${savings.goal?.toLocaleString()} — {Math.round(savingsPct)}% there</div></>)}
        <textarea style={{...ta,minHeight:60,marginTop:10}} placeholder="Savings notes, plan, motivation…" value={savings.notes||""} onChange={e=>update("savings",{...savings,notes:e.target.value})}/>
      </Card>
      <Card>
        <CardTitle icon="📈">Daily Income</CardTitle>
        <div style={{fontFamily:DISPLAY,fontSize:34,fontWeight:600,color:C.accent,marginBottom:2}}>${income.reduce((s,i)=>s+(parseFloat(i.amount)||0),0).toLocaleString()}</div>
        <div style={{fontFamily:BODY,fontSize:11,color:C.textSoft,marginBottom:14}}>Total logged</div>
        {income.slice(-5).reverse().map(i=>(
          <div key={i.id} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:`1px solid ${C.border}`,fontFamily:BODY,fontSize:13}}>
            <div><span style={{fontWeight:600,color:C.text}}>${parseFloat(i.amount).toLocaleString()}</span>{i.note&&<span style={{color:C.textSoft,marginLeft:8}}>{i.note}</span>}</div>
            <div style={{display:"flex",gap:12,alignItems:"center"}}>
              <span style={{fontSize:11,color:C.textSoft}}>{i.date}</span>
              <span onClick={()=>update("incomeLog",income.filter(x=>x.id!==i.id))} style={{cursor:"pointer",color:C.textSoft}}>×</span>
            </div>
          </div>
        ))}
        <Divider/>
        <div style={{display:"grid",gridTemplateColumns:"90px 1fr auto",gap:8}}>
          <input style={inp} type="number" placeholder="$" value={newIncome.amount} onChange={e=>setNewIncome({...newIncome,amount:e.target.value})}/>
          <input style={inp} placeholder="Note (optional)" value={newIncome.note} onChange={e=>setNewIncome({...newIncome,note:e.target.value})}/>
          <Btn onClick={()=>{ if(!newIncome.amount) return; update("incomeLog",[...income,{...newIncome,id:Date.now()}]); setNewIncome({date:localDateStr(),amount:"",note:""}); }}>Log</Btn>
        </div>
      </Card>
      <Card>
        <CardTitle icon="🌸">Mom Life — Monthly Outings</CardTitle>
        <div style={{fontFamily:BODY,fontSize:12,color:C.textSoft,marginBottom:12}}>Goal: 2 outings/month with Nalani · Best on Sundays</div>
        {outings.map(o=>(
          <div key={o.id} style={{padding:"10px 12px",borderRadius:8,background:o.done?C.accentLight:C.bg,border:`1px solid ${C.border}`,marginBottom:6}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <Checkbox checked={o.done} onChange={()=>update("outings",outings.map(x=>x.id===o.id?{...x,done:!x.done}:x))}/>
              <div style={{flex:1}}>
                <div style={{fontFamily:BODY,fontSize:14,fontWeight:600,color:C.text,textDecoration:o.done?"line-through":"none"}}>{o.activity}</div>
                {o.date&&<div style={{fontFamily:BODY,fontSize:11,color:C.textSoft}}>{o.date}</div>}
              </div>
            </div>
            {o.notes&&<div style={{fontFamily:BODY,fontSize:12,color:C.textSoft,marginTop:6,marginLeft:30}}>{o.notes}</div>}
          </div>
        ))}
        <Divider/>
        <div style={{display:"grid",gridTemplateColumns:"1fr 130px auto",gap:8,marginBottom:8}}>
          <input style={inp} placeholder="Activity / outing idea" value={newOuting.activity} onChange={e=>setNewOuting({...newOuting,activity:e.target.value})}/>
          <input style={inp} type="date" value={newOuting.date} onChange={e=>setNewOuting({...newOuting,date:e.target.value})}/>
          <Btn onClick={()=>{ if(!newOuting.activity) return; update("outings",[...outings,{...newOuting,id:Date.now(),done:false}]); setNewOuting({date:"",activity:"",notes:""}); }}>Add</Btn>
        </div>
        <input style={inp} placeholder="Notes (optional)" value={newOuting.notes} onChange={e=>setNewOuting({...newOuting,notes:e.target.value})}/>
      </Card>
    </div>
  );
}

function NotesTab({ state, update }) {
  const [newNote,setNewNote]=useState({title:"",body:""});
  const notes=state.notes||[];
  const today=localDateStr();
  const isSunday=new Date().getDay()===0;
  const thisWeek=(() => { const d=new Date(); d.setDate(d.getDate()-d.getDay()); return localDateStr(d); })();
  const review=(state.sundayReview||{})[thisWeek]||{wins:"",challenges:"",intentions:"",gratitude:""};
  const updateReview=(key,val)=>update("sundayReview",{...state.sundayReview,[thisWeek]:{...review,[key]:val}});
  return (
    <div style={{maxWidth:760,margin:"0 auto",padding:"24px 20px 60px"}}>
      <Card accent={isSunday}>
        <CardTitle icon="🌿">
          Sunday Review
          {isSunday&&<span style={{fontFamily:BODY,fontSize:10,background:C.accent,color:"#fff",borderRadius:20,padding:"2px 8px",marginLeft:4}}>Today</span>}
        </CardTitle>
        {[
          {key:"wins",label:"Wins this week",placeholder:"What went well?"},
          {key:"challenges",label:"Challenges",placeholder:"What was hard?"},
          {key:"intentions",label:"Intentions for next week",placeholder:"What do you want to focus on?"},
          {key:"gratitude",label:"Gratitude",placeholder:"What are you thankful for?"},
        ].map(({key,label,placeholder})=>(
          <div key={key} style={{marginBottom:14}}>
            <div style={{fontFamily:BODY,fontSize:10,fontWeight:600,color:C.textSoft,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:4}}>{label}</div>
            <textarea style={{...ta,minHeight:60}} placeholder={placeholder} value={review[key]||""} onChange={e=>updateReview(key,e.target.value)}/>
          </div>
        ))}
      </Card>
      <Card>
        <CardTitle icon="📝">Notes</CardTitle>
        <input style={{...inp,marginBottom:8}} placeholder="Title (optional)" value={newNote.title} onChange={e=>setNewNote({...newNote,title:e.target.value})}/>
        <textarea style={{...ta,minHeight:80}} placeholder="Write anything…" value={newNote.body} onChange={e=>setNewNote({...newNote,body:e.target.value})}/>
        <Btn style={{marginTop:10}} onClick={()=>{ if(!newNote.body.trim()) return; update("notes",[{id:Date.now(),date:today,...newNote},...notes]); setNewNote({title:"",body:""}); }}>Save Note</Btn>
      </Card>
      {notes.map(n=>(
        <Card key={n.id}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
            <div style={{fontFamily:BODY,fontWeight:600,fontSize:14,color:C.text}}>{n.title||"Note"}</div>
            <div style={{display:"flex",gap:12,alignItems:"center"}}>
              <span style={{fontFamily:BODY,fontSize:11,color:C.textSoft}}>{n.date}</span>
              <span onClick={()=>update("notes",notes.filter(x=>x.id!==n.id))} style={{cursor:"pointer",color:C.textSoft}}>×</span>
            </div>
          </div>
          <div style={{fontFamily:BODY,fontSize:13,color:C.text,whiteSpace:"pre-wrap",lineHeight:1.6}}>{n.body}</div>
        </Card>
      ))}
    </div>
  );
}

export default function App() {
  const [state, setState] = useState(() => initState(loadLocal()));
  const [tab, setTab]     = useState("Home");
  const update = useCallback((key, val) => {
    setState(prev => { const next={ ...prev,[key]:val }; saveLocal(next); return next; });
  }, []);
  return (
    <div style={{ fontFamily:BODY, background:C.bg, minHeight:"100vh", color:C.text }}>
      <style>{FONTS}</style>
      <Header state={state} />
      <Nav tab={tab} setTab={setTab} />
      {tab==="Home"     && <HomeTab     state={state} update={update} />}
      {tab==="Plan"     && <PlanTab     state={state} update={update} />}
      {tab==="MCAT"     && <McatTab     state={state} update={update} />}
      {tab==="Business" && <BusinessTab state={state} update={update} />}
      {tab==="Life"     && <LifeTab     state={state} update={update} />}
      {tab==="Notes"    && <NotesTab    state={state} update={update} />}
    </div>
  );
}
