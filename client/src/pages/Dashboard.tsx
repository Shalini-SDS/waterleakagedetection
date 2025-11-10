import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { io, Socket } from 'socket.io-client';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

type Reading = { id: string; timestamp: number; flowRate: number; tankLevel: number };

export default function Dashboard() {
	const [readings, setReadings] = useState<Reading[]>([]);
	const [valveOpen, setValveOpen] = useState(true);
	const [weather, setWeather] = useState<any>(null);
	const [alerts, setAlerts] = useState<any[]>([]);

	useEffect(() => {
		let s: Socket | null = null;
		(async () => {
			const rs = await axios.get(`${API}/api/readings`);
			setReadings(rs.data);
			const ss = await axios.get(`${API}/api/settings`);
			setValveOpen(ss.data.valveOpen);
			const ws = await axios.get(`${API}/api/weather`);
			setWeather(ws.data);
			const as = await axios.get(`${API}/api/alerts`);
			setAlerts(as.data);
			s = io(API);
			s.on('reading:new', (r: Reading) => setReadings(prev => [...prev.slice(-199), r]));
			s.on('settings:update', (st: any) => setValveOpen(st.valveOpen));
			s.on('alert:new', (a: any) => setAlerts(prev => [a, ...prev].slice(0, 50)));
		})();
		return () => { s?.disconnect(); };
	}, []);

	const levelSeries = useMemo(() => readings.map(r => ({ t: new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), v: r.tankLevel })), [readings]);
	const flowSeries = useMemo(() => readings.map(r => ({ t: new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), v: r.flowRate })), [readings]);

	async function toggleValve() {
		const next = !valveOpen;
		setValveOpen(next);
		await axios.post(`${API}/api/control/valve`, { open: next });
	}

	return (
		<div className="grid gap-6">
			<div className="grid grid-cols-4 gap-6">
				<div className="card">
					<div className="text-slate-400">Tank Level</div>
					<div className="text-3xl text-cyan-300">{readings.at(-1)?.tankLevel?.toFixed(1) ?? '--'}%</div>
				</div>
				<div className="card">
					<div className="text-slate-400">Flow Rate</div>
					<div className="text-3xl text-cyan-300">{readings.at(-1)?.flowRate?.toFixed(2) ?? '--'} L/min</div>
				</div>
				<div className="card">
					<div className="text-slate-400">Today Usage</div>
					<div className="text-3xl text-cyan-300">{Math.max(0, readings.reduce((a,b)=>a+b.flowRate,0)/60).toFixed(0)} L</div>
				</div>
				<div className="card">
					<div className="text-slate-400">Valve</div>
					<button className={`btn-primary ${valveOpen ? 'text-green-300' : 'text-rose-300'}`} onClick={toggleValve}>{valveOpen ? 'OPEN' : 'CLOSED'}</button>
				</div>
			</div>

			<div className="grid grid-cols-2 gap-6">
				<div className="card">
					<div className="mb-2 text-slate-300">Tank Level History</div>
					<div className="h-64">
						<ResponsiveContainer width="100%" height="100%">
							<AreaChart data={levelSeries}>
								<XAxis dataKey="t" hide />
								<YAxis domain={[0,100]} tick={{ fill: '#8aa' }} />
								<Tooltip contentStyle={{ background: '#0b1220', border: '1px solid rgba(0,209,255,0.3)', color: '#dce6ff' }} />
								<Area type="monotone" dataKey="v" stroke="#00d1ff" fill="#00d1ff22" />
							</AreaChart>
						</ResponsiveContainer>
					</div>
				</div>
				<div className="card">
					<div className="mb-2 text-slate-300">Flow Rate Monitor</div>
					<div className="h-64">
						<ResponsiveContainer width="100%" height="100%">
							<LineChart data={flowSeries}>
								<XAxis dataKey="t" hide />
								<YAxis tick={{ fill: '#8aa' }} />
								<Tooltip contentStyle={{ background: '#0b1220', border: '1px solid rgba(0,209,255,0.3)', color: '#dce6ff' }} />
								<Line type="monotone" dataKey="v" stroke="#2af5ff" dot={false} />
							</LineChart>
						</ResponsiveContainer>
					</div>
				</div>
			</div>

			<div className="grid grid-cols-2 gap-6">
				<div className="card">
					<div className="text-slate-300 mb-2">Smart Irrigation</div>
					<div className="text-slate-400 text-sm mb-2">Weather-driven automation</div>
					<div className="flex gap-4 items-center">
						<div className="text-cyan-300">{weather?.city ?? 'Demo'}</div>
						<div className="flex gap-3">
							{weather?.forecast?.map((f:any, i:number) => (
								<div key={i} className={`px-3 py-2 rounded border ${f.rain? 'border-cyan-400/40 bg-cyan-400/10' : 'border-slate-600/40'}`}>{f.t} {f.rain? '🌧️' : '☁️'}</div>
							))}
						</div>
					</div>
				</div>
				<div className="card">
					<div className="text-slate-300 mb-2">Active Alerts</div>
					<div className="space-y-2 max-h-40 overflow-auto pr-2">
						{alerts.length === 0 && <div className="text-slate-500">No alerts</div>}
						{alerts.map((a:any)=> (
							<div key={a.id} className="border border-rose-500/30 bg-rose-500/10 px-3 py-2 rounded text-rose-200 text-sm">{a.message} • score {a.score?.toFixed?.(2)}</div>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}


