import { useEffect, useState } from 'react';
import { Download, Trash2, History as HistoryIcon, AlertCircle } from 'lucide-react';
import api from '../services/api';

const money = n => new Intl.NumberFormat('en-IN',{maximumFractionDigits:0}).format(n||0);
export default function History(){
 const [items,setItems]=useState([]),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 const load=()=>api.get('/estimates/mine').then(r=>setItems(r.data.estimates)).catch(e=>setError(e.response?.data?.message||'Could not load estimates.')).finally(()=>setLoading(false));
 useEffect(()=>{load()},[]);
 const remove=async id=>{if(!confirm('Delete this saved estimate?'))return;try{await api.delete(`/estimates/${id}`);setItems(items.filter(x=>x._id!==id))}catch(e){setError(e.response?.data?.message||'Delete failed.')}};
 const exportCsv=()=>{
  const cols=['Date','Location','System kW','Monthly generation kWh','Monthly savings INR','Payback years','CO2 avoided kg'];
  const rows=items.map(x=>[new Date(x.createdAt).toLocaleDateString(),x.location,x.systemKw,x.generationMonthly,x.monthlySavings,x.paybackYears,x.co2AvoidedMonthly]);
  const csv=[cols,...rows].map(r=>r.map(v=>`"${String(v??'').replaceAll('"','""')}"`).join(',')).join('\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download='renewable-estimates.csv';a.click();URL.revokeObjectURL(url);
 };
 return <div className="page"><div className="page-title title-with-action"><div><div className="eyebrow green-text">PERSONAL WORKSPACE</div><h1>My estimate history</h1><p>Review your saved household calculations and export them for reference.</p></div><button className="btn btn-secondary" onClick={exportCsv} disabled={!items.length}><Download size={16}/> Export CSV</button></div>
 {error&&<div className="notice"><AlertCircle size={16}/>{error}</div>}
 <div className="panel table-panel">{loading?<div className="loading">Loading estimates…</div>:!items.length?<div className="empty-state"><HistoryIcon size={34}/><h2>No saved estimates yet</h2><p>Run the savings estimator and save your first calculation.</p></div>:<div className="table-scroll"><table><thead><tr><th>Date</th><th>Location</th><th>System</th><th>Monthly generation</th><th>Monthly savings</th><th>Payback</th><th></th></tr></thead><tbody>{items.map(x=><tr key={x._id}><td>{new Date(x.createdAt).toLocaleDateString()}</td><td>{x.location}</td><td>{x.systemKw} kW</td><td>{money(x.generationMonthly)} kWh</td><td>₹{money(x.monthlySavings)}</td><td>{x.paybackYears??'—'} {x.paybackYears?'yrs':''}</td><td><button className="icon-btn danger" title="Delete estimate" onClick={()=>remove(x._id)}><Trash2 size={16}/></button></td></tr>)}</tbody></table></div>}</div>
 </div>
}
