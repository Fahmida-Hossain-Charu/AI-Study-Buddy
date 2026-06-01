"use client";

import React, { useEffect, useState, useRef } from "react";
import { useUser, SignOutButton } from "@clerk/nextjs";

type Tab =
  | "chat"
  | "flashcards"
  | "notes"
  | "quiz"
  | "timer"
  | "music"
  | "routine"
  | "exams";

export default function DashboardPage() {
  const { user } = useUser();
  const userId = user?.id || "guest";
  const firstName = user?.firstName || "Friend";

  const [tab, setTab] = useState<Tab>("chat");

  // CHAT
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const msgsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(`chat_${userId}`);
      if (raw) setMessages(JSON.parse(raw));
    } catch {}
  }, [userId]);

  useEffect(() => {
    try { localStorage.setItem(`chat_${userId}`, JSON.stringify(messages)); } catch {}
    if (msgsRef.current) msgsRef.current.scrollTop = msgsRef.current.scrollHeight;
  }, [messages, userId]);

  async function sendMessage() {
    if (!input.trim()) return;
    const text = input.trim();
    const userMsg = { id: Date.now(), role: "user", text };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text }) });
      const j = await res.json();
      const reply = j?.reply || j?.message || j?.output || "(no reply)";
      const aiMsg = { id: Date.now() + 1, role: "ai", text: reply };
      setMessages((m) => [...m, aiMsg]);
    } catch (e) {
      const errMsg = "(error contacting AI)";
      setMessages((m) => [...m, { id: Date.now(), role: "ai", text: errMsg }]);
    } finally {
      setLoading(false);
    }
  }

  function saveAsNote(text: string) {
    const key = `notes_${userId}`;
    try {
      const arr = JSON.parse(localStorage.getItem(key) || "[]");
      arr.unshift({ id: Date.now(), text, createdAt: new Date().toISOString() });
      localStorage.setItem(key, JSON.stringify(arr));
      alert("Saved as note");
    } catch {
      alert("Failed to save note");
    }
  }

  // Minimal implementations for other tabs (state and persistence)
  const [flashcards, setFlashcards] = useState<any[]>(() => { try { return JSON.parse(localStorage.getItem(`flashcards_${userId}`) || "[]"); } catch { return []; } });
  useEffect(()=>{ localStorage.setItem(`flashcards_${userId}`, JSON.stringify(flashcards)); }, [flashcards, userId]);

  const [notes, setNotes] = useState<any[]>(() => { try { return JSON.parse(localStorage.getItem(`notes_${userId}`) || "[]"); } catch { return []; } });
  useEffect(()=>{ localStorage.setItem(`notes_${userId}`, JSON.stringify(notes)); }, [notes, userId]);

  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);

  async function generateQuizFromChat() {
    const last5 = messages.slice(-5).map((m:any) => `${m.role}: ${m.text}`).join('\n');
    setLoading(true);
    try {
      const res = await fetch('/api/chat', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ message: `Generate a 5 question multiple choice quiz from the following chat messages:\n${last5}` }) });
      const j = await res.json();
      let qs: any[] = [];
      try { qs = JSON.parse(j.reply); } catch { qs = [{q: j.reply || 'Question', choices:['A','B','C','D'], answer:0}]; }
      setQuizQuestions(qs.slice(0,5)); setCurrentQ(0); setScore(0);
    } catch { alert('Failed to generate quiz'); } finally { setLoading(false); }
  }

  // Timer, music, routine, exams simplified for brevity
  const [timerMode, setTimerMode] = useState<'work'|'break'>('work');
  const [timeLeft, setTimeLeft] = useState(25*60);
  const timerRef = useRef<number|null>(null);
  useEffect(()=>{ setTimeLeft(timerMode==='work'?25*60:5*60); }, [timerMode]);
  function startTimer(){ if(timerRef.current) return; timerRef.current = window.setInterval(()=>{ setTimeLeft(t=>{ if(t<=1){ clearInterval(timerRef.current!); timerRef.current=null; alert('⏰ Time is up!'); return timerMode==='work'?5*60:25*60; } return t-1; }); },1000); }
  function pauseTimer(){ if(timerRef.current){ clearInterval(timerRef.current); timerRef.current=null; } }
  function resetTimer(){ pauseTimer(); setTimeLeft(timerMode==='work'?25*60:5*60); }

  const [musicUrl, setMusicUrl] = useState('https://www.youtube.com/embed/2Vv-BfVoq4g');
  const [classes, setClasses] = useState<any[]>(() => { try { return JSON.parse(localStorage.getItem(`classes_${userId}`) || "[]"); } catch { return []; } });
  useEffect(()=>{ localStorage.setItem(`classes_${userId}`, JSON.stringify(classes)); }, [classes, userId]);
  const [exams, setExams] = useState<any[]>(() => { try { return JSON.parse(localStorage.getItem(`exams_${userId}`) || "[]"); } catch { return []; } });
  useEffect(()=>{ localStorage.setItem(`exams_${userId}`, JSON.stringify(exams)); }, [exams, userId]);

  const tabButtons = [
    {k:'chat', t:'💬 Chat'}, {k:'flashcards', t:'📇 Flashcards'}, {k:'notes', t:'📓 Notes'}, {k:'quiz', t:'📝 Quiz'}, {k:'timer', t:'⏱️ Timer'}, {k:'music', t:'🎵 Music'}, {k:'routine', t:'📅 Routine'}, {k:'exams', t:'📆 Exams'}
  ] as const;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-purple-900 to-pink-950 text-white">
      <header className="fixed top-0 left-0 right-0 h-16 flex items-center justify-between px-6 bg-black/60 backdrop-blur-md z-40 text-white">
        <div className="font-bold">🎤 AI STUDY BUDDY — ARIRANG MODE</div>
        <div className="flex items-center gap-4">
          <div>Welcome, {firstName}!</div>
          <SignOutButton>
            <button className="ml-2 px-3 py-1 bg-white/10 rounded text-white">Sign Out</button>
          </SignOutButton>
        </div>
      </header>

      <aside className="fixed top-16 left-0 w-64 bottom-0 bg-black/60 backdrop-blur-md p-4 space-y-2 text-white">
        {tabButtons.map((b)=> (
          <button key={b.k} onClick={()=>setTab(b.k as Tab)} className={`w-full text-left px-3 py-2 rounded-md ${tab===b.k? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white':'text-white/90 hover:bg-white/5'}`}>
            <span className="text-white">{b.t}</span>
          </button>
        ))}
      </aside>

      <main className="ml-64 pt-20 p-6 text-white">
        {tab === 'chat' && (
          <section>
            <div ref={msgsRef} className="h-[60vh] overflow-auto p-4 space-y-4 bg-black/40 rounded mb-4">
              {messages.map((m:any)=> (
                <div key={m.id} className={`max-w-[70%] p-3 rounded-lg ${m.role==='user' ? 'ml-auto bg-gradient-to-r from-pink-600 to-rose-600 text-white' : 'mr-auto bg-gradient-to-r from-purple-600 to-indigo-600 text-white'}`}>
                  <div className="text-white">{m.text}</div>
                  {m.role==='ai' && <button onClick={()=>saveAsNote(m.text)} className="mt-2 text-xs underline text-pink-100">Save as Note</button>}
                </div>
              ))}
              {loading && <div className="text-white">🎤 Idol thinking...</div>}
            </div>
            <div className="flex gap-2">
              <input value={input} onChange={e=>setInput(e.target.value)} className="flex-1 bg-white/10 text-white placeholder-white/50 px-3 py-2 rounded" placeholder="Ask the idol..." />
              <button onClick={sendMessage} className="px-4 py-2 bg-gradient-to-r from-pink-600 to-purple-600 rounded text-white">Send</button>
            </div>
          </section>
        )}

        {tab === 'flashcards' && (
          <section>
            <FlashcardsPanel flashcards={flashcards} onAdd={(q:string,a:string)=>{ setFlashcards(s=>[{id:Date.now(),q,a,flipped:false},...s]); }} onDelete={(id:number)=>setFlashcards(s=>s.filter((x:any)=>x.id!==id))} />
          </section>
        )}

        {tab === 'notes' && (
          <section>
            <div className="mb-4 flex gap-2">
              <button onClick={()=>{ const data = localStorage.getItem(`notes_${userId}`) || '[]'; const blob = new Blob([data],{type:'application/json'}); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `notes_${userId}.json`; a.click(); URL.revokeObjectURL(url); }} className="px-3 py-2 bg-white/10 rounded text-white">Export JSON</button>
            </div>
            <div className="space-y-2">
              {notes.map((n:any)=> (
                <div key={n.id} className="p-3 bg-black/40 rounded flex justify-between">
                  <div>
                    <div className="text-sm text-white/80">{new Date(n.createdAt).toLocaleString()}</div>
                    <div className="text-white">{n.text}</div>
                  </div>
                  <div>
                    <button onClick={()=>{ setNotes(notes.filter((x:any)=>x.id!==n.id)); }} className="text-sm text-white">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'quiz' && (
          <section>
            <div className="mb-4 flex gap-2">
              <button onClick={generateQuizFromChat} className="px-3 py-2 bg-gradient-to-r from-pink-600 to-purple-600 rounded text-white">Generate Quiz from Chat</button>
            </div>
            <div>
              {quizQuestions.length === 0 ? <div className="text-white">No quiz. Generate one.</div> : (
                <div className="p-4 bg-black/40 rounded">
                  <div className="font-bold text-white">Question {currentQ+1}/{quizQuestions.length}</div>
                  <div className="my-3 text-white">{quizQuestions[currentQ].q}</div>
                  <div className="grid grid-cols-2 gap-2">
                    {quizQuestions[currentQ].choices.map((c:string, idx:number)=>(
                      <button key={idx} onClick={()=>{ const qobj = quizQuestions[currentQ]; if(idx===qobj.answer) setScore(s=>s+1); if(currentQ+1 < quizQuestions.length) setCurrentQ(c=>c+1); else alert(`Quiz complete — score ${score + (idx===qobj.answer?1:0)}/${quizQuestions.length}`); }} className="p-2 bg-white/10 rounded text-white">{c}</button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {tab === 'timer' && (
          <section>
            <div className="mb-4 flex items-center gap-2">
              <button onClick={()=>setTimerMode('work')} className={`px-3 py-2 rounded ${timerMode==='work'? 'bg-gradient-to-r from-pink-600 to-purple-600':''} text-white`}>25</button>
              <button onClick={()=>setTimerMode('break')} className={`px-3 py-2 rounded ${timerMode==='break'? 'bg-gradient-to-r from-pink-600 to-purple-600':''} text-white`}>5</button>
            </div>
            <div className="text-4xl mb-4 text-white">{String(Math.floor(timeLeft/60)).padStart(2,'0')}:{String(timeLeft%60).padStart(2,'0')}</div>
            <div className="flex gap-2">
              <button onClick={startTimer} className="px-3 py-2 bg-gradient-to-r from-pink-600 to-purple-600 rounded text-white">Start</button>
              <button onClick={pauseTimer} className="px-3 py-2 bg-white/10 rounded text-white">Pause</button>
              <button onClick={resetTimer} className="px-3 py-2 bg-white/10 rounded text-white">Reset</button>
            </div>
          </section>
        )}

        {tab === 'music' && (
          <section>
            <div className="mb-4 flex gap-2">
              <input placeholder="YouTube embed URL" className="bg-white/10 text-white px-3 py-2 rounded flex-1" value={musicUrl} onChange={e=>setMusicUrl(e.target.value)} />
            </div>
            <div className="w-full aspect-video">
              <iframe className="w-full h-full rounded" src={musicUrl} title="Music" allowFullScreen />
            </div>
          </section>
        )}

        {tab === 'routine' && (
          <section>
            <div className="mb-4 grid grid-cols-4 gap-2">
              <input id="day" placeholder="Day" className="bg-white/10 text-white px-2 py-1 rounded" />
              <input id="time" placeholder="Time" className="bg-white/10 text-white px-2 py-1 rounded" />
              <input id="subject" placeholder="Subject" className="bg-white/10 text-white px-2 py-1 rounded" />
              <input id="teacher" placeholder="Teacher" className="bg-white/10 text-white px-2 py-1 rounded" />
              <button onClick={()=>{ const day=(document.getElementById('day') as HTMLInputElement).value; const time=(document.getElementById('time') as HTMLInputElement).value; const subject=(document.getElementById('subject') as HTMLInputElement).value; const teacher=(document.getElementById('teacher') as HTMLInputElement).value; setClasses(c=>[{id:Date.now(),day,time,subject,teacher},...c]); }} className="px-3 py-2 bg-gradient-to-r from-pink-600 to-purple-600 rounded col-span-4 text-white">Add Class</button>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=> (
                <div key={d} className="p-2 bg-black/40 rounded text-white">
                  <div className="font-bold">{d}</div>
                  <div className="mt-2 space-y-1">
                    {classes.filter(c=>c.day===d).map(c=> (
                      <div key={c.id} className="p-1 bg-white/10 rounded flex justify-between text-white">
                        <div>
                          <div className="text-sm">{c.time}</div>
                          <div className="text-sm">{c.subject} — {c.teacher}</div>
                        </div>
                        <div><button onClick={()=>setClasses(classes.filter((x:any)=>x.id!==c.id))} className="text-white">Del</button></div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'exams' && (
          <section>
            <ExamForm onAdd={(e)=>setExams(s=>[...s,e])} />
            <div className="mt-4">
              {exams.sort((a,b)=> new Date(a.date+' '+a.time).getTime() - new Date(b.date+' '+b.time).getTime()).map(ex=> (
                <div key={ex.id} className="p-3 bg-black/40 rounded mb-2 flex justify-between text-white">
                  <div>
                    <div className="font-bold">{ex.subject}</div>
                    <div>{ex.date} {ex.time} • {ex.location}</div>
                    <div className="text-sm">Starts in {Math.max(0, Math.ceil((new Date(ex.date+' '+ex.time).getTime() - Date.now())/1000/60))} minutes</div>
                  </div>
                  <div>
                    <button onClick={()=>setExams(exams.filter((x:any)=>x.id!==ex.id))} className="text-white">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

      </main>
    </div>
  );
}

function FlashcardsPanel({flashcards, onAdd, onDelete}:{flashcards:any[], onAdd:(q:string,a:string)=>void, onDelete:(id:number)=>void}){
  const [q,setQ]=useState(''); const [a,setA]=useState('');
  return (
    <div>
      <div className="mb-4 flex gap-2">
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Question" className="bg-white/10 text-white px-3 py-2 rounded flex-1" />
        <input value={a} onChange={e=>setA(e.target.value)} placeholder="Answer" className="bg-white/10 text-white px-3 py-2 rounded flex-1" />
        <button onClick={()=>{ if(q&&a){ onAdd(q,a); setQ(''); setA(''); } }} className="px-4 py-2 bg-gradient-to-r from-pink-600 to-purple-600 rounded text-white">Create</button>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {flashcards.map(fc=> (
          <div key={fc.id} className="p-4 bg-black/40 rounded text-white">
            <div className="min-h-[80px] flex items-center justify-center">{fc.flipped? fc.a : fc.q}</div>
            <div className="mt-2 flex justify-between">
              <button onClick={()=>{ onDelete(fc.id); }} className="px-2 py-1 bg-white/10 rounded text-white">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ExamForm({onAdd}:{onAdd:(e:any)=>void}){
  const [subject,setSubject]=useState(''); const [date,setDate]=useState(''); const [time,setTime]=useState(''); const [loc,setLoc]=useState('');
  return (
    <div className="p-3 bg-black/40 rounded text-white">
      <div className="grid grid-cols-4 gap-2">
        <input placeholder="Subject" value={subject} onChange={e=>setSubject(e.target.value)} className="bg-white/10 text-white px-2 py-1 rounded" />
        <input type="date" value={date} onChange={e=>setDate(e.target.value)} className="bg-white/10 text-white px-2 py-1 rounded" />
        <input type="time" value={time} onChange={e=>setTime(e.target.value)} className="bg-white/10 text-white px-2 py-1 rounded" />
        <input placeholder="Location" value={loc} onChange={e=>setLoc(e.target.value)} className="bg-white/10 text-white px-2 py-1 rounded" />
      </div>
      <div className="mt-2">
        <button onClick={()=>{ if(!subject||!date||!time) return alert('Fill all fields'); onAdd({id:Date.now(),subject,date,time,location:loc}); setSubject(''); setDate(''); setTime(''); setLoc(''); }} className="px-3 py-2 bg-gradient-to-r from-pink-600 to-purple-600 rounded text-white">Add Exam</button>
      </div>
    </div>
  );
}
