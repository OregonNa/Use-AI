const http = require('http');

const INCIDENTS_URL = 'http://localhost:3000/incidents';

// Real-World Intelligence: Top 5 Hotspots in Bangkok (2024-2025)
const HOTSPOTS = [
    {
        name: 'แยกอโศก-เพชรบุรี',
        lat: 13.7483,
        lng: 100.5654,
        templates: ['เกิดเหตุไฟไหม้ที่ตึกแถว', 'รถชนกันรุนแรง มีผู้บาดเจ็บ', 'การจราจรติดขัดเป็นอัมพาต']
    },
    {
        name: 'ต่างระดับพญาไท (ทางด่วนศรีรัช)',
        lat: 13.7592,
        lng: 100.5292,
        templates: ['รถชนกันบนทางด่วน', 'มีรถเสียกีดขวางเลนขวา', 'อุบัติเหตุรถบรรทุกพลิกคว่ำ']
    },
    {
        name: 'ปากซอยสุขุมวิท 24',
        lat: 13.7317,
        lng: 100.5652,
        templates: ['รถจักรยานยนต์ชนคนเดินเท้า', 'เบียดแย่งช่องจราจร รถติดหนัก', 'น้ำท่วมขังรอการระบาย']
    },
    {
        name: 'ลาดพร้าว 101',
        lat: 13.7915,
        lng: 100.6277,
        templates: ['อุบัติเหตุจุดกลับรถ', 'น้ำท่วมขังหลังฝนตกหนัก', 'ต้นไม้ล้มขวางทางจราจร']
    },
    {
        name: 'ถนนพระราม 2 (หน้าเซ็นทรัล)',
        lat: 13.6706,
        lng: 100.4194,
        templates: ['วัสดุก่อสร้างหล่นขวางทาง', 'รถชนท้ายกันหลายคัน', 'ฝาท่อระบายน้ำชำรุด']
    }
];

function getRandomElement(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function getSimulationData() {
    const hotspot = getRandomElement(HOTSPOTS);
    const text = getRandomElement(hotspot.templates);
    return {
        text: text,
        lat: hotspot.lat.toString(),
        lng: hotspot.lng.toString(),
        locationName: hotspot.name
    };
}

function sendIncident() {
    const simData = getSimulationData();

    const data = JSON.stringify({
        text: simData.text,
        lat: simData.lat,
        lng: simData.lng
    });

    const options = {
        hostname: 'localhost',
        port: 3000,
        path: '/incidents',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(data)
        }
    };

    const req = http.request(options, (res) => {
        let responseBody = '';
        res.on('data', (chunk) => {
            responseBody += chunk;
        });
        res.on('end', () => {
            if (res.statusCode === 201) {
                const parsed = JSON.parse(responseBody);
                console.log(`[SENT] ${new Date().toLocaleTimeString()} | Priority: ${parsed.priority.padEnd(4)} | Type: ${parsed.type.padEnd(8)} | "${simData.text}" @ ${simData.locationName} [${simData.lat}, ${simData.lng}]`);
            } else {
                console.error(`[ERROR] StatusCode: ${res.statusCode} | Response: ${responseBody}`);
            }
        });
    });

    req.on('error', (error) => {
        console.error(`[ERROR] Connection refused. Is the server running? (${error.message})`);
    });

    req.write(data);
    req.end();
}

console.log('--- STARTING OVERWATCH SIMULATION ---');
console.log('Target: ' + INCIDENTS_URL);
console.log('Interval: 5000ms');
console.log('-------------------------------------');

// Initial Run
sendIncident();

// Loop
setInterval(sendIncident, 5000);
