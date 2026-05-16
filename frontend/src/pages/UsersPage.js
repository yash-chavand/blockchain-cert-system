import React,{useEffect,useState} from 'react';
import {adminAPI} from '../utils/api';
import toast from 'react-hot-toast';
import {Users,PlusSquare,Power,Crown,Building2,UserCircle} from 'lucide-react';
export default function UsersPage(){
  const [users,setUsers]=useState([]);const [loading,setLoading]=useState(true);const [modal,setModal]=useState(false);
  const [form,setForm]=useState({name:'',email:'',password:'',role:'institute',instituteName:''});
  const fetch=async()=>{setLoading(true);try{const r=await adminAPI.getUsers();setUsers(r.data.users);}catch{toast.error('Failed to load users');}finally{setLoading(false);};};
  useEffect(()=>{fetch();},[]);// eslint-disable-line
  const handleCreate=async(e)=>{e.preventDefault();try{await adminAPI.createUser(form);toast.success('User created');setModal(false);setForm({name:'',email:'',password:'',role:'institute',instituteName:''});fetch();}catch(err){toast.error(err.response?.data?.error||'Failed');}};
  const handleToggle=async(id)=>{try{const r=await adminAPI.toggleUser(id);toast.success(r.data.message);fetch();}catch{toast.error('Failed');}};
  const roleIcon=r=>{if(r==='admin')return <Crown size={12}/>;if(r==='institute')return <Building2 size={12}/>;return <UserCircle size={12}/>;};
  const roleColor=r=>{if(r==='admin')return 'badge-gold';if(r==='institute')return 'badge-info';return 'badge-warning';};
  return(
    <div>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:28}}>
        <div><h1 style={{fontSize:'1.75rem',fontWeight:800,marginBottom:4}}>Users</h1><p style={{color:'var(--text-secondary)',fontSize:'0.875rem'}}>Manage admin and institute accounts</p></div>
        <button onClick={()=>setModal(true)} className="btn btn-primary"><PlusSquare size={16}/>Create Account</button>
      </div>
      <div className="table-wrapper">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Institute</th><th>Last Login</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {loading?(<tr><td colSpan={7} style={{textAlign:'center',padding:40}}><div className="spinner"/></td></tr>):users.map(u=>(
              <tr key={u._id}>
                <td style={{fontWeight:500,color:'var(--text-primary)'}}>{u.name}</td>
                <td style={{fontSize:'0.8rem',fontFamily:'var(--font-mono)',color:'var(--text-secondary)'}}>{u.email}</td>
                <td><span className={`badge ${roleColor(u.role)}`}>{roleIcon(u.role)}{u.role}</span></td>
                <td style={{fontSize:'0.875rem',color:'var(--text-secondary)'}}>{u.instituteName||'—'}</td>
                <td style={{fontSize:'0.75rem',color:'var(--text-muted)'}}>{u.lastLogin?new Date(u.lastLogin).toLocaleDateString():'Never'}</td>
                <td><span className={`badge ${u.isActive?'badge-success':'badge-danger'}`}>{u.isActive?'Active':'Inactive'}</span></td>
                <td><button className={`btn btn-sm ${u.isActive?'btn-danger':'btn-secondary'}`} onClick={()=>handleToggle(u._id)} style={{gap:4}}><Power size={12}/>{u.isActive?'Deactivate':'Activate'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal&&(
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.75)',zIndex:1000,display:'flex',alignItems:'center',justifyContent:'center',padding:24}} onClick={()=>setModal(false)}>
          <div className="card" style={{maxWidth:480,width:'100%'}} onClick={e=>e.stopPropagation()}>
            <h2 style={{fontSize:'1.1rem',marginBottom:20,display:'flex',alignItems:'center',gap:8}}><Users size={18} color="var(--gold)"/>Create Account</h2>
            <form onSubmit={handleCreate} style={{display:'flex',flexDirection:'column',gap:16}}>
              <div className="grid-2">
                <div className="form-group"><label className="form-label">Full Name *</label><input className="form-input" placeholder="John Smith" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} required/></div>
                <div className="form-group"><label className="form-label">Role *</label>
                  <select className="form-select" value={form.role} onChange={e=>setForm(f=>({...f,role:e.target.value}))}>
                    <option value="institute">Institute</option><option value="admin">Admin</option><option value="user">User</option>
                  </select>
                </div>
              </div>
              <div className="form-group"><label className="form-label">Email *</label><input type="email" className="form-input" placeholder="user@example.com" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} required/></div>
              <div className="form-group"><label className="form-label">Password *</label><input type="password" className="form-input" placeholder="Min 6 characters" value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))} required minLength={6}/></div>
              {form.role==='institute'&&<div className="form-group"><label className="form-label">Institute Name</label><input className="form-input" placeholder="National Institute of Technology" value={form.instituteName} onChange={e=>setForm(f=>({...f,instituteName:e.target.value}))}/></div>}
              <div style={{display:'flex',gap:12,justifyContent:'flex-end',paddingTop:4}}>
                <button type="button" className="btn btn-ghost" onClick={()=>setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary"><PlusSquare size={14}/>Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
