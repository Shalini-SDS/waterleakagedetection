import axios from 'axios';

const API = process.env.API_URL || 'http://localhost:4000';

function randRange(min, max) {
	return Math.random() * (max - min) + min;
}

async function tick(i) {
	const flow = Math.max(0, randRange(1, 6) + (Math.random() < 0.05 ? randRange(8, 14) : 0));
	const tank = Math.max(0, Math.min(100, 80 + Math.sin(i / 15) * 8 + (Math.random() - 0.5) * 2));
	try {
		await axios.post(`${API}/api/readings`, {
			deviceId: 'sim-001',
			zoneId: 'zone-1',
			flowRate: Number(flow.toFixed(2)),
			tankLevel: Number(tank.toFixed(1))
		});
		// eslint-disable-next-line no-empty
	} catch {}
}

let i = 0;
setInterval(() => {
	tick(i++);
}, 3000);

console.log('Simulator started -> posting to', API);


