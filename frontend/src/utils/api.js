import axios from 'axios';
const api=axios.create({baseURL:process.env.REACT_APP_API_URL||'http://localhost:5000/api'});
api.interceptors.request.use(c=>{const t=localStorage.getItem('token');if(t)c.headers.Authorization=`Bearer ${t}`;return c});
api.interceptors.response.use(r=>r,e=>{if(e.response?.status===401){localStorage.removeItem('token');window.location.href='/login'}return Promise.reject(e)});
export const certificateAPI={
  issue:(d)=>api.post('/certificates/issue',d),
  getAll:(p)=>api.get('/certificates',{params:p}),
  getById:(id)=>api.get(`/certificates/${id}`),
  verify:(certId)=>api.get(`/certificates/verify/${certId}`),
  revoke:(id,reason)=>api.patch(`/certificates/${id}/revoke`,{reason}),
  getStats:()=>api.get('/certificates/stats'),
};
export const authAPI={
  login:(e,p)=>api.post('/auth/login',{email:e,password:p}),
  register:(d)=>api.post('/auth/register',d),
  getProfile:()=>api.get('/auth/me'),
  changePassword:(d)=>api.patch('/auth/change-password',d),
};
export const adminAPI={
  getUsers:()=>api.get('/admin/users'),
  createUser:(d)=>api.post('/admin/users',d),
  toggleUser:(id)=>api.patch(`/admin/users/${id}/toggle`),
  blockchainStatus:()=>api.get('/admin/blockchain-status'),
};
export default api;
