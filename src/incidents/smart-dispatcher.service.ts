import { Injectable } from '@nestjs/common';

export interface Hospital {
    name: string;
    distanceKm: number;
    availableBeds: number;
    hasSpecialty: boolean;
}

export interface PatientCase {
    id: string;
    severity: 'CRITICAL' | 'URGENT' | 'STABLE';
    condition: string;
}

@Injectable()
export class SmartDispatcherService {
    /**
     * ค้นหาโรงพยาบาลที่เหมาะสมที่สุดตามหลักการแพทย์ฉุกเฉิน
     * Logic: หากเป็นเคสวิกฤต (Critical) ความสามารถในการรักษา (Capacity/Beds) 
     * มีความสำคัญมากกว่าระยะทาง เพื่อป้องกันการเสียเวลาจากการส่งต่อ (Secondary Transfer)
     */
    findBestHospital(patient: PatientCase, hospitals: Hospital[]) {
        if (hospitals.length === 0) return null;

        // สำหรับเคสวิกฤต เราใช้ระบบคะแนน (Scoring)
        const scoredHospitals = hospitals.map((h) => {
            let score = 0;

            // 1. ความพร้อม (Beds) - สำคัญที่สุดสำหรับ Critical
            if (h.availableBeds > 0) {
                score += patient.severity === 'CRITICAL' ? 100 : 50;
            } else {
                score -= 100; // ห้ามส่งไปถ้าเตียงเต็ม (ยกเว้นไม่มีทางเลือก)
            }

            // 2. ระยะทาง (Distance) - 1km = -10 คะแนน
            score -= h.distanceKm * 10;

            return { ...h, score };
        });

        // เรียงตามคะแนนสูงสุด
        const best = scoredHospitals.sort((a, b) => b.score - a.score)[0];

        // สร้างเหตุผลประกอบ (Reasoning)
        let reason = '';
        if (patient.severity === 'CRITICAL') {
            if (best.availableBeds > 0) {
                reason = `เลือก ${best.name} เพราะมีเตียงว่างพร้อมรับ Definitive Care ทันที แม้จะระยะทาง ${best.distanceKm} กม. แต่ดีกว่าไป รพ. ที่ใกล้กว่าแต่เตียงเต็ม ซึ่งจะทำให้เกิดความล่าช้าจากการ Refer (Secondary Transfer Loss)`;
            } else {
                reason = `เลือก ${best.name} เนื่องจากเป็นจุดที่ใกล้ที่สุดเท่าที่หาได้ แม้สถานะเตียงจะวิกฤต แต่จำเป็นต้องนำส่งเพื่อ Resuscitation เบื้องต้นก่อน`;
            }
        } else {
            reason = `เลือก ${best.name} เนื่องจากเป็นจุดที่เหมาะสมที่สุดในด้านระยะทางและความพร้อมสำหรับเคส ${patient.severity}`;
        }

        return {
            recommendedHospital: best.name,
            distanceKm: best.distanceKm,
            availableBeds: best.availableBeds,
            reasoning: reason,
        };
    }
}
