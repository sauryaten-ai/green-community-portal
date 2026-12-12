import { Router } from 'express';
const router = Router();

const resources = [
  { id:'solar', title:'Solar Energy', category:'Most accessible', icon:'sun', description:'Convert sunlight into electricity using photovoltaic panels. Rooftop solar can reduce grid purchases where roof orientation, shade and local tariffs are suitable.', benefits:['Low operating emissions','Modular rooftop systems','Useful for homes, schools and public buildings'], considerations:['Needs suitable unshaded roof area','Generation varies by season and weather','Upfront installation cost'] },
  { id:'wind', title:'Wind Energy', category:'Site dependent', icon:'wind', description:'Wind turbines convert moving air into electricity. Small community systems need careful assessment of wind speed, turbulence, land and permissions.', benefits:['Renewable resource','Can complement solar at some sites','Scalable for suitable locations'], considerations:['Highly location dependent','Noise and siting considerations','Needs reliable wind assessment'] },
  { id:'biomass', title:'Biomass Energy', category:'Local resource', icon:'sprout', description:'Organic residues and biodegradable waste can be used to produce heat, biogas or electricity when managed sustainably.', benefits:['Can use agricultural and organic waste','Supports waste management','Potential local energy source'], considerations:['Feedstock supply must be sustainable','Air emissions need control','Requires operations and maintenance'] },
  { id:'hydro', title:'Hydropower', category:'Geography dependent', icon:'droplets', description:'Hydropower uses flowing or falling water to drive turbines. Micro-hydro may suit communities with dependable water flow and appropriate environmental approvals.', benefits:['Can provide steady output at suitable sites','Long operating life','High conversion efficiency'], considerations:['Requires suitable water resource','Environmental and water-use impacts','Civil works and approvals may be significant'] }
];

const schemes = [
  { name:'PM Surya Ghar: Muft Bijli Yojana', summary:'A national rooftop solar initiative for eligible residential consumers. Applicants should review current eligibility, vendor and application steps on the official portal.', link:'https://pmsuryaghar.gov.in/', note:'The estimator uses an illustrative subsidy assumption only; actual support depends on current official rules and eligibility.' },
  { name:'State and local renewable-energy support', summary:'State nodal agencies and local utilities may publish additional guidance, policies and procedures.', link:'https://mnre.gov.in/', note:'Check the latest state-specific notifications and DISCOM requirements.' }
];

router.get('/resources', (req, res) => res.json({ resources }));
router.get('/schemes', (req, res) => res.json({ schemes }));
export default router;
