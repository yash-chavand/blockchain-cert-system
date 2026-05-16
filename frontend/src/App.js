import React from 'react';
import {BrowserRouter,Routes,Route,Navigate} from 'react-router-dom';
import {Toaster} from 'react-hot-toast';
import {AuthProvider,useAuth} from './context/AuthContext';
import Layout from './components/Shared/Layout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import IssuePage from './pages/IssuePage';
import CertificatesPage from './pages/CertificatesPage';
import VerifyPage from './pages/VerifyPage';
import UsersPage from './pages/UsersPage';

const Protected=({children,role})=>{
  const {user,loading}=useAuth();
  if(loading)return <div style={{display:'flex',justifyContent:'center',alignItems:'center',height:'100vh'}}><div className="spinner spinner-lg"/></div>;
  if(!user)return <Navigate to="/login" replace/>;
  if(role==='institute'&&user.role==='user')return <Navigate to="/" replace/>;
  if(role==='admin'&&user.role!=='admin')return <Navigate to="/dashboard" replace/>;
  return children;
};

function AppRoutes(){
  const {user}=useAuth();
  return(
    <Routes>
      <Route path="/" element={<LandingPage/>}/>
      <Route path="/verify" element={<VerifyPage/>}/>
      <Route path="/verify/:certId" element={<VerifyPage/>}/>
      <Route path="/login" element={user?<Navigate to="/dashboard"/>:<LoginPage/>}/>
      <Route path="/dashboard" element={<Protected role="institute"><Layout><DashboardPage/></Layout></Protected>}/>
      <Route path="/issue" element={<Protected role="institute"><Layout><IssuePage/></Layout></Protected>}/>
      <Route path="/certificates" element={<Protected role="institute"><Layout><CertificatesPage/></Layout></Protected>}/>
      <Route path="/users" element={<Protected role="admin"><Layout><UsersPage/></Layout></Protected>}/>
      <Route path="*" element={<Navigate to="/" replace/>}/>
    </Routes>
  );
}

export default function App(){
  return(
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes/>
        <Toaster position="top-right" toastOptions={{style:{background:'#1c1b2e',color:'#f0eeff',border:'1px solid rgba(255,255,255,0.08)',fontFamily:"'Inter',sans-serif",fontSize:'0.875rem'},success:{iconTheme:{primary:'#4ade80',secondary:'#0a0910'}},error:{iconTheme:{primary:'#f87171',secondary:'#0a0910'}}}}/>
      </AuthProvider>
    </BrowserRouter>
  );
}
