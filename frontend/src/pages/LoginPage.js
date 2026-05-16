import React,{useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import toast from 'react-hot-toast';
import {Shield,Eye,EyeOff,LogIn} from 'lucide-react';
export default function LoginPage(){
  const {login}=useAuth();const navigate=useNavigate();
  const [email,setEmail]=useState('');const [password,setPassword]=useState('');
  const [showPwd,setShowPwd]=useState(false);const [loading,setLoading]=useState(false);
  const handleSubmit=async(e)=>{
    e.preventDefault();if(!email||!password){toast.error('Please fill all fields');return;}
    setLoading(true);
    try{await login(email,password);toast.success('Welcome back!');navigate('/dashboard');}
    catch(err){toast.error(err.response?.data?.error||'Login failed');}
    finally{setLoading(false);}
  };
  const fill=(role)=>{if(role==='admin'){setEmail('admin@certchain.com');setPassword('Admin@123');}else{setEmail('institute@certchain.com');setPassword('Institute@123');}};
  return(
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:'var(--bg-base)',padding:24}}>
      <div style={{width:'100%',maxWidth:420}}>
        <div style={{textAlign:'center',marginBottom:40}}>
          <div style={{width:56,height:56,borderRadius:14,background:'var(--gold)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 16px'}}><Shield size={28} color="#0a0910"/></div>
          <h1 style={{fontFamily:'var(--font-display)',fontSize:'1.75rem',fontWeight:800,marginBottom:4}}>Welcome back</h1>
          <p style={{color:'var(--text-secondary)',fontSize:'0.875rem'}}>Sign in to the institute portal</p>
        </div>
        <div className="card" style={{padding:32}}>
          <form onSubmit={handleSubmit} style={{display:'flex',flexDirection:'column',gap:20}}>
            <div className="form-group"><label className="form-label">Email Address</label><input type="email" className="form-input" placeholder="admin@certchain.com" value={email} onChange={e=>setEmail(e.target.value)}/></div>
            <div className="form-group"><label className="form-label">Password</label>
              <div style={{position:'relative'}}>
                <input type={showPwd?'text':'password'} className="form-input" placeholder="Enter password" value={password} onChange={e=>setPassword(e.target.value)} style={{paddingRight:44}}/>
                <button type="button" onClick={()=>setShowPwd(!showPwd)} style={{position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',color:'var(--text-muted)',cursor:'pointer'}}>{showPwd?<EyeOff size={16}/>:<Eye size={16}/>}</button>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{justifyContent:'center',width:'100%',padding:'12px'}} disabled={loading}>{loading?<span className="spinner"/>:<><LogIn size={16}/>Sign In</>}</button>
          </form>
          <div style={{marginTop:24,paddingTop:24,borderTop:'1px solid var(--border)'}}>
            <p style={{color:'var(--text-muted)',fontSize:'0.75rem',textAlign:'center',marginBottom:12,fontFamily:'var(--font-mono)'}}>DEMO CREDENTIALS</p>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
              <button onClick={()=>fill('admin')} className="btn btn-ghost btn-sm" style={{justifyContent:'center'}}>Admin</button>
              <button onClick={()=>fill('institute')} className="btn btn-ghost btn-sm" style={{justifyContent:'center'}}>Institute</button>
            </div>
          </div>
        </div>
        <p style={{textAlign:'center',marginTop:20,color:'var(--text-muted)',fontSize:'0.8rem'}}><Link to="/" style={{color:'var(--text-secondary)'}}>Back to home</Link>{' · '}<Link to="/verify" style={{color:'var(--text-secondary)'}}>Verify Certificate</Link></p>
      </div>
    </div>
  );
}
