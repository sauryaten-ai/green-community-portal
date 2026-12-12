import { useState } from 'react';
import { Calculator, IndianRupee, Zap, Leaf, Clock3, Save, Info } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const initial = { monthlyBill:2500, monthlyUnits:300, roofArea:500, tariff:8, location:'Bengaluru', peakSunHours:4.8, performanceRatio:0.78, installationCostPerKw:55000, gridEmissionFactor:0.716, subsidyEnabled:true };
const fmt = n => new Intl.NumberFormat('en-IN',{maximumFractionDigits:1}).format(n || 0);
export default function Estimator() {
  const [form,setForm] = useState(initial);
  const [result,setResult] = useState(null);
  const [message,setMessage] = useState('');
  const [busy,setBusy] = useState(false);
  const { user } = useAuth();
  const change = e => setForm({...form,[e.target.name]: e.target.type==='checkbox' ? e.target.checked : e.target.type==='number' ? Number(e.target.value) : e.target.value});
  const calculate = e => {
    e.preventDefault(); setMessage('');
    const capacity = Math.min(form.roofArea/100, form.monthlyUnits/(form.peakSunHours*30*form.performanceRatio));
    const generation = capacity*form.peakSunHours*30*form.performanceRatio;
    const offset = Math.min(form.monthlyUnits,generation);
    const savings = Math.min(form.monthlyBill,offset*form.tariff);
    const cost = capacity*form.installationCostPerKw;
    const subsidy = form.subsidyEnabled ? Math.min(78000,capacity*30000) : 0;
    setResult({systemKw:+capacity.toFixed(2),generationMonthly:+generation.toFixed(1),monthlySavings:Math.round(savings),yearlySavings:Math.round(savings*12),installationCost:Math.round(cost),subsidy:Math.round(subsidy),netCost:Math.max(0,Math.round(cost-subsidy)),paybackYears:savings>0?+((cost-subsidy)/(savings*12)).toFixed(1):null,co2AvoidedMonthly:+(offset*form.gridEmissionFactor).toFixed(1)});
  };
  const save = async () => {
    if (!user) { setMessage('Sign in to save this estimate to your account.'); return; }
    setBusy(true);
    try { await api.post('/estimates',form); setMessage('Estimate saved to your account.'); }
    catch(e) { setMessage(e.response?.data?.message || 'Could not save estimate. Check your API connection.'); }
    finally { setBusy(false); }
  };
  return <div className="page">
    <div className="page-title"><div className="eyebrow green-text">PLANNING TOOL</div><h1>Renewable savings estimator</h1><p>Enter a few details to explore the potential of rooftop solar for your household.</p></div>
    <div className="estimator-layout">
      <form className="panel estimator-form" onSubmit={calculate}>
        <div className="panel-heading"><div><span className="eyebrow">HOUSEHOLD DETAILS</span><h2>Your energy profile</h2></div><div className="round-icon"><Calculator/></div></div>
        <div className="form-grid">
          <label>Monthly electricity bill (₹)<input name="monthlyBill" type="number" min="0" value={form.monthlyBill} onChange={change} required/></label>
          <label>Monthly consumption (kWh)<input name="monthlyUnits" type="number" min="0" value={form.monthlyUnits} onChange={change} required/></label>
          <label>Available roof area (sq. ft.)<input name="roofArea" type="number" min="0" value={form.roofArea} onChange={change} required/></label>
          <label>Electricity tariff (₹ / kWh)<input name="tariff" type="number" min="0.01" step="0.1" value={form.tariff} onChange={change} required/></label>
          <label className="full-field">City / location<input name="location" value={form.location} onChange={change}/></label>
        </div>
        <details className="advanced"><summary>Advanced assumptions <span>Customise estimate inputs</span></summary><div className="form-grid advanced-grid">
          <label>Peak sun hours / day<input name="peakSunHours" type="number" min="0.1" step="0.1" value={form.peakSunHours} onChange={change}/></label>
          <label>Performance ratio (0–1)<input name="performanceRatio" type="number" min="0.1" max="1" step="0.01" value={form.performanceRatio} onChange={change}/></label>
          <label>Installation cost / kW (₹)<input name="installationCostPerKw" type="number" min="0" value={form.installationCostPerKw} onChange={change}/></label>
          <label>Grid emission factor (kg/kWh)<input name="gridEmissionFactor" type="number" min="0" step="0.001" value={form.gridEmissionFactor} onChange={change}/></label>
        </div><label className="check-label"><input type="checkbox" name="subsidyEnabled" checked={form.subsidyEnabled} onChange={change}/> Include illustrative subsidy assumption (up to ₹78,000)</label></details>
        <button className="btn btn-primary submit-btn" type="submit"><Calculator size={17}/> Calculate my estimate</button>
        <div className="form-disclaimer"><Info size={15}/> Planning estimate only. Actual output and subsidy depend on site conditions and current eligibility.</div>
      </form>
      <div className="result-column">
        {!result ? <div className="panel result-empty"><div className="empty-orbit"><SunIcon/></div><h2>Your results will appear here</h2><p>Complete the household details and calculate to see your potential clean-energy impact.</p><div className="empty-points"><span><Zap size={15}/> Generation</span><span><IndianRupee size={15}/> Savings</span><span><Leaf size={15}/> CO₂ impact</span></div></div> :
        <div className="panel result-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR ESTIMATE</span><h2>Potential solar impact</h2></div><span className="pill success">Calculated</span></div>
          <div className="result-highlight"><span>Recommended system size</span><strong>{fmt(result.systemKw)} <small>kW</small></strong><span>Estimated monthly generation: {fmt(result.generationMonthly)} kWh</span></div>
          <div className="result-metrics">
            <div><IndianRupee/><span>Monthly savings</span><b>₹{fmt(result.monthlySavings)}</b></div>
            <div><IndianRupee/><span>Yearly savings</span><b>₹{fmt(result.yearlySavings)}</b></div>
            <div><Clock3/><span>Estimated payback</span><b>{result.paybackYears===null?'—':`${fmt(result.paybackYears)} years`}</b></div>
            <div><Leaf/><span>CO₂ avoided / month</span><b>{fmt(result.co2AvoidedMonthly)} kg</b></div>
          </div>
          <div className="cost-breakdown"><div><span>Estimated installation cost</span><b>₹{fmt(result.installationCost)}</b></div><div><span>Illustrative subsidy</span><b className="green-text">− ₹{fmt(result.subsidy)}</b></div><div className="cost-total"><span>Estimated net cost</span><b>₹{fmt(result.netCost)}</b></div></div>
          <button className="btn btn-primary save-btn" onClick={save} disabled={busy}><Save size={16}/>{busy?'Saving…':'Save this estimate'}</button>
          {message && <p className="inline-message">{message}</p>}
        </div>}
        <div className="formula-note"><Info size={16}/><div><b>How the estimate works</b><p>Generation = system kW × peak sun hours × 30 × performance ratio. Savings are limited by your bill and consumption. Payback uses estimated net cost divided by yearly savings.</p></div></div>
      </div>
    </div>
  </div>;
}
function SunIcon(){return <span className="sun-emoji">☀</span>}
