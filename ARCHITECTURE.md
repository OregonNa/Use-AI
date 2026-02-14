# Overwatch System Architecture

ระบบ Overwatch ถูกออกแบบด้วยสถาปัตยกรรมแบบ Modular โดยใช้ NestJS เป็นหัวใจหลักในการจัดการ Logic และการสื่อสารข้อมูลแบบ Real-time

## Module Map (NestJS)

```mermaid
graph TD
    AppModule["AppModule (Root)"]
    IncidentsModule["IncidentsModule"]
    EventsModule["EventsModule"]
    TypeOrmModule["TypeOrmModule (SQLite)"]

    AppModule --> IncidentsModule
    AppModule --> EventsModule
    AppModule --> TypeOrmModule

    IncidentsModule --> EventsModule
    IncidentsModule --> IncidentEntity["Incident Entity"]

    subgraph "Incidents Module"
        IncidentsController["IncidentsController (REST)"]
        IncidentsService["IncidentsService (Logic)"]
    end

    subgraph "Events Module"
        EventsGateway["EventsGateway (WebSocket)"]
    end

    IncidentsController --> IncidentsService
    IncidentsService --> EventsGateway
```

## Data Lifecycle Flow

ข้อมูลในระบบเดินทางผ่าน 4 ชั้นเลเยอร์หลัก ดังนี้:

### 1. External Trigger (Simulation)
สคริปต์ `simulation.js` ทำหน้าที่เป็นแหล่งข้อมูล (Data Source) จำลองเหตุการณ์จาก 5 จุดเสี่ยงในกรุงเทพฯ และส่ง HTTP POST Request (JSON) ไปยัง API บนพอร์ต 3000

### 2. Neural Processing (API Layer)
- **Controller**: `IncidentsController` รับ Request และส่งต่อให้ Service
- **Service**: `IncidentsService` ประมวลผลข้อมูล (Intelligence Logic):
    - วิเคราะห์คำหลัก (Keywords) เพื่อกำหนด `type` และ `priority`.
    - บันทึกลงฐานข้อมูล SQLite ผ่าน `incidentsRepository`.
    - เรียกใช้ `EventsGateway` เพื่อส่งสัญญาณต่อ.

### 3. Signal Broadcast (Gateway Layer)
`EventsGateway` (WebSocket Server บนพอร์ต 3001) รับข้อมูลที่ประมวลผลแล้วจาก Service และทำการ `emit` event ชื่อ `new_incident` กระจายไปยัง Client ทุกตัวที่กำลังเชื่อมต่ออยู่

### 4. Tactical Visualization (UI Layer)
`client/index.html` (Tactical Interface) เชื่อมต่อ WebSocket มาที่พอร์ต 3001:
- เมื่อได้รับสัญญาณ `new_incident` จะทำการอัปเดตหน้าจอทันที
- **Sidebar**: เพิ่มรายการเหตุการณ์ใหม่ไว้ด้านบนสุด
- **Map**: ปักหมุด Leaflet ตามพิกัดจริง พร้อม Effects (Neon Path/Pulse)
