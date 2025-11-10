import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import path from 'path';
import { fileURLToPath } from 'url';
import { nanoid } from 'nanoid';
import axios from 'axios';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
const AI_URL = process.env.AI_URL || 'http://localhost:8000';
const DB_PATH = process.env.DATABASE_URL || path.join(__dirname, '../data/aquasentinel.json');

// Ensure data directory exists
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) {
	fs.mkdirSync(dbDir, { recursive: true });
}

// DB setup
const adapter = new JSONFile(DB_PATH);
const db = new Low(adapter, { devices: [], zones: [], readings: [], alerts: [], settings: { valveOpen: true, thresholds: { flowHigh: 10, levelLow: 15 }, weatherAutoDelay: true }, schedules: [] });
await db.read();
await db.write();

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new SocketIOServer(server, { cors: { origin: '*' } });

io.on('connection', (socket) => {
	// initial push
	socket.emit('bootstrap', {
		devices: db.data.devices,
		zones: db.data.zones,
		alerts: db.data.alerts.slice(-20),
		settings: db.data.settings,
		readings: db.data.readings.slice(-200)
	});
});

function emitUpdate(channel, payload) {
	io.emit(channel, payload);
}

// REST endpoints
app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.get('/api/readings', (_req, res) => {
	res.json(db.data.readings.slice(-500));
});

app.post('/api/readings', async (req, res) => {
	const reading = { id: nanoid(), timestamp: Date.now(), ...req.body };
	db.data.readings.push(reading);
	await db.write();
	emitUpdate('reading:new', reading);
	// AI scoring
	try {
		const { data } = await axios.post(`${AI_URL}/score`, {
			flow_rate: reading.flowRate,
			tank_level: reading.tankLevel
		});
		if (data.anomaly) {
			const alert = { id: nanoid(), type: 'LEAK_SUSPECTED', message: 'Possible leak detected', timestamp: Date.now(), severity: 'high', score: data.score };
			db.data.alerts.push(alert);
			await db.write();
			emitUpdate('alert:new', alert);
			if (db.data.settings?.valveOpen) {
				db.data.settings.valveOpen = false;
				await db.write();
				emitUpdate('settings:update', db.data.settings);
			}
		}
	} catch (e) {
		// swallow AI errors in demo
	}
	res.json({ ok: true });
});

app.get('/api/alerts', (_req, res) => res.json(db.data.alerts.slice(-100)));

app.post('/api/alerts/:id/ack', async (req, res) => {
	const { id } = req.params;
	const alert = db.data.alerts.find(a => a.id === id);
	if (alert) alert.ack = true;
	await db.write();
	res.json({ ok: true });
});

app.get('/api/settings', (_req, res) => res.json(db.data.settings));

app.post('/api/control/valve', async (req, res) => {
	const { open } = req.body;
	db.data.settings.valveOpen = Boolean(open);
	await db.write();
	emitUpdate('settings:update', db.data.settings);
	res.json({ ok: true, valveOpen: db.data.settings.valveOpen });
});

app.get('/api/weather', async (_req, res) => {
	// Optional: read OpenWeather, else demo
	const apiKey = process.env.OPENWEATHER_API_KEY;
	if (!apiKey) {
		return res.json({ city: 'Demo City', forecast: [{ t: '2h', rain: true }, { t: '6h', rain: false }], note: 'Demo forecast (set OPENWEATHER_API_KEY to use real data)' });
	}
	try {
		const { data } = await axios.get(`https://api.openweathermap.org/data/2.5/forecast?lat=40.71&lon=-74.00&appid=${apiKey}&units=metric`);
		const forecast = data.list.slice(0, 4).map(i => ({ t: i.dt_txt, rain: (i.rain?.['3h'] || 0) > 0 }));
		res.json({ city: data.city.name, forecast });
	} catch (e) {
		res.status(500).json({ error: 'weather_failed' });
	}
});

// serve client build if available
app.use(express.static(path.join(__dirname, '../../client/dist')));
app.get('*', (_req, res) => {
	res.sendFile(path.join(__dirname, '../../client/dist/index.html'));
});

server.listen(PORT, () => {
	console.log(`API listening on http://localhost:${PORT}`);
});
