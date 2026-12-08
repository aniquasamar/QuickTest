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
function Field({ label, children }) {
  return (
    <label className="field">
      {label}
      {children}
    </label>
  );
}

function Shell({auth}){const nav=useNavigate();return <div className="app-shell"><aside className="sidebar"><Link className="logo" to="/">QuickTest</Link><div className="side-label">WORKSPACE</div><Link className="nav-link" to="/">Dashboard</Link><div className="side-bottom"><b>{auth.user.name}</b><button className="icon-btn" onClick={()=>{auth.logout();nav('/login')}}>Logout</button></div></aside><main className="main-area"><header className="topbar">QuickTest</header><div className="page-content"><h1>Welcome to QuickTest</h1><p>Authentication is working.</p></div></main></div>}
