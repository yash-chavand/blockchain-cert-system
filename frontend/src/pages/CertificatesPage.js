import React,{useEffect,useState,useCallback} from 'react';
import {certificateAPI} from '../utils/api';
import toast from 'react-hot-toast';
import {Search,Download,ExternalLink,XCircle,RefreshCw} from 'lucide-react';
export default function CertificatesPage(){
  const [certs,setCerts]=useState([]);const [loading,setLoading]=useState(true);const [search,setSearch]=useState('');const [statusFilter,setStatus]=useState('');const [pg,setPg]=useState({page:1,total:0,pages:1});const [modal,setModal]=useState(null);const [reason,setReason]=useState('');
  const fetch=useCallback(async(page=1)=>{setLoading(true);try{const r=await certificateAPI.getAll({page,limit:10,search,status:statusFilter});setCerts(r.data.certificates);setPg(r.data.pagination);}catch{toast.error('Failed to load');}finally{setLoading(false);};},[search,statusFilter]);
  useEffect(()=>{fetch(1);},[fetch]);
  const handleRevoke=async()=>{try{await certificateAPI.revoke(modal._id,reason);toast.success('Revoked');setModal(null);setReason('');fetch(pg.page);}catch(e){toast.error(e.response?.data?.error||'Failed');}};
  const sb=s=>{const m={active:'badge-success',revoked:'badge-danger',expired:'badge-warning'};return <span className={`badge ${m[s]||'badge-info'}`}>{s}</span>;};
  return(
    <div>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:28,flexWrap:'wrap',gap:16}}>
        <div><h1 style={{fontSize:'1.75rem',fontWeight:800,marginBottom:4}}>Certificates</h1><p style={{color:'var(--text-secondary)',fontSize:'0.875rem'}}>{pg.total} total certificates</p></div>
        <button onClick={()=>fetch(pg.page)} className="btn btn-ghost btn-sm"><RefreshCw size={14}/>Refresh</button>
      </div>
      <div style={{display:'flex',gap:12,marginBottom:24,flexWrap:'wrap'}}>
        <div style={{position:'relative',flex:1,minWidth:200}}><Search size={14} style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'var(--text-muted)'}}/><input className="form-input" placeholder="Search name, ID, course..." value={search} onChange={e=>setSearch(e.target.value)} style={{paddingLeft:36}}/></div>
        <select className="form-select" value={statusFilter} onChange={e=>setStatus(e.target.value)} style={{width:130}}><option value="">All Status</option><option value="active">Active</option><option value="revoked">Revoked</option><option value="expired">Expired</option></select>
      </div>
      <div className="table-wrapper">
        <table>
          <thead><tr><th>Certificate ID</th><th>Recipient</th><th>Course</th><th>Date</th><th>Status</th><th>Chain</th><th>Actions</th></tr></thead>
          <tbody>
            {loading?(<tr><td colSpan={7} style={{textAlign:'center',padding:40}}><div className="spinner"/></td></tr>):certs.length===0?(<tr><td colSpan={7} style={{textAlign:'center',padding:40,color:'var(--text-muted)'}}>No certificates found</td></tr>):certs.map(c=>(
              <tr key={c._id}>
                <td><span className="mono" style={{color:'var(--gold)',fontSize:'0.75rem'}}>{c.certificateId}</span></td>
                <td><div style={{fontWeight:500,color:'var(--text-primary)',fontSize:'0.875rem'}}>{c.recipientName}</div>{c.recipientEmail&&<div style={{fontSize:'0.75rem',color:'var(--text-muted)'}}>{c.recipientEmail}</div>}</td>
                <td style={{fontSize:'0.875rem'}}>{c.courseName}{c.grade&&<div style={{fontSize:'0.75rem',color:'var(--text-muted)'}}>Grade: {c.grade}</div>}</td>
                <td style={{fontSize:'0.8rem',color:'var(--text-muted)'}}>{new Date(c.issueDate).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'})}</td>
                <td>{sb(c.status)}</td>
                <td><span className={`badge ${c.blockchainStatus==='confirmed'?'badge-success':c.blockchainStatus==='failed'?'badge-danger':'badge-warning'}`} style={{fontSize:'0.65rem'}}>{c.blockchainStatus==='confirmed'?'On-chain':c.blockchainStatus==='failed'?'Failed':'Pending'}</span></td>
                <td><div style={{display:'flex',gap:6}}>
                  <a href={`/verify/${c.certificateId}`} target="_blank" rel="noreferrer"><button className="btn btn-ghost btn-sm" style={{padding:'4px 8px'}}><ExternalLink size={12}/></button></a>
                  {c.pdfUrl&&<a href={`http://localhost:5000${c.pdfUrl}`} target="_blank" rel="noreferrer"><button className="btn btn-ghost btn-sm" style={{padding:'4px 8px'}}><Download size={12}/></button></a>}
                  {c.status==='active'&&<button className="btn btn-danger btn-sm" style={{padding:'4px 8px'}} onClick={()=>setModal(c)}><XCircle size={12}/></button>}
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pg.pages>1&&<div style={{display:'flex',justifyContent:'center',gap:8,marginTop:24}}>{Array.from({length:pg.pages},(_,i)=>i+1).map(p=><button key={p} onClick={()=>fetch(p)} className={`btn btn-sm ${p===pg.page?'btn-primary':'btn-ghost'}`}>{p}</button>)}</div>}
      {modal&&<div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.7)',zIndex:1000,display:'flex',alignItems:'center',justifyContent:'center',padding:24}} onClick={()=>setModal(null)}>
        <div className="card" style={{maxWidth:440,width:'100%'}} onClick={e=>e.stopPropagation()}>
          <h2 style={{fontSize:'1.1rem',marginBottom:8}}>Revoke Certificate?</h2>
          <p style={{color:'var(--text-secondary)',fontSize:'0.875rem',marginBottom:16}}>Revoke <strong>{modal.certificateId}</strong> for <strong>{modal.recipientName}</strong>. This action also records on blockchain.</p>
          <div className="form-group" style={{marginBottom:20}}><label className="form-label">Reason</label><input className="form-input" placeholder="Reason for revocation..." value={reason} onChange={e=>setReason(e.target.value)}/></div>
          <div style={{display:'flex',gap:12,justifyContent:'flex-end'}}><button className="btn btn-ghost" onClick={()=>setModal(null)}>Cancel</button><button className="btn btn-danger" onClick={handleRevoke}><XCircle size={14}/>Revoke</button></div>
        </div>
      </div>}
    </div>
  );
}
