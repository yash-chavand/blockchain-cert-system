import React,{useState} from 'react';
import {certificateAPI} from '../utils/api';
import {useAuth} from '../context/AuthContext';
import toast from 'react-hot-toast';
import {PlusSquare,CheckCircle,Copy,Download,ExternalLink} from 'lucide-react';
export default function IssuePage(){
  const {user}=useAuth();
  const blank={recipientName:'',recipientEmail:'',courseName:'',courseCode:'',grade:'',percentage:'',issueDate:new Date().toISOString().split('T')[0],expiryDate:'',instituteName:user?.instituteName||'',description:'',skills:''};
  const [form,setForm]=useState(blank);const [loading,setLoading]=useState(false);const [issued,setIssued]=useState(null);
  const ch=e=>setForm(f=>({...f,[e.target.name]:e.target.value}));
  const copy=t=>{navigator.clipboard.writeText(t);toast.success('Copied!');};
  const handleSubmit=async(e)=>{
    e.preventDefault();
    if(!form.recipientName||!form.courseName||!form.issueDate||!form.instituteName){toast.error('Please fill required fields');return;}
    setLoading(true);
    try{const r=await certificateAPI.issue({...form,percentage:form.percentage?Number(form.percentage):undefined,skills:form.skills?form.skills.split(',').map(s=>s.trim()).filter(Boolean):[]});setIssued(r.data.certificate);toast.success('Certificate issued!');}
    catch(err){toast.error(err.response?.data?.error||'Failed to issue certificate');}
    finally{setLoading(false);}
  };
  if(issued)return(
    <div style={{maxWidth:680,margin:'0 auto'}}>
      <div className="card gold-border fade-in" style={{textAlign:'center',padding:40}}>
        <div style={{width:72,height:72,borderRadius:'50%',background:'var(--green-bg)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 20px'}}><CheckCircle size={36} color="var(--green)"/></div>
        <h2 style={{fontSize:'1.5rem',marginBottom:8}}>Certificate Issued!</h2>
        <p style={{color:'var(--text-secondary)',marginBottom:32}}>Successfully recorded on the Ethereum blockchain</p>
        <div style={{background:'var(--bg-raised)',borderRadius:'var(--radius-md)',padding:24,textAlign:'left',marginBottom:24}}>
          {[{l:'Certificate ID',v:issued.certificateId,mono:true,cp:true},{l:'Recipient',v:issued.recipientName},{l:'Course',v:issued.courseName},{l:'Institute',v:issued.instituteName},{l:'Issue Date',v:new Date(issued.issueDate).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})},{l:'Data Hash',v:issued.dataHash,mono:true,cp:true,tr:true}].map((item,i)=>(
            <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'10px 0',borderBottom:i<5?'1px solid var(--border)':'none'}}>
              <span style={{fontSize:'0.75rem',color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.5px',fontFamily:'var(--font-display)'}}>{item.l}</span>
              <div style={{display:'flex',alignItems:'center',gap:8}}>
                <span style={{fontSize:item.mono?'0.75rem':'0.875rem',color:item.mono?'var(--gold)':'var(--text-primary)',fontFamily:item.mono?'var(--font-mono)':'inherit',maxWidth:260,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:item.tr?'nowrap':'normal'}}>{item.tr?`${issued.dataHash.slice(0,20)}...${issued.dataHash.slice(-8)}`:item.v}</span>
                {item.cp&&<button onClick={()=>copy(item.v)} style={{background:'none',border:'none',cursor:'pointer',color:'var(--text-muted)'}}><Copy size={12}/></button>}
              </div>
            </div>
          ))}
        </div>
        {issued.blockchainStatus==='confirmed'&&<div style={{background:'var(--green-bg)',border:'1px solid rgba(74,222,128,.2)',borderRadius:'var(--radius-sm)',padding:12,marginBottom:20,fontSize:'0.8rem',color:'var(--green)'}}>Confirmed on blockchain — Block #{issued.blockNumber}</div>}
        {issued.blockchainStatus==='failed'&&<div style={{background:'var(--red-bg)',border:'1px solid rgba(248,113,113,.2)',borderRadius:'var(--radius-sm)',padding:12,marginBottom:20,fontSize:'0.8rem',color:'var(--red)'}}>Stored in DB only — start Hardhat node for blockchain</div>}
        <div style={{display:'flex',gap:12,flexWrap:'wrap',justifyContent:'center'}}>
          {issued.pdfUrl&&<a href={`http://localhost:5000${issued.pdfUrl}`} target="_blank" rel="noreferrer" className="btn btn-primary"><Download size={14}/>Download PDF</a>}
          <a href={`/verify/${issued.certificateId}`} target="_blank" rel="noreferrer" className="btn btn-secondary"><ExternalLink size={14}/>Verify</a>
          <button onClick={()=>setIssued(null)} className="btn btn-ghost"><PlusSquare size={14}/>Issue Another</button>
        </div>
      </div>
    </div>
  );
  return(
    <div style={{maxWidth:760,margin:'0 auto'}}>
      <div style={{marginBottom:28}}><h1 style={{fontSize:'1.75rem',fontWeight:800,marginBottom:6}}>Issue Certificate</h1><p style={{color:'var(--text-secondary)'}}>Fill in details to issue a blockchain-verified certificate</p></div>
      <form onSubmit={handleSubmit}>
        <div className="card" style={{marginBottom:20}}>
          <h3 style={{fontSize:'0.875rem',fontFamily:'var(--font-display)',color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.8px',marginBottom:20}}>Recipient Information</h3>
          <div className="grid-2">
            <div className="form-group"><label className="form-label">Full Name *</label><input name="recipientName" className="form-input" placeholder="John Doe" value={form.recipientName} onChange={ch} required/></div>
            <div className="form-group"><label className="form-label">Email</label><input name="recipientEmail" type="email" className="form-input" placeholder="john@example.com" value={form.recipientEmail} onChange={ch}/></div>
          </div>
        </div>
        <div className="card" style={{marginBottom:20}}>
          <h3 style={{fontSize:'0.875rem',fontFamily:'var(--font-display)',color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.8px',marginBottom:20}}>Course Details</h3>
          <div className="grid-2" style={{marginBottom:16}}>
            <div className="form-group"><label className="form-label">Course Name *</label><input name="courseName" className="form-input" placeholder="Full Stack Development" value={form.courseName} onChange={ch} required/></div>
            <div className="form-group"><label className="form-label">Course Code</label><input name="courseCode" className="form-input" placeholder="CS-401" value={form.courseCode} onChange={ch}/></div>
          </div>
          <div className="grid-2">
            <div className="form-group"><label className="form-label">Grade</label>
              <select name="grade" className="form-select" value={form.grade} onChange={ch}>
                <option value="">Select Grade</option>
                {['A+','A','A-','B+','B','B-','C+','C','Pass','Distinction','Merit'].map(g=><option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label">Percentage</label><input name="percentage" type="number" min="0" max="100" className="form-input" placeholder="95" value={form.percentage} onChange={ch}/></div>
          </div>
          <div className="form-group" style={{marginTop:16}}><label className="form-label">Skills (comma-separated)</label><input name="skills" className="form-input" placeholder="React, Node.js, Blockchain" value={form.skills} onChange={ch}/></div>
        </div>
        <div className="card" style={{marginBottom:24}}>
          <h3 style={{fontSize:'0.875rem',fontFamily:'var(--font-display)',color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.8px',marginBottom:20}}>Issuance Details</h3>
          <div className="grid-2" style={{marginBottom:16}}>
            <div className="form-group"><label className="form-label">Institute Name *</label><input name="instituteName" className="form-input" placeholder="National Institute of Technology" value={form.instituteName} onChange={ch} required/></div>
            <div className="form-group"><label className="form-label">Issue Date *</label><input name="issueDate" type="date" className="form-input" value={form.issueDate} onChange={ch} required/></div>
          </div>
          <div className="form-group"><label className="form-label">Description</label><textarea name="description" className="form-textarea" placeholder="Brief description..." value={form.description} onChange={ch}/></div>
        </div>
        <div style={{display:'flex',gap:12}}>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>{loading?<><span className="spinner"/>Processing...</>:<><PlusSquare size={18}/>Issue on Blockchain</>}</button>
          <button type="button" className="btn btn-ghost btn-lg" onClick={()=>setForm(blank)}>Clear</button>
        </div>
      </form>
    </div>
  );
}
