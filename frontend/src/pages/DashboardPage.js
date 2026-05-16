import React,{useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {certificateAPI,adminAPI} from '../utils/api';
import {useAuth} from '../context/AuthContext';
import {Award,CheckCircle,XCircle,Clock,PlusSquare,Search,ArrowRight,Zap} from 'lucide-react';
export default function DashboardPage(){
  const {user,isAdmin}=useAuth();
  const [stats,setStats]=useState(null);const [recent,setRecent]=useState([]);const [chain,setChain]=useState(null);const [loading,setLoading]=useState(true);
  useEffect(()=>{(async()=>{try{const r=await certificateAPI.getStats();setStats(r.data.stats);setRecent(r.data.recent);if(isAdmin()){try{const c=await adminAPI.blockchainStatus();setChain(c.data);}catch(e){}}}catch(e){}finally{setLoading(false);}})();},[isAdmin]);
  if(loading)return <div style={{display:'flex',justifyContent:'center',paddingTop:80}}><div className="spinner spinner-lg"/></div>;
  const cards=[{label:'Total Issued',value:stats?.total??0,icon:Award,color:'var(--gold)',bg:'var(--gold-glow)'},{label:'Active',value:stats?.active??0,icon:CheckCircle,color:'var(--green)',bg:'var(--green-bg)'},{label:'Revoked',value:stats?.revoked??0,icon:XCircle,color:'var(--red)',bg:'var(--red-bg)'},{label:'Expired',value:stats?.expired??0,icon:Clock,color:'var(--blue)',bg:'var(--blue-bg)'}];
  return(
    <div>
      <div style={{marginBottom:32}}><h1 style={{fontSize:'1.75rem',fontWeight:800,marginBottom:6}}>Dashboard</h1><p style={{color:'var(--text-secondary)'}}>Welcome back, <strong style={{color:'var(--gold)'}}>{user?.name}</strong>{user?.instituteName&&` — ${user.instituteName}`}</p></div>
      <div className="grid-4" style={{marginBottom:32}}>
        {cards.map((s,i)=>(
          <div key={i} className="card" style={{display:'flex',alignItems:'center',gap:16}}>
            <div style={{width:48,height:48,borderRadius:12,background:s.bg,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}><s.icon size={22} color={s.color}/></div>
            <div><div style={{fontSize:'1.75rem',fontWeight:800,fontFamily:'var(--font-mono)',color:s.color,lineHeight:1}}>{s.value}</div><div style={{fontSize:'0.8rem',color:'var(--text-muted)',marginTop:4}}>{s.label}</div></div>
          </div>
        ))}
      </div>
      {isAdmin()&&chain&&(
        <div className="card gold-border" style={{marginBottom:32}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:16}}>
            <div style={{display:'flex',alignItems:'center',gap:12}}><Zap size={20} color="var(--gold)"/><div><div style={{fontFamily:'var(--font-display)',fontWeight:700}}>Blockchain Status</div><div style={{fontSize:'0.75rem',color:'var(--text-muted)'}}>http://127.0.0.1:8545</div></div></div>
            <div style={{display:'flex',gap:24,alignItems:'center'}}>
              <div style={{display:'flex',alignItems:'center',gap:6}}><span className={`glow-dot ${chain.connected?'green':'red'}`}/><span style={{fontSize:'0.8rem',color:chain.connected?'var(--green)':'var(--red)',fontWeight:600}}>{chain.connected?'Connected':'Disconnected'}</span></div>
              <div><div style={{fontSize:'0.7rem',color:'var(--text-muted)'}}>ON-CHAIN</div><div style={{fontFamily:'var(--font-mono)',fontWeight:700,color:'var(--gold)'}}>{chain.totalCertificatesOnChain??'—'}</div></div>
            </div>
          </div>
        </div>
      )}
      <div style={{display:'grid',gridTemplateColumns:'1fr 300px',gap:24,alignItems:'start'}}>
        <div className="card">
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20}}><h2 style={{fontSize:'1rem',fontFamily:'var(--font-display)'}}>Recent Certificates</h2><Link to="/certificates" className="btn btn-ghost btn-sm">View All<ArrowRight size={12}/></Link></div>
          {recent.length===0?(<div className="empty-state"><Award size={40} style={{opacity:.2,margin:'0 auto 16px',display:'block'}}/><p>No certificates yet</p></div>):(
            <div style={{display:'flex',flexDirection:'column',gap:10}}>
              {recent.map(c=>(<div key={c._id} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 14px',background:'var(--bg-raised)',borderRadius:'var(--radius-sm)',border:'1px solid var(--border)'}}>
                <div><div style={{fontSize:'0.875rem',fontWeight:600}}>{c.recipientName}</div><div style={{fontSize:'0.75rem',color:'var(--text-muted)',marginTop:2}}>{c.courseName}·<span className="mono">{c.certificateId}</span></div></div>
                <span className={`badge ${c.status==='active'?'badge-success':'badge-danger'}`}>{c.status}</span>
              </div>))}
            </div>
          )}
        </div>
        <div style={{display:'flex',flexDirection:'column',gap:16}}>
          <div className="card"><h2 style={{fontSize:'1rem',fontFamily:'var(--font-display)',marginBottom:16}}>Quick Actions</h2>
            <div style={{display:'flex',flexDirection:'column',gap:10}}>
              <Link to="/issue" className="btn btn-primary" style={{justifyContent:'center'}}><PlusSquare size={16}/>Issue Certificate</Link>
              <Link to="/verify" className="btn btn-secondary" style={{justifyContent:'center'}}><Search size={16}/>Verify Certificate</Link>
              <Link to="/certificates" className="btn btn-ghost" style={{justifyContent:'center'}}><Award size={16}/>All Certificates</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
