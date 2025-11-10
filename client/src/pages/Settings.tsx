import { useEffect, useState } from 'react';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

type Settings = { valveOpen: boolean; thresholds: { flowHigh: number; levelLow: number } };

export default function Settings(){
	const [settings, setSettings] = useState<Settings | null>(null);
	useEffect(()=>{ (async()=>{
		const { data } = await axios.get(`${API}/api/settings`);
		setSettings(data);
	})() },[]);
	if(!settings) return null;
	return (
		<div className="grid gap-4">
			<div className="card">
				<div className="text-slate-300 mb-3">System Control</div>
				<button className="btn-primary" onClick={async()=>{
					const next = !settings.valveOpen;
					setSettings({...settings, valveOpen: next});
					await axios.post(`${API}/api/control/valve`, { open: next });
				}}>{settings.valveOpen ? 'Close main valve' : 'Open main valve'}</button>
			</div>
			<div className="card">
				<div className="text-slate-300 mb-3">Thresholds</div>
				<div className="text-slate-400 text-sm">For demo, thresholds are static in backend config.</div>
			</div>
		</div>
	);
}


