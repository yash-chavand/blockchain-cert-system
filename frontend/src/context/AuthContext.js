import React,{createContext,useContext,useState,useEffect} from 'react';
import axios from 'axios';
const AuthContext=createContext(null);
const API=process.env.REACT_APP_API_URL||'http://localhost:5000/api';
export const AuthProvider=({children})=>{
  const [user,setUser]=useState(null);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    const token=localStorage.getItem('token');
    if(token){
      axios.defaults.headers.common['Authorization']=`Bearer ${token}`;
      axios.get(`${API}/auth/me`).then(r=>setUser(r.data.user)).catch(()=>{localStorage.removeItem('token');delete axios.defaults.headers.common['Authorization']}).finally(()=>setLoading(false));
    }else setLoading(false);
  },[]);
  const login=async(email,password)=>{
    const r=await axios.post(`${API}/auth/login`,{email,password});
    localStorage.setItem('token',r.data.token);
    axios.defaults.headers.common['Authorization']=`Bearer ${r.data.token}`;
    setUser(r.data.user);return r.data.user;
  };
  const logout=()=>{localStorage.removeItem('token');delete axios.defaults.headers.common['Authorization'];setUser(null)};
  const isAdmin=()=>user?.role==='admin';
  const isInstitute=()=>user?.role==='admin'||user?.role==='institute';
  return <AuthContext.Provider value={{user,loading,login,logout,isAdmin,isInstitute}}>{children}</AuthContext.Provider>;
};
export const useAuth=()=>{const c=useContext(AuthContext);if(!c)throw new Error('useAuth must be inside AuthProvider');return c};
