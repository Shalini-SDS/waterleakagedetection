import { Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './Dashboard';
import Analytics from './Analytics';
import Zones from './Zones';
import Devices from './Devices';
import Alerts from './Alerts';
import Settings from './Settings';

export default function App() {
	return (
		<div className="min-h-screen grid grid-cols-[260px_1fr]">
			<aside className="border-r border-cyan-500/10 p-4 bg-[color:var(--panel)]">
				<div className="text-xl font-semibold text-cyan-300 mb-6">AquaSentinel</div>
				<nav className="space-y-2">
					<NavLink className={({isActive}) => `block px-3 py-2 rounded hover:bg-cyan-400/10 ${isActive ? 'bg-cyan-400/10 text-cyan-300' : 'text-slate-300'}`} to="/">Dashboard</NavLink>
					<NavLink className={({isActive}) => `block px-3 py-2 rounded hover:bg-cyan-400/10 ${isActive ? 'bg-cyan-400/10 text-cyan-300' : 'text-slate-300'}`} to="/analytics">Analytics</NavLink>
					<NavLink className={({isActive}) => `block px-3 py-2 rounded hover:bg-cyan-400/10 ${isActive ? 'bg-cyan-400/10 text-cyan-300' : 'text-slate-300'}`} to="/zones">Zones</NavLink>
					<NavLink className={({isActive}) => `block px-3 py-2 rounded hover:bg-cyan-400/10 ${isActive ? 'bg-cyan-400/10 text-cyan-300' : 'text-slate-300'}`} to="/devices">Devices</NavLink>
					<NavLink className={({isActive}) => `block px-3 py-2 rounded hover:bg-cyan-400/10 ${isActive ? 'bg-cyan-400/10 text-cyan-300' : 'text-slate-300'}`} to="/alerts">Alerts</NavLink>
					<NavLink className={({isActive}) => `block px-3 py-2 rounded hover:bg-cyan-400/10 ${isActive ? 'bg-cyan-400/10 text-cyan-300' : 'text-slate-300'}`} to="/settings">Settings</NavLink>
				</nav>
			</aside>
			<main className="p-6">
				<Routes>
					<Route path="/" element={<Dashboard />} />
					<Route path="/analytics" element={<Analytics />} />
					<Route path="/zones" element={<Zones />} />
					<Route path="/devices" element={<Devices />} />
					<Route path="/alerts" element={<Alerts />} />
					<Route path="/settings" element={<Settings />} />
				</Routes>
			</main>
		</div>
	);
}


