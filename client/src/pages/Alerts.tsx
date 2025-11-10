import { useEffect, useState } from 'react';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function Alerts(){
	const [alerts, setAlerts] = useState<any[]>([]);
	useEffect(()=>{
		(async ()=>{
			const { data } = await axios.get(`${API}/api/alerts`);
			setAlerts(data);
		})();
	},[]);
	return (
		<div className="card">
			<div className="text-slate-300 mb-3">Alerts</div>
			<div className="space-y-2">
				{alerts.map(a => (
					<div key={a.id} className="border border-rose-500/40 bg-rose-500/10 px-3 py-2 rounded text-rose-200">
						<div className="text-sm">{new Date(a.timestamp).toLocaleString()}</div>
						<div>{a.message} • score {a.score?.toFixed?.(2)}</div>
					</div>
				))}
			</div>
		</div>
	);
}


