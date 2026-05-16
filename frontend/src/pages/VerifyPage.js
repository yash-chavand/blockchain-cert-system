import React,{useState,useEffect} from 'react';
import {useParams,useNavigate,Link} from 'react-router-dom';
import {certificateAPI} from '../utils/api';
import {QRCodeSVG} from 'qrcode.react';
import {Search,CheckCircle,XCircle,AlertTriangle,Shield,Download,Copy,ArrowLeft} from 'lucide-react';
import toast from 'react-hot-toast';
export default function VerifyPage(){
  const {certId}=useParams();const navigate=useNavigate();
  const [input,setInput]=useState(certId||'');const [result,setResult]=useState(null);const [loading,setLoading]=useState(false);
  useEffect(()=>{if(certId){setInput(certId);doVerify(certId);}},[certId]);// eslint-disable-line
  const doVerify=async(id)=>{
    const cid=(id||input).trim().toUpperCase();
    if(!cid){toast.error('Please enter a Certificate ID');return;}
    setLoading(true);setResult(null);
    try{const r=await certificateAPI.verify(cid);setResult(r.data);if(!certId)navigate(`/verify/${cid}`,{replace:true});}
    catch(err){setResult({valid:false,status:'ERROR',message:err.response?.data?.error||'Verification failed'});}
    finally{setLoading(false);}
  };
  const handleSubmit=e=>{e.preventDefault();doVerify();};
  const copy=t=>{navigator.clipboard.writeText(t);toast.success('Copied!');};
  const cert=result?.certificate;
  const statusCfg={
    VALID:{bg:'var(--green-bg)',border:'rgba(74,222,128,0.3)',Icon:CheckCircle,color:'var(--green)',title:'Certificate is Valid',sub:'Verified on Ethereum Blockchain'},
    NOT_FOUND:{bg:'var(--red-bg)',border:'rgba(248,113,113,0.3)',Icon:XCircle,color:'var(--red)',title:'Certificate Not Found',sub:'This ID does not exist in our records'},
    REVOKED:{bg:'rgba(250,204,21,0.1)',border:'rgba(250,204,21,0.3)',Icon:AlertTriangle,color:'var(--yellow)',title:'Certificate Revoked',sub:'This certificate has been invalidated'},
    INVALID:{bg:'var(--red-bg)',border:'rgba(248,113,113,0.3)',Icon:XCircle,color:'var(--red)',title:'Certificate Invalid',sub:'Data may have been tampered'},
    ERROR:{bg:'rgba(96,165,250,0.1)',border:'rgba(96,165,250,0.3)',Icon:AlertTriangle,color:'var(--blue)',title:'Error',sub:result?.message},
  };
  return(
    <div style={{minHeight:'100vh',background:'var(--bg-base)',paddingBottom:80}}>
      <nav style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'16px 40px',borderBottom:'1px solid var(--border)',background:'rgba(15,14,23,0.9)',backdropFilter:'blur(12px)',position:'sticky',top:0,zIndex:100}}>
        <Link to="/" style={{display:'flex',alignItems:'center',gap:10,textDecoration:'none'}}><div style={{width:32,height:32,borderRadius:8,background:'var(--gold)',display:'flex',alignItems:'center',justifyContent:'center'}}><Shield size={16} color="#0a0910"/></div><span style={{fontFamily:'var(--font-display)',fontWeight:800}}>CertChain</span></Link>
        <Link to="/" className="btn btn-ghost btn-sm"><ArrowLeft size={14}/>Home</Link>
      </nav>
      <div style={{maxWidth:800,margin:'0 auto',padding:'48px 24px 0'}}>
        <div style={{textAlign:'center',marginBottom:40}}>
          <div className="badge badge-gold" style={{marginBottom:16}}>Public Verification</div>
          <h1 style={{fontSize:'2rem',fontWeight:800,marginBottom:8}}>Verify Certificate</h1>
          <p style={{color:'var(--text-secondary)'}}>Enter a Certificate ID to verify authenticity on the blockchain</p>
        </div>
        <div className="card" style={{marginBottom:32}}>
          <form onSubmit={handleSubmit}>
            <div style={{display:'flex',gap:12}}>
              <div style={{position:'relative',flex:1}}><Search size={16} style={{position:'absolute',left:14,top:'50%',transform:'translateY(-50%)',color:'var(--text-muted)'}}/><input className="form-input" placeholder="Enter Certificate ID (e.g. CERT-2024-A1B2C3)" value={input} onChange={e=>setInput(e.target.value.toUpperCase())} style={{paddingLeft:44,fontFamily:'var(--font-mono)',fontSize:'0.9rem'}}/></div>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{minWidth:120}}>{loading?<span className="spinner"/>:<><Search size={16}/>Verify</>}</button>
            </div>
          </form>
        </div>
        {loading&&<div style={{textAlign:'center',padding:60,color:'var(--text-muted)'}}><div className="spinner spinner-lg" style={{margin:'0 auto 16px'}}/><p>Querying blockchain...</p></div>}
        {result&&!loading&&(
          <div className="fade-in">
            {(()=>{const c=statusCfg[result.status]||statusCfg.ERROR;return(<div style={{background:c.bg,border:`1px solid ${c.border}`,borderRadius:'var(--radius-lg)',padding:24,display:'flex',alignItems:'center',gap:16,marginBottom:24}}>
              <div style={{width:52,height:52,borderRadius:'50%',background:c.bg,border:`2px solid ${c.border}`,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}><c.Icon size={26} color={c.color}/></div>
              <div><div style={{fontSize:'1.15rem',fontWeight:700,fontFamily:'var(--font-display)',color:c.color}}>{c.title}</div><div style={{fontSize:'0.875rem',color:'var(--text-secondary)',marginTop:2}}>{c.sub}</div></div>
              {result.status==='VALID'&&<div style={{marginLeft:'auto',display:'flex',alignItems:'center',gap:6}}><span className="glow-dot green"/><span style={{fontSize:'0.75rem',color:'var(--green)',fontFamily:'var(--font-display)',fontWeight:600}}>AUTHENTIC</span></div>}
            </div>);})()}
            {cert&&(
              <div className="card" style={{marginBottom:24}}>
                <h2 style={{fontSize:'1rem',fontFamily:'var(--font-display)',marginBottom:24,paddingBottom:16,borderBottom:'1px solid var(--border)'}}>Certificate Details</h2>
                <div style={{display:'grid',gridTemplateColumns:'1fr 220px',gap:32,alignItems:'start'}}>
                  <div>
                    {[{l:'Certificate ID',v:cert.certificateId,mono:true,cp:true},{l:'Recipient Name',v:cert.recipientName},{l:'Course',v:cert.courseName},{l:'Grade',v:cert.grade||'N/A'},{l:'Issued By',v:cert.instituteName},{l:'Issue Date',v:new Date(cert.issueDate).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})}].map((item,i)=>(
                      <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'10px 0',borderBottom:'1px solid var(--border)'}}>
                        <span style={{fontSize:'0.75rem',color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.5px',fontFamily:'var(--font-display)',minWidth:120}}>{item.l}</span>
                        <div style={{display:'flex',alignItems:'center',gap:8}}>
                          <span style={{fontSize:'0.875rem',color:item.mono?'var(--gold)':'var(--text-primary)',fontFamily:item.mono?'var(--font-mono)':'inherit'}}>{item.v}</span>
                          {item.cp&&<button onClick={()=>copy(item.v)} style={{background:'none',border:'none',cursor:'pointer',color:'var(--text-muted)'}}><Copy size={12}/></button>}
                        </div>
                      </div>
                    ))}
                    <div style={{marginTop:12}}><div style={{fontSize:'0.75rem',color:'var(--text-muted)',textTransform:'uppercase',marginBottom:6,fontFamily:'var(--font-display)'}}>SHA-256 Hash</div><div className="hash-display" style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8}}><span style={{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{cert.dataHash}</span><button onClick={()=>copy(cert.dataHash)} style={{background:'none',border:'none',cursor:'pointer',color:'var(--text-muted)',flexShrink:0}}><Copy size={12}/></button></div></div>
                  </div>
                  <div style={{textAlign:'center'}}>
                    <div style={{background:'white',padding:16,borderRadius:'var(--radius-md)',display:'inline-block',marginBottom:12}}><QRCodeSVG value={`${window.location.origin}/verify/${cert.certificateId}`} size={150} level="H" fgColor="#0a0910"/></div>
                    <div style={{fontSize:'0.75rem',color:'var(--text-muted)',marginBottom:12}}>Scan to verify</div>
                    {cert.pdfUrl&&<a href={`http://localhost:5000${cert.pdfUrl}`} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm" style={{width:'100%',justifyContent:'center'}}><Download size={12}/>Download PDF</a>}
                  </div>
                </div>
              </div>
            )}
            {result.blockchain&&(
              <div className="card" style={{background:'var(--bg-deep)',borderColor:'var(--border-gold)'}}>
                <h3 style={{fontSize:'0.875rem',fontFamily:'var(--font-display)',color:'var(--gold)',marginBottom:16}}>Blockchain Verification</h3>
                <div className="grid-2" style={{marginBottom:result.blockchain.transactionHash?16:0}}>
                  {[{l:'Network Status',v:result.blockchain.connected?'Connected':'Offline',ok:result.blockchain.connected},{l:'On-Chain Record',v:result.blockchain.onChain?'Found':'Not Found',ok:result.blockchain.onChain},{l:'Chain Validity',v:result.blockchain.chainValid?'Valid':'Revoked',ok:result.blockchain.chainValid},{l:'Block Number',v:result.blockchain.blockNumber||'N/A',ok:true}].map((item,i)=>(
                    <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'8px 12px',background:'var(--bg-raised)',borderRadius:'var(--radius-sm)'}}>
                      <span style={{fontSize:'0.75rem',color:'var(--text-muted)'}}>{item.l}</span>
                      <span style={{fontSize:'0.8rem',fontWeight:600,color:item.ok?'var(--green)':'var(--red)',fontFamily:'var(--font-mono)'}}>{item.v}</span>
                    </div>
                  ))}
                </div>
                {result.blockchain.transactionHash&&<div><div style={{fontSize:'0.7rem',color:'var(--text-muted)',marginBottom:4}}>TRANSACTION HASH</div><div className="hash-display" style={{display:'flex',alignItems:'center',gap:8}}><span style={{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',flex:1}}>{result.blockchain.transactionHash}</span><button onClick={()=>copy(result.blockchain.transactionHash)} style={{background:'none',border:'none',cursor:'pointer',color:'var(--text-muted)',flexShrink:0}}><Copy size={12}/></button></div></div>}
              </div>
            )}
          </div>
        )}
        {!result&&!loading&&<div className="card" style={{textAlign:'center',padding:60,color:'var(--text-muted)',background:'var(--bg-raised)'}}><Shield size={48} style={{opacity:.2,margin:'0 auto 16px',display:'block'}}/><p style={{fontFamily:'var(--font-display)',color:'var(--text-secondary)',marginBottom:8}}>Enter a certificate ID above to verify</p><p style={{fontSize:'0.8rem'}}>All certificates are verified against the Ethereum blockchain</p></div>}
      </div>
    </div>
  );
}
