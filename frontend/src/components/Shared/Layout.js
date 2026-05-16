import React,{useState} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import {useAuth} from '../../context/AuthContext';
import {LayoutDashboard,Award,PlusSquare,Search,Users,LogOut,Menu,X,ChevronRight,Shield} from 'lucide-react';

const nav=[
  {path:'/dashboard',label:'Dashboard',icon:LayoutDashboard,role:'institute'},
  {path:'/issue',label:'Issue Cert',icon:PlusSquare,role:'institute'},
  {path:'/certificates',label:'Certificates',icon:Award,role:'institute'},
  {path:'/verify',label:'Verify',icon:Search,role:'all'},
  {path:'/users',label:'Users',icon:Users,role:'admin'},
];

export default function Layout({children}){
  const {user,logout,isAdmin}=useAuth();
  const location=useLocation();
  const navigate=useNavigate();
  const [open,setOpen]=useState(false);
  const items=nav.filter(i=>i.role==='all'||(i.role==='admin'&&isAdmin())||(i.role==='institute'&&(user?.role==='admin'||user?.role==='institute')));

  const SidebarInner=()=>(
    <div style={{display:'flex',flexDirection:'column',height:'100%'}}>
      <div style={{padding:'24px 20px',borderBottom:'1px solid var(--border)'}}>
        <Link to="/" style={{display:'flex',alignItems:'center',gap:10,textDecoration:'none'}}>
          <div style={{width:36,height:36,borderRadius:10,background:'var(--gold)',display:'flex',alignItems:'center',justifyContent:'center'}}><Shield size={18} color="#0a0910"/></div>
          <div><div style={{fontFamily:'var(--font-display)',fontWeight:800,fontSize:'1rem',color:'var(--text-primary)',lineHeight:1}}>CertChain</div><div style={{fontSize:'0.65rem',color:'var(--text-muted)',letterSpacing:'1px',textTransform:'uppercase'}}>Blockchain Verified</div></div>
        </Link>
      </div>
      <nav style={{flex:1,padding:'16px 12px',display:'flex',flexDirection:'column',gap:4}}>
        {items.map(item=>{
          const active=location.pathname===item.path;
          return(<Link key={item.path} to={item.path} onClick={()=>setOpen(false)} style={{display:'flex',alignItems:'center',gap:10,padding:'10px 12px',borderRadius:'var(--radius-sm)',textDecoration:'none',background:active?'var(--gold-glow)':'transparent',color:active?'var(--gold)':'var(--text-secondary)',fontFamily:'var(--font-display)',fontWeight:600,fontSize:'0.875rem',borderLeft:active?'2px solid var(--gold)':'2px solid transparent'}}>
            <item.icon size={16}/>{item.label}{active&&<ChevronRight size={12} style={{marginLeft:'auto'}}/>}
          </Link>);
        })}
      </nav>
      <div style={{padding:'16px 12px',borderTop:'1px solid var(--border)'}}>
        <div style={{display:'flex',alignItems:'center',gap:10,padding:'10px 12px',marginBottom:8,background:'var(--bg-card)',borderRadius:'var(--radius-sm)'}}>
          <div style={{width:32,height:32,borderRadius:'50%',background:'var(--gold)',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'var(--font-display)',fontWeight:700,fontSize:'0.8rem',color:'#0a0910',flexShrink:0}}>{user?.name?.charAt(0).toUpperCase()}</div>
          <div style={{overflow:'hidden'}}><div style={{fontSize:'0.8rem',fontWeight:600,color:'var(--text-primary)',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{user?.name}</div><div style={{fontSize:'0.65rem',color:'var(--gold)',textTransform:'uppercase',fontFamily:'var(--font-display)'}}>{user?.role}</div></div>
        </div>
        <button onClick={()=>{logout();navigate('/')}} className="btn btn-ghost" style={{width:'100%',justifyContent:'center'}}><LogOut size={14}/>Sign Out</button>
      </div>
    </div>
  );

  return(
    <div style={{display:'flex',minHeight:'100vh'}}>
      <aside style={{width:240,flexShrink:0,background:'var(--bg-raised)',borderRight:'1px solid var(--border)',position:'fixed',top:0,left:0,height:'100vh',zIndex:100,display:'flex',flexDirection:'column'}}><SidebarInner/></aside>
      <div style={{width:240,flexShrink:0}}/>
      <main style={{flex:1,minWidth:0,display:'flex',flexDirection:'column'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'16px 20px',background:'var(--bg-raised)',borderBottom:'1px solid var(--border)',position:'sticky',top:0,zIndex:50}}>
          <div style={{fontFamily:'var(--font-display)',fontWeight:700,fontSize:'0.9rem'}}>{items.find(i=>i.path===location.pathname)?.label||'CertChain'}</div>
          <button onClick={()=>setOpen(!open)} style={{background:'none',border:'none',color:'var(--text-primary)',cursor:'pointer'}}>{open?<X size={20}/>:<Menu size={20}/>}</button>
        </div>
        {open&&<div style={{background:'var(--bg-raised)',borderBottom:'1px solid var(--border)'}}><SidebarInner/></div>}
        <div style={{flex:1,padding:'32px',overflowY:'auto'}} className="fade-in">{children}</div>
      </main>
    </div>
  );
}
