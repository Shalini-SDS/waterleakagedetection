#include <WiFi.h>
#include <HTTPClient.h>

// Configure WiFi and API endpoint
const char* WIFI_SSID = "YOUR_WIFI";
const char* WIFI_PASS = "YOUR_PASS";
String API = "http://192.168.1.100:4000"; // change to your server IP

// Demo pins (replace with real sensor interfacing)
const int FLOW_PIN = 34; // analog
const int LEVEL_PIN = 35; // analog
const int VALVE_PIN = 14; // digital output (to relay/solenoid driver)

void setup() {
	Serial.begin(115200);
	pinMode(VALVE_PIN, OUTPUT);
	digitalWrite(VALVE_PIN, HIGH); // default open
	WiFi.begin(WIFI_SSID, WIFI_PASS);
	Serial.print("Connecting to WiFi");
	while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
	Serial.println(" connected");
}

void loop() {
	float flowRate = analogRead(FLOW_PIN) / 4095.0 * 12.0; // 0..12 L/min
	float tankLevel = analogRead(LEVEL_PIN) / 4095.0 * 100.0; // 0..100 %

	if (WiFi.status() == WL_CONNECTED) {
		HTTPClient http;
		http.begin(API + "/api/readings");
		http.addHeader("Content-Type", "application/json");
		String body = String("{\"deviceId\":\"esp32-1\",\"flowRate\":") + String(flowRate, 2) + ",\"tankLevel\":" + String(tankLevel, 1) + "}";
		http.POST(body);
		http.end();

		// poll valve state
		http.begin(API + "/api/settings");
		int code = http.GET();
		if (code == 200) {
			String payload = http.getString();
			bool valveOpen = payload.indexOf("\"valveOpen\":true") >= 0;
			digitalWrite(VALVE_PIN, valveOpen ? HIGH : LOW);
		}
		http.end();
	}
	delay(3000);
}


