import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { BookOpen, Clock3, LogOut, Shield, UserRound, CheckCircle2, Circle, ChevronLeft, ChevronRight, Plus, Pencil, Trash2, History, LayoutDashboard } from 'lucide-react';
import api from './api';

function useAuth() {
  const [user,setUser] = useState(null), [loading,setLoading] = useState(true);
  useEffect(()=>{ if(localStorage.getItem('token')) api.get('/auth/me').then(r=>setUser(r.data.user)).catch(()=>{localStorage.removeItem('token');}).finally(()=>setLoading(false)); else setLoading(false); },[]);
  const login = data => { localStorage.setItem('token',data.token); setUser(data.user); };
  const logout = () => { localStorage.removeItem('token'); setUser(null); };
  return {user,loading,login,logout};
}
export default function App(){
  const auth=useAuth();
  if(auth.loading) return <div className="center-screen">Loading QuickTest…</div>;
  return <Routes>
    <Route path="/login" element={auth.user?<Navigate to="/"/>:<AuthPage mode="login" onAuth={auth.login}/>}/>
    <Route path="/register" element={auth.user?<Navigate to="/"/>:<AuthPage mode="register" onAuth={auth.login}/>}/>
    <Route path="/*" element={auth.user?<Shell auth={auth}/>:<Navigate to="/login"/>}/>
  </Routes>;
}
function AuthPage({mode,onAuth}){
  const nav=useNavigate(),[form,setForm]=useState({name:'',email:'',password:''}),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  const register=mode==='register';
  async function submit(e){e.preventDefault();setBusy(true);setError('');try{const r=await api.post(`/auth/${mode}`,form);onAuth(r.data);nav('/');}catch(err){setError(err.response?.data?.message||'Unable to continue.');}finally{setBusy(false);}}
  return <main className="auth-wrap"><div className="auth-card"><div className="brand-mark"><BookOpen size={24}/></div><p className="eyebrow">QUICKTEST PLATFORM</p><h1>{register?'Create your account':'Welcome back'}</h1><p className="muted">{register?'Create a student account to begin.':'Sign in to continue to your assessment.'}</p>
    <form onSubmit={submit} className="stack">{register&&<Field label="Full name"><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your name"/></Field>}<Field label="Email address"><input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></Field><Field label="Password"><input type="password" required minLength="8" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="At least 8 characters"/></Field>{error&&<div className="alert">{error}</div>}<button className="btn primary full" disabled={busy}>{busy?'Please wait…':register?'Create account':'Sign in'}</button></form>
    <p className="switch-auth">{register?'Already have an account?':'New to QuickTest?'} <Link to={register?'/login':'/register'}>{register?'Sign in':'Create account'}</Link></p></div></main>;
}
function Field({label,children}){return <label className="field"><span>{label}</span>{children}</label>}
function AdminHome(){return <div className="page-title"><p className="eyebrow">ADMINISTRATION</p><h1>Admin dashboard</h1><p className="muted">Manage the question bank used in student assessments.</p><div className="admin-shortcut"><div className="stat-icon"><Shield/></div><div><b>Question bank</b><p className="muted">Create, update, and remove test questions.</p></div><Link className="btn primary" to="/admin">Manage questions</Link></div></div>;}
function AdminPage(){
 const [questions,setQuestions]=useState([]),[form,setForm]=useState({text:'',options:['','','',''],correctAnswer:0,explanation:''}),[editing,setEditing]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function load(){const r=await api.get('/admin/questions/all');setQuestions(r.data.questions);}useEffect(()=>{load().catch(e=>setError(e.response?.data?.message||'Unable to load questions.'));},[]);
 function updateOption(i,v){setForm(f=>({...f,options:f.options.map((x,j)=>i===j?v:x)}));}
 function reset(){setForm({text:'',options:['','','',''],correctAnswer:0,explanation:''});setEditing(null);}
 async function save(e){e.preventDefault();setBusy(true);setError('');try{if(editing)await api.put(`/admin/questions/${editing}`,form);else await api.post('/admin/questions',form);reset();await load();}catch(e){setError(e.response?.data?.message||'Could not save question.');}finally{setBusy(false);}}
 function edit(q){setEditing(q._id);setForm({text:q.text,options:q.options,correctAnswer:q.correctAnswer,explanation:q.explanation||''});window.scrollTo({top:0,behavior:'smooth'});}
 async function remove(id){if(!confirm('Delete this question?'))return;try{await api.delete(`/admin/questions/${id}`);await load();}catch(e){setError(e.response?.data?.message||'Could not delete question.');}}
 return <><div className="page-title"><p className="eyebrow">ADMINISTRATION</p><h1>Question bank</h1><p className="muted">Build and maintain your MCQ library. Add at least 10 questions before students start.</p></div><div className="admin-layout"><form className="editor-card stack" onSubmit={save}><div className="editor-heading"><h2>{editing?'Edit question':'Add a question'}</h2>{editing&&<button type="button" className="text-link" onClick={reset}>Cancel edit</button>}</div><Field label="Question text"><textarea required maxLength="1000" value={form.text} onChange={e=>setForm({...form,text:e.target.value})} rows="3" placeholder="Enter your question…"/></Field><div className="option-editor"><b>Answer options</b>{form.options.map((o,i)=><div className="option-input" key={i}><span>{String.fromCharCode(65+i)}</span><input required value={o} onChange={e=>updateOption(i,e.target.value)} placeholder={`Option ${String.fromCharCode(65+i)}`}/><input aria-label={`Mark option ${i+1} as correct`} type="radio" name="correct" checked={form.correctAnswer===i} onChange={()=>setForm({...form,correctAnswer:i})}/></div>)}<small className="muted">Select the radio button beside the correct answer.</small></div><Field label="Explanation (optional)"><textarea value={form.explanation} onChange={e=>setForm({...form,explanation:e.target.value})} rows="2" placeholder="Explain the correct answer…"/></Field>{error&&<div className="alert">{error}</div>}<button className="btn primary full" disabled={busy}>{busy?'Saving…':editing?'Update question':'Add question'}</button></form><div className="question-list"><div className="list-heading"><h2>All questions</h2><span className="count-pill">{questions.length}</span></div>{questions.length===0?<div className="empty-state">No questions have been added yet.</div>:questions.map((q,i)=><div className="admin-question" key={q._id}><div className="admin-q-top"><span>QUESTION {i+1}</span><div><button className="icon-btn" onClick={()=>edit(q)} title="Edit"><Pencil size={16}/></button><button className="icon-btn danger" onClick={()=>remove(q._id)} title="Delete"><Trash2 size={16}/></button></div></div><b>{q.text}</b><p className="muted small-text">Correct: {String.fromCharCode(65+q.correctAnswer)} — {q.options[q.correctAnswer]}</p></div>)}</div></div></>;
}
function Shell({auth}){const nav=useNavigate(),admin=auth.user.role==='admin';return <div className="app-shell"><aside className="sidebar"><Link className="logo" to="/">QuickTest</Link><div className="side-label">WORKSPACE</div><Link className="nav-link" to="/">Dashboard</Link>{admin&&<Link className="nav-link" to="/admin">Question bank</Link>}<div className="side-bottom"><b>{auth.user.name}</b><button className="icon-btn" onClick={()=>{auth.logout();nav('/login')}}>Logout</button></div></aside><main className="main-area"><header className="topbar">QuickTest</header><div className="page-content"><Routes><Route path="/" element={<AdminHome/>}/><Route path="/admin" element={admin?<AdminPage/>:<Navigate to="/"/>}/><Route path="*" element={<Navigate to="/"/>}/></Routes></div></main></div>}
