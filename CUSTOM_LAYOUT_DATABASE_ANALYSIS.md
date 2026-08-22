# การวิเคราะห์โครงสร้าง Database สำหรับ Custom Table Layout

## 1. สรุปความต้องการ (Requirements)

- **Custom layout**: จัดผังโต๊ะได้ตามต้องการ เช่น โต๊ะยาว ผสมกับโต๊ะวงกลม
- **ลากวาง (Drag & Drop)**: กำหนดตำแหน่งในพื้นที่ (canvas/floor plan) ได้ — **เมื่อลากจะ move ทั้งกลุ่ม (group)** ไม่ใช่แค่โต๊ะใดโต๊ะหนึ่ง
- **ฝั่ง Frontend**: มีช่องติ๊ก "ใช้ custom layout" ถ้าติ๊กจะแสดงชุด input ที่กดเพิ่มได้เรื่อย ๆ — **แต่ละชุดที่เพิ่มคือ 1 กลุ่ม (group)** ของใครของมัน
  - หนึ่งกลุ่มมี: ประเภทโต๊ะ (table type), guestTotal (จำนวนคนในกลุ่มนี้), capacity (ต่อโต๊ะ), seatPerColumn, rowBreak
  - จากกลุ่มหนึ่งระบบจะสร้างโต๊ะหลายตัวตามพารามิเตอร์นั้น
  - การเคลื่อนย้าย = ย้ายทั้งกลุ่มที่สร้างมาจากชุดนั้น

---

## 2. โครงสร้าง Database ปัจจุบันที่เกี่ยวข้อง

### 2.1 ตาราง `event`

| Field | ความหมายในโหมดมาตรฐาน |
|-------|-------------------------|
| `totalGuest` | จำนวนผู้เข้าร่วมทั้งหมด |
| `capacityPerSeat` | ความจุต่อที่นั่ง (ใช้กับ layout แบบ grid) |
| `rowBreak` | จำนวนแถวต่อกลุ่ม |
| `seatPerColumn` | จำนวนที่นั่งต่อคอลัมน์ |
| `columns` | จำนวนคอลัมน์ |
| `eventLayoutId` | FK ไปยัง template layout (event_layout) |

- ค่าพวกนี้ใช้กับ **layout แบบมาตรฐาน (grid)** ไม่ได้เก็บว่าเป็น “โต๊ะยาว” หรือ “โต๊ะวงกลม” แยกกัน และไม่มีข้อมูลตำแหน่งลากวาง

### 2.2 ตาราง `event_table`

| Field | ความหมาย |
|-------|-----------|
| `id` | PK |
| `seatName` | ชื่อโต๊ะ/ที่นั่ง |
| `used` | จำนวนที่ใช้งานแล้ว |
| `capacity` | ความจุสูงสุด (จำนวนคนต่อโต๊ะ) |
| `eventId` | FK → event |

- **ไม่มี**: ประเภทโต๊ะ (ยาว/วงกลม), ตำแหน่ง X/Y สำหรับลากวาง, ลำดับการแสดง, rowBreak/column ระดับโต๊ะ

### 2.3 ตาราง `event_seat`

- เชื่อม `guest_list` กับ `event_table` (แขกนั่งโต๊ะไหน)
- โครงสร้างนี้ใช้ต่อได้ไม่ต้องเปลี่ยนสำหรับ custom layout

### 2.4 ตาราง `event_layout`

- เป็น template layout (ชื่อ, ประเภท, รูป ฯลฯ)
- ใช้ได้ทั้งโหมดมาตรฐานและโหมด custom (เป็นแค่ reference รูป/ธีมได้)

---

## 3. สิ่งที่ต้องเพิ่ม/ปรับเพื่อรองรับ Custom Layout (แบบ Group)

### 3.1 ตาราง `event` — เพิ่มฟิลด์โหมด layout

| Field | Data Type | Default | Description |
|-------|-----------|---------|-------------|
| `isCustomLayout` | BOOLEAN | `false` | ถ้า `true` = ใช้ custom layout (ผังแบบกลุ่ม + ลากวางทั้งกลุ่ม) |

**เหตุผล**

- ให้ Backend และ Frontend แยกโหมดได้ชัดเจน:
  - `false`: ใช้ค่า grid ใน event (rowBreak, columns, seatPerColumn, capacityPerSeat) ตามเดิม
  - `true`: ใช้กลุ่มจาก `event_table_group` สร้าง/อ้างอิง `event_table` และตำแหน่งอยู่ที่ระดับกลุ่ม

**หมายเหตุ**

- เมื่อ `isCustomLayout = true` อาจพิจารณาให้ `eventLayoutId` เป็น NULL ได้ (หรือใช้แค่เป็น template ภาพพื้นหลัง) ขึ้นกับนโยบาย biz

---

### 3.2 ตารางใหม่ `event_table_group` — หนึ่งกลุ่ม = หนึ่งชุด input ที่ผู้ใช้เพิ่ม

แต่ละครั้งที่กด “เพิ่ม” ใน custom layout = สร้าง **1 group** ของใครของมัน กลุ่มนี้เก็บพารามิเตอร์ทั้งหมดของชุดนั้น และ**ตำแหน่งลากวางอยู่ที่กลุ่ม** — เมื่อเคลื่อนย้าย = move ทั้งกลุ่ม (ทุกโต๊ะที่สร้างจากกลุ่มนี้)

| Field | Data Type | Nullable | Default | Description |
|-------|-----------|----------|---------|-------------|
| `id` | UUID | NOT NULL | UUIDV4 | PK |
| `eventId` | UUID | NOT NULL | - | FK → event |
| `tableType` | STRING(50) | NULL | NULL | ประเภทโต๊ะ เช่น `"long"`, `"round"` |
| `guestTotal` | INTEGER | NOT NULL | - | จำนวนคนในกลุ่มนี้ (รวมทั้งกลุ่ม) |
| `capacity` | INTEGER | NOT NULL | - | ความจุต่อโต๊ะ (จำนวนคนต่อโต๊ะ) → จำนวนโต๊ะในกลุ่ม = guestTotal / capacity |
| `seatPerColumn` | INTEGER | NULL | NULL | จำนวนที่นั่งต่อคอลัมน์ (ใช้จัดเรียงในกลุ่ม) |
| `rowBreak` | INTEGER | NULL | NULL | จำนวนแถวต่อกลุ่ม (เช่น 5 = break ทุก 5 แถว) |
| `positionX` | DECIMAL(10,4) หรือ FLOAT | NULL | NULL | ตำแหน่ง X ของทั้งกลุ่มบน canvas — **ลากวาง = อัปเดตค่านี้ → ทั้งกลุ่มเคลื่อนตาม** |
| `positionY` | DECIMAL(10,4) หรือ FLOAT | NULL | NULL | ตำแหน่ง Y ของทั้งกลุ่มบน canvas |
| `sortOrder` | INTEGER | NULL | NULL | ลำดับกลุ่ม (สำหรับเรียงกลุ่มบน canvas หรือในรายการ) |
| `createdAt` | TIMESTAMP | NOT NULL | CURRENT_TIMESTAMP | - |
| `updatedAt` | TIMESTAMP | NOT NULL | CURRENT_TIMESTAMP | - |

**ความสัมพันธ์**

- `event_table_group` belongsTo **event**
- **event** hasMany `event_table_group`
- หนึ่ง group สร้างหรืออ้างอิง **หลาย** `event_table` (จำนวนโต๊ะ = guestTotal / capacity ตามกฎที่กำหนด)

**การเคลื่อนย้าย**

- เมื่อผู้ใช้ลาก “กลุ่ม” บน canvas → อัปเดตเฉพาะ `event_table_group.positionX`, `positionY` ของกลุ่มนั้น
- Frontend คำนวณตำแหน่งของแต่ละโต๊ะในกลุ่มจาก: ตำแหน่งกลุ่ม + offset ตาม seatPerColumn, rowBreak และลำดับโต๊ะ (หรือเก็บ offset ต่อโต๊ะใน `event_table` ก็ได้)

---

### 3.3 ตาราง `event_table` — ผูกกับกลุ่ม (และเก็บข้อมูลต่อโต๊ะ)

| Field | Data Type | Nullable | Default | Description |
|-------|-----------|----------|---------|-------------|
| (เดิม) | id, seatName, used, capacity, eventId | - | - | ใช้เหมือนเดิม |
| `eventTableGroupId` | UUID | NULL | NULL | FK → event_table_group — โต๊ะนี้อยู่ในกลุ่มไหน (NULL = โหมดเก่า/ไม่ใช้ group) |

- **ตำแหน่ง**: ไม่เก็บ position ระดับโต๊ะที่ `event_table` — ตำแหน่งมาจาก **กลุ่ม** (event_table_group.positionX/Y) Frontend คำนวณตำแหน่งแต่ละโต๊ะจาก group + (seatPerColumn, rowBreak, index)
- ถ้าต้องการให้แต่ละโต๊ะมี offset จากจุดอ้างอิงของกลุ่ม (เช่น กรณีจัดเรียงไม่เป็น grid มาตรฐาน) อาจเพิ่ม `positionOffsetX`, `positionOffsetY` ที่ `event_table` ใน phase ถัดไป

**สรุป flow**

1. ผู้ใช้เพิ่ม 1 ชุด input (เช่น long table, guestTotal 100, capacity 10, seatPerColumn 2, rowBreak 5) → สร้าง 1 `event_table_group` และสร้าง 10 โต๊ะใน `event_table` ที่ชี้ `eventTableGroupId` ไปที่กลุ่มนี้
2. ผู้ใช้ลากกลุ่มบน canvas → อัปเดต `event_table_group.positionX`, `positionY` → ทั้ง 10 โต๊ะเคลื่อนตาม

---

### 3.4 (ถ้าต้องการ) ขอบเขตพื้นที่ลากวาง — ตาราง `event`

ถ้ามี “พื้นที่ที่กำหนด” (canvas/floor plan) เป็นค่าคงที่ต่อ event อาจเพิ่มที่ `event`:

| Field | Data Type | Nullable | Description |
|-------|-----------|----------|-------------|
| `layoutCanvasWidth` | DECIMAL(10,4) หรือ INTEGER | NULL | ความกว้างพื้นที่ (หน่วยตามที่ Frontend กำหนด เช่น px หรือ m) |
| `layoutCanvasHeight` | DECIMAL(10,4) หรือ INTEGER | NULL | ความสูงพื้นที่ |

- ไม่บังคับใน phase แรก ถ้า Frontend ใช้ขนาดคงที่หรือคำนวณเองก็ได้

---

## 4. สรุปการแมป Input ของ Frontend กับ Database (แบบ Group)

| Input จาก Frontend | ที่เก็บใน DB |
|--------------------|--------------|
| ติ๊ก “ใช้ custom layout” | `event.isCustomLayout` = true |
| กดเพิ่ม 1 ชุด (1 กลุ่ม) | สร้าง 1 record ใน `event_table_group` |
| ประเภทโต๊ะ (ในกลุ่ม) | `event_table_group.tableType` |
| guestTotal (จำนวนคนในกลุ่มนี้) | `event_table_group.guestTotal` |
| capacity (ต่อโต๊ะ) | `event_table_group.capacity` → ใช้สร้างหลาย `event_table` ที่ capacity เท่ากัน |
| seatPerColumn | `event_table_group.seatPerColumn` |
| rowBreak | `event_table_group.rowBreak` |
| ตำแหน่งลากวาง (ทั้งกลุ่ม) | `event_table_group.positionX`, `event_table_group.positionY` — **move ทั้งกลุ่ม** |
| ลำดับกลุ่ม | `event_table_group.sortOrder` |

---

## 5. แนวทาง API ที่เกี่ยวข้อง

- **สร้าง/อัปเดต Event**
  - รองรับฟิลด์ `isCustomLayout` (และถ้ามี `layoutCanvasWidth`, `layoutCanvasHeight`)
- **กลุ่ม (event_table_group)**
  - สร้างกลุ่ม: POST รับ `eventId`, `tableType`, `guestTotal`, `capacity`, `seatPerColumn`, `rowBreak` → สร้าง 1 group และสร้าง `event_table` หลายตัวตาม guestTotal/capacity
  - อัปเดตกลุ่ม (รวมตำแหน่ง): PATCH `event_table_groups/:id` ส่ง `positionX`, `positionY` → **move ทั้งกลุ่ม**
  - ลบกลุ่ม: ลบ group และโต๊ะในกลุ่ม (หรือ soft-delete ตามนโยบาย)
- **ลากวาง**
  - อัปเดตตำแหน่งทั้งกลุ่ม: PATCH `event_table_groups/:id` ส่ง `positionX`, `positionY` (ไม่ใช่ PATCH แต่ละ event_table)

---

## 6. Migration แนะนำ (สรุป)

1. **event**
   - เพิ่ม `isCustomLayout` BOOLEAN DEFAULT false
   - (ถ้าต้องการ) เพิ่ม `layoutCanvasWidth`, `layoutCanvasHeight`
2. **ตารางใหม่ `event_table_group`**
   - id (UUID PK), eventId (FK → event), tableType, guestTotal, capacity, seatPerColumn, rowBreak, positionX, positionY, sortOrder, createdAt, updatedAt
3. **event_table**
   - เพิ่ม `eventTableGroupId` UUID NULL, FK → event_table_group (ON DELETE SET NULL หรือ CASCADE ตามนโยบาย)

---

## 7. สรุปภาพรวม (แบบ Group)

| หัวข้อ | สรุป |
|--------|------|
| โหมด custom | ใช้ฟิลด์ `event.isCustomLayout` เป็นตัวตัดสิน |
| หนึ่งชุดที่กดเพิ่ม = 1 กลุ่ม | เก็บที่ตารางใหม่ **`event_table_group`** (ของใครของมัน) |
| พารามิเตอร์กลุ่ม | tableType, guestTotal, capacity, seatPerColumn, rowBreak อยู่ที่ `event_table_group` |
| โต๊ะที่สร้างจากกลุ่ม | เก็บที่ `event_table` โดยชี้ `eventTableGroupId` → event_table_group |
| ลากวาง | ตำแหน่งอยู่ที่ **กลุ่ม** — `event_table_group.positionX`, `positionY` — **move ทั้งกลุ่ม** ไม่ใช่ move แค่โต๊ะใดโต๊ะหนึ่ง |
| โครงสร้าง | Event → EventTableGroup (hasMany) → EventTable (belongsTo group), EventTable → EventSeat → GuestList |

---

## 8. คำอธิบายสำหรับ Frontend (Prompt / Spec)

ส่วนนี้ใช้เป็น spec หรือ prompt สำหรับทีม Frontend ในการ implement ฟีเจอร์ Custom Table Layout

---

### 8.1 การตัดสินใจแสดงโหมด Custom Layout

- **ตรวจจาก Event**: ถ้า `event.isCustomLayout === true` ให้แสดงโหมด "จัดผังแบบกำหนดเอง (Custom Layout)"
- **เมื่อสร้าง/แก้ไข Event**: มีช่องติ๊ก (checkbox) เช่น "ใช้ custom layout" — ค่าที่ส่งไปบันทึกที่ `event.isCustomLayout` (สร้าง/อัปเดต Event API ต้องรองรับฟิลด์นี้)

---

### 8.2 UI สำหรับจัดการกลุ่ม (Groups)

เมื่อ `isCustomLayout === true`:

1. **ปุ่ม "เพิ่มกลุ่ม"**: แต่ละครั้งที่กด = เพิ่ม 1 ชุด input (1 กลุ่ม) ของใครของมัน
2. **ใน 1 กลุ่ม ให้มี input:**
   - **ประเภทโต๊ะ (tableType)** — dropdown หรือ radio เช่น `"long"`, `"round"` (ส่ง string ตามที่ Backend รองรับ)
   - **จำนวนคนในกลุ่มนี้ (guestTotal)** — number, จำนวนคนรวมของกลุ่มนี้
   - **ความจุต่อโต๊ะ (capacity)** — number, จำนวนคนต่อ 1 โต๊ะ  
     → จำนวนโต๊ะที่ระบบสร้าง = `Math.floor(guestTotal / capacity)` (เช่น guestTotal 100, capacity 10 = 10 โต๊ะ)
   - **จำนวนที่นั่งต่อคอลัมน์ (seatPerColumn)** — number (optional), ใช้จัดเรียงโต๊ะในกลุ่ม
   - **จำนวนแถวต่อกลุ่ม (rowBreak)** — number (optional), เช่น 5 = break ทุก 5 แถว
3. **การส่งไป Backend**: กด "บันทึก" หรือ "เพิ่มกลุ่ม" → เรียก **POST /api/event-table-groups** (ต้องมี auth) ส่ง body ตาม 8.4
4. **การลบกลุ่ม**: มีปุ่มลบในแต่ละกลุ่ม → เรียก **DELETE /api/event-table-groups/:id** (ลบทั้งกลุ่มและทุกโต๊ะในกลุ่ม)

---

### 8.3 Canvas / พื้นที่ลากวาง (Floor Plan)

- **พื้นที่ (canvas)**: มีพื้นที่ที่กำหนด (ขนาดคงที่หรือจาก `layoutCanvasWidth` / `layoutCanvasHeight` ถ้า API ส่งมา) สำหรับวางกลุ่ม
- **แต่ละกลุ่ม = 1 กล่อง/กลุ่มของโต๊ะ**:
  - ตำแหน่งของทั้งกลุ่มมาจาก **`event_table_group.positionX`**, **`event_table_group.positionY`**
  - ตำแหน่งของแต่ละโต๊ะในกลุ่ม: **คำนวณจากตำแหน่งกลุ่ม + offset** ตาม `seatPerColumn`, `rowBreak` และลำดับโต๊ะ (index)  
    ตัวอย่าง: กลุ่มมี positionX, positionY; โต๊ะที่ i ให้วางที่  
    `x = positionX + (i % seatPerColumn) * tableWidth`,  
    `y = positionY + Math.floor(i / seatPerColumn) * tableHeight` (ปรับสูตรตาม grid ที่ต้องการ)
- **ลากวาง (Drag & Drop)**:
  - ผู้ใช้ลาก **ทั้งกลุ่ม** (ไม่ลากทีละโต๊ะ)
  - เมื่อปล่อยเมาส์ → อัปเดตตำแหน่งกลุ่มด้วย **PUT /api/event-table-groups/:id** ส่ง `{ positionX, positionY }` (ค่าพิกัดที่คำนวณได้จาก canvas)
- **ลำดับกลุ่ม**: ใช้ `event_table_group.sortOrder` สำหรับเรียงกลุ่มบน canvas หรือในรายการ (อัปเดตผ่าน PUT เดียวกันได้)

---

### 8.4 API Endpoints (สำหรับ Custom Layout)

**Base URL**: ใช้ตาม environment (เช่น `/api`)

**Auth**: ทุก endpoint ต้องส่ง token (Bearer / header ตามที่ Backend กำหนด)

| Method | Endpoint | คำอธิบาย |
|--------|----------|----------|
| GET | `/event-table-groups/all/:eventId` | ดึงกลุ่มทั้งหมดของ event (ใช้แสดงรายการกลุ่ม + โต๊ะในกลุ่ม) |
| GET | `/event-table-groups/:id` | ดึงกลุ่มตาม id (พร้อม eventTables) |
| POST | `/event-table-groups` | สร้าง 1 กลุ่ม + สร้างหลายโต๊ะตาม guestTotal/capacity |
| PUT | `/event-table-groups/:id` | อัปเดตกลุ่ม (รวม positionX, positionY สำหรับลากวาง) |
| DELETE | `/event-table-groups/:id` | ลบกลุ่มและทุกโต๊ะในกลุ่ม |

**POST /event-table-groups — Request Body (สร้างกลุ่ม)**

```json
{
  "eventId": "uuid-of-event",
  "tableType": "long",
  "guestTotal": 100,
  "capacity": 10,
  "seatPerColumn": 2,
  "rowBreak": 5,
  "positionX": null,
  "positionY": null,
  "sortOrder": null
}
```

- **บังคับ**: `eventId`, `guestTotal`, `capacity`
- **optional**: `tableType`, `seatPerColumn`, `rowBreak`, `positionX`, `positionY`, `sortOrder`
- กติกา: `guestTotal >= capacity`, ทั้งคู่เป็นจำนวนเต็มบวก

**POST /event-table-groups — Response (201)**

```json
{
  "message": "success",
  "data": {
    "id": "uuid",
    "eventId": "uuid",
    "tableType": "long",
    "guestTotal": 100,
    "capacity": 10,
    "seatPerColumn": 2,
    "rowBreak": 5,
    "positionX": null,
    "positionY": null,
    "sortOrder": 1,
    "eventTables": [
      { "id": "...", "seatName": "Custom-xxxxxxxx-1", "used": 0, "capacity": 10, "eventId": "...", "eventTableGroupId": "..." },
      ...
    ]
  }
}
```

**PUT /event-table-groups/:id — Request Body (อัปเดต เช่น หลังลากวาง)**

```json
{
  "positionX": 120.5,
  "positionY": 80.25
}
```

หรือส่งฟิลด์อื่นที่อนุญาต: `tableType`, `guestTotal`, `capacity`, `seatPerColumn`, `rowBreak`, `sortOrder`

**GET /event-table-groups/all/:eventId — Response (200)**

```json
{
  "message": "success",
  "data": [
    {
      "id": "group-uuid",
      "eventId": "event-uuid",
      "tableType": "long",
      "guestTotal": 100,
      "capacity": 10,
      "seatPerColumn": 2,
      "rowBreak": 5,
      "positionX": 50,
      "positionY": 30,
      "sortOrder": 1,
      "eventTables": [ /* array of event_table */ ]
    }
  ]
}
```

- ใช้ `data` เป็นแหล่ง truth สำหรับแสดงกลุ่มและตำแหน่งบน canvas
- ตำแหน่งแต่ละโต๊ะในกลุ่มคำนวณจาก `group.positionX/Y` + offset ตาม `seatPerColumn`, `rowBreak`, index

---

### 8.5 สรุป Flow สำหรับ Frontend

1. **โหลด Event** → ถ้า `event.isCustomLayout === true` แสดง UI Custom Layout
2. **โหลดกลุ่ม** → `GET /event-table-groups/all/:eventId` → แสดงรายการกลุ่ม + canvas
3. **เพิ่มกลุ่ม** → แสดงฟอร์ม (tableType, guestTotal, capacity, seatPerColumn, rowBreak) → **POST /event-table-groups** → อัปเดตรายการ/ canvas
4. **ลากวางกลุ่มบน canvas** → คำนวณ positionX, positionY ใหม่ → **PUT /event-table-groups/:id** ส่ง `{ positionX, positionY }`
5. **ลบกลุ่ม** → **DELETE /event-table-groups/:id** → อัปเดตรายการ/ canvas
6. **การวาดตำแหน่งโต๊ะ**: แต่ละกลุ่มวาดที่ (positionX, positionY); แต่ละโต๊ะในกลุ่มวาดที่ position กลุ่ม + offset ตาม seatPerColumn, rowBreak และ index

---

### 8.6 หมายเหตุสำหรับ Frontend

- **จำนวนโต๊ะ**: Backend สร้างให้อัตโนมัติจาก `guestTotal / capacity` (floor) ไม่ต้องส่งรายการโต๊ะทีละตัว
- **ชื่อโต๊ะ (seatName)**: Backend ตั้งให้เป็นรูปแบบเช่น `Custom-{groupId8}-{i}` ใช้แสดงหรืออ้างอิงได้
- **การย้ายตำแหน่ง**: ย้ายทั้งกลุ่มเท่านั้น ไม่มี API ย้ายทีละโต๊ะ (ตำแหน่งระดับโต๊ะคำนวณจากกลุ่ม)
- **Error**: ตรวจจาก status (4xx/5xx) และ body เช่น `{ message, error }` เพื่อแสดงข้อความแจ้งผู้ใช้
