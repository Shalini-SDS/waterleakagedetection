import { useEffect, useState } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function Analytics() {
	const [data, setData] = useState<any[]>([]);
	useEffect(() => {
		(async () => {
			const rs = await axios.get(`${API}/api/readings`);
			const grouped: Record<string, number> = {};
			rs.data.forEach((r: any) => {
				const day = new Date(r.timestamp).toLocaleDateString();
				grouped[day] = (grouped[day] || 0) + r.flowRate / 60;
			});
			setData(Object.entries(grouped).map(([k,v]) => ({ day: k, liters: Number(v.toFixed(0)) })));
		})();
	}, []);
	return (
		<div className="card">
			<div className="mb-2 text-slate-300">Daily Consumption</div>
			<div className="h-80">
				<ResponsiveContainer width="100%" height="100%">
					<BarChart data={data}>
						<XAxis dataKey="day" tick={{ fill: '#8aa' }} />
						<YAxis tick={{ fill: '#8aa' }} />
						<Tooltip contentStyle={{ background: '#0b1220', border: '1px solid rgba(0,209,255,0.3)', color: '#dce6ff' }} />
						<Bar dataKey="liters" fill="#00d1ff" />
					</BarChart>
				</ResponsiveContainer>
			</div>
		</div>
	);
}


