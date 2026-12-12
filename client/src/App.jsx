import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import Estimator from './pages/Estimator';
import Awareness from './pages/Awareness';
import History from './pages/History';
import Auth from './pages/Auth';
import Admin from './pages/Admin';

function Shell({children}) { return <Layout/>; }
export default function App(){
 return <BrowserRouter><AuthProvider><Routes>
  <Route path="/login" element={<Auth/>}/><Route path="/register" element={<Auth mode="register"/>}/>
  <Route element={<Shell/>}>
   <Route path="/" element={<Dashboard/>}/>
   <Route path="/estimator" element={<Estimator/>}/>
   <Route path="/awareness" element={<Awareness/>}/>
   <Route path="/history" element={<ProtectedRoute><History/></ProtectedRoute>}/>
   <Route path="/admin" element={<ProtectedRoute admin><Admin/></ProtectedRoute>}/>
  </Route>
 </Routes></AuthProvider></BrowserRouter>;
}
