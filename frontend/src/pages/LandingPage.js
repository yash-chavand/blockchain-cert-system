import React from 'react';
import {Link} from 'react-router-dom';
import {Shield,Search,Lock,Zap,CheckCircle,Award,ArrowRight} from 'lucide-react';
export default function LandingPage(){
  const features=[
    {icon:Lock,title:'Immutable Storage',desc:'Hashes stored on Ethereum — impossible to alter.',color:'var(--gold)'},
    {icon:Shield,title:'Forgery Prevention',desc:'SHA-256 hashing detects any tampering instantly.',color:'var(--green)'},
    {icon:Zap,title:'Instant Verification',desc:'Verify in seconds using Certificate ID or QR code.',color:'var(--blue)'},
    {icon:Award,title:'PDF Certificates',desc:'Downloadable PDF certificates with QR codes.',color:'var(--gold)'},
    {icon:CheckCircle,title:'Role-Based Access',desc:'Separate admin and institute portals with JWT.',color:'var(--green)'},
    {icon:Search,title:'Public Verification',desc:'No login needed — anyone can verify authenticity.',color:'var(--blue)'},
  ];
  return(
    <div style={{minHeight:'100vh',background:'var(--bg-base)'}}>
      <nav style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'20px 48px',borderBottom:'1px solid var(--border)',position:'sticky',top:0,background:'rgba(15,14,23,0.9)',backdropFilter:'blur(12px)',zIndex:100}}>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <div style={{width:36,height:36,borderRadius:10,background:'var(--gold)',display:'flex',alignItems:'center',justifyContent:'center'}}><Shield size={18} color="#0a0910"/></div>
          <span style={{fontFamily:'var(--font-display)',fontWeight:800,fontSize:'1.1rem'}}>CertChain</span>
        </div>
        <div style={{display:'flex',gap:12}}>
          <Link to="/verify" className="btn btn-ghost btn-sm"><Search size={14}/>Verify</Link>
          <Link to="/login" className="btn btn-primary btn-sm">Login <ArrowRight size={14}/></Link>
        </div>
      </nav>
      <section style={{padding:'120px 48px 80px',textAlign:'center',maxWidth:900,margin:'0 auto'}}>
        <div className="badge badge-gold" style={{marginBottom:24}}>Powered by Ethereum Blockchain</div>
        <h1 style={{fontSize:'clamp(2.5rem,6vw,4rem)',fontWeight:800,lineHeight:1.1,marginBottom:24}}>Tamper-Proof Digital<br/><span style={{color:'var(--gold)'}}>Certificate Verification</span></h1>
        <p style={{fontSize:'1.1rem',color:'var(--text-secondary)',maxWidth:600,margin:'0 auto 40px',lineHeight:1.7}}>Issue, store, and verify academic certificates on the blockchain. Prevent forgery with SHA-256 hashing and immutable on-chain storage.</p>
        <div style={{display:'flex',gap:16,justifyContent:'center',flexWrap:'wrap'}}>
          <Link to="/verify" className="btn btn-primary btn-lg"><Search size={18}/>Verify a Certificate</Link>
          <Link to="/login" className="btn btn-secondary btn-lg">Institute Login<ArrowRight size={18}/></Link>
        </div>
      </section>
      <section style={{padding:'80px 48px',background:'var(--bg-raised)',borderTop:'1px solid var(--border)',borderBottom:'1px solid var(--border)'}}>
        <div style={{maxWidth:1100,margin:'0 auto'}}>
          <h2 style={{textAlign:'center',fontSize:'1.8rem',marginBottom:48}}>Why CertChain?</h2>
          <div className="grid-3">
            {features.map((f,i)=>(
              <div key={i} className="card" style={{textAlign:'center'}}>
                <div style={{width:48,height:48,borderRadius:12,background:`${f.color}15`,display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 16px'}}><f.icon size={22} color={f.color}/></div>
                <h3 style={{fontSize:'1rem',marginBottom:8}}>{f.title}</h3>
                <p style={{color:'var(--text-secondary)',fontSize:'0.875rem',lineHeight:1.6}}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section style={{padding:'80px 48px',background:'var(--bg-raised)',borderTop:'1px solid var(--border)',textAlign:'center'}}>
        <h2 style={{fontSize:'2rem',marginBottom:16}}>Ready to Get Started?</h2>
        <p style={{color:'var(--text-secondary)',marginBottom:40}}>Join the future of tamper-proof digital credentials</p>
        <div style={{display:'flex',gap:16,justifyContent:'center',flexWrap:'wrap'}}>
          <Link to="/verify" className="btn btn-primary btn-lg"><Search size={18}/>Verify Certificate</Link>
          <Link to="/login" className="btn btn-secondary btn-lg">Institute Portal<ArrowRight size={18}/></Link>
        </div>
      </section>
      <footer style={{padding:'32px 48px',borderTop:'1px solid var(--border)',textAlign:'center'}}>
        <p style={{color:'var(--text-muted)',fontSize:'0.8rem'}}>CertChain — Digital Certificate Verification System using Blockchain<br/><span style={{color:'var(--text-dim)'}}>Final Year Engineering Project | React + Node.js + Solidity + Ethereum</span></p>
      </footer>
    </div>
  );
}
