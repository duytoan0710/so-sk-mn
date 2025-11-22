
import React, { useState, useCallback, useMemo } from 'react';
import { ChildHealthRecord, VaccinationStatus, SpecialistExam, EyeExam } from './types';
import Header from './components/Header';
import StudentListView from './views/StudentListView';
import StudentDetailView from './views/StudentDetailView';
import DigitalSignatures from './views/DigitalSignatures';
import BulkImport from './views/BulkImport';
import MainNavigation from './components/MainNavigation';
import { evaluateNutritionStatus } from './services/nutritionService';

const createInitialRecord = (): ChildHealthRecord => {
  const initialVaccinations = [
    { name: 'BCG (phòng lao)', doses: [{ doseName: 'Mũi 1', status: VaccinationStatus.Unknown }] },
    { 
      name: 'Viêm gan B', 
      doses: [
        { doseName: 'Sơ sinh', status: VaccinationStatus.Unknown },
        { doseName: 'Mũi 1', status: VaccinationStatus.Unknown },
        { doseName: 'Mũi 2', status: VaccinationStatus.Unknown },
        { doseName: 'Mũi 3', status: VaccinationStatus.Unknown }
      ] 
    },
    { name: 'Bạch hầu, ho gà, uốn ván', doses: [{ doseName: 'Mũi 1', status: VaccinationStatus.Unknown }, { doseName: 'Mũi 2', status: VaccinationStatus.Unknown }, { doseName: 'Mũi 3', status: VaccinationStatus.Unknown }] },
    { name: 'Bại liệt', doses: [{ doseName: 'Mũi 1', status: VaccinationStatus.Unknown }, { doseName: 'Mũi 2', status: VaccinationStatus.Unknown }, { doseName: 'Mũi 3', status: VaccinationStatus.Unknown }] },
    { name: 'Sởi', doses: [{ doseName: 'Mũi 1', status: VaccinationStatus.Unknown }] },
    { name: 'Viêm não Nhật Bản B', doses: [{ doseName: 'Mũi 1', status: VaccinationStatus.Unknown }, { doseName: 'Mũi 2', status: VaccinationStatus.Unknown }, { doseName: 'Mũi 3', status: VaccinationStatus.Unknown }] },
  ];

  return {
    id: Date.now().toString() + Math.random().toString(36).substring(2),
    recordId: '',
    schoolYear: '',
    preschoolStage: '',
    personalInfo: { fullName: '', dob: '', gender: '', school: '', class: '', insuranceCode: '', address: '', city: '', photo: null },
    familyInfo: {
      father: { fullName: '', occupation: '', phone: '', address: '' },
      mother: { fullName: '', occupation: '', phone: '', address: '' },
      birthOrder: 0, totalChildren: 0
    },
    healthHistory: { 
      birthCondition: [], 
      maternalHealthIssues: '', 
      preExistingConditions: [], 
      currentTreatments: '', 
      otherHealthNotes: '',
      pastIllnesses: [],
      allergyDetails: '',
      psychologicalNotes: '',
    },
    vaccinations: initialVaccinations,
    growthCheckups: [],
    healthEvents: [],
    specialistExams: [],
    monthlySignatures: [],
  };
};

// FIX: The type for `demoData` was incorrectly defined as an intersection of an object type and an array type.
// It should be an array of objects, where each object is of an intersection type.
// Wrapping the object type in parentheses `(Omit<...> & { ... })` before the `[]` corrects the definition.
const demoData: (Omit<ChildHealthRecord, 'specialistExams' | 'monthlySignatures'> & { specialistExams: any[], monthlySignatures: any[] })[] = [
  // Nhà trẻ
  {
    ...createInitialRecord(),
    id: '079220120005',
    recordId: 'SYTMN079220120005',
    schoolYear: '2024-2025',
    preschoolStage: 'Nhà trẻ',
    personalInfo: { fullName: 'HOÀNG VĂN ĐỨC', dob: '2022-01-20', gender: 'Nam', school: 'Mầm non Họa Mi', class: 'Chồi 1', insuranceCode: 'HS4797967890123', address: '212 Đường MNO, Quận 8', city: 'TP. Hồ Chí Minh', photo: null },
    familyInfo: { father: { fullName: 'Hoàng Văn Mạnh', occupation: 'Bộ đội', phone: '0923456789', address: '212 Đường MNO, Quận 8' }, mother: { fullName: 'Vũ Thị Nhung', occupation: 'Giáo viên', phone: '0977654321', address: '212 Đường MNO, Quận 8' }, birthOrder: 2, totalChildren: 2 },
    growthCheckups: [
      { id: 'gc1', date: '2024-09-05', ageInMonths: 31, height: 90, weight: 13.5, practitionerName: 'Cô giáo Mai', practitionerSignature: 'Nguyễn Thị Mai', nutritionStatus: [] },
      { id: 'gc2', date: '2024-12-05', ageInMonths: 34, height: 92, weight: 14.1, practitionerName: 'Cô giáo Mai', practitionerSignature: 'Nguyễn Thị Mai', nutritionStatus: [] }
    ]
  },
  {
    ...createInitialRecord(),
    id: '079210707011',
    recordId: 'SYTMN079210707011',
    schoolYear: '2024-2025',
    preschoolStage: 'Nhà trẻ',
    personalInfo: { fullName: 'HỒ HOÀNG PHÚC', dob: '2021-07-07', gender: 'Nam', school: 'Mầm non Họa Mi', class: 'Chồi 1', insuranceCode: 'HS4797923456780', address: '888 Đường DEF, Quận 2', city: 'TP. Hồ Chí Minh', photo: null },
    familyInfo: { father: { fullName: 'Hồ Văn Trung', occupation: 'Xây dựng', phone: '0990123456', address: '888 Đường DEF, Quận 2' }, mother: { fullName: 'Nguyễn Thảo Nguyên', occupation: 'Y tá', phone: '0911098765', address: '888 Đường DEF, Quận 2' }, birthOrder: 1, totalChildren: 2 },
    growthCheckups: [
      { id: 'gc_hhp1', date: '2024-09-06', ageInMonths: 38, height: 95, weight: 14.5, practitionerName: 'Cô giáo Mai', practitionerSignature: 'Nguyễn Thị Mai', nutritionStatus: [] },
      { id: 'gc_hhp2', date: '2024-12-10', ageInMonths: 41, height: 97, weight: 15.0, practitionerName: 'Cô giáo Mai', practitionerSignature: 'Nguyễn Thị Mai', nutritionStatus: [] }
    ]
  },
  {
    ...createInitialRecord(),
    id: '079220215018',
    recordId: 'SYTMN079220215018',
    schoolYear: '2024-2025',
    preschoolStage: 'Nhà trẻ',
    personalInfo: { fullName: 'LÊ AN NHIÊN', dob: '2022-02-15', gender: 'Nữ', school: 'Mầm non Họa Mi', class: 'Chồi 1', insuranceCode: 'HS4797911223344', address: '15 Bùi Viện, Quận 1', city: 'TP. Hồ Chí Minh', photo: null },
    familyInfo: { father: { fullName: 'Lê Minh', occupation: 'Kinh doanh', phone: '0905123456', address: '15 Bùi Viện, Quận 1' }, mother: { fullName: 'Trần Thanh Thảo', occupation: 'Thiết kế', phone: '0905654321', address: '15 Bùi Viện, Quận 1' }, birthOrder: 1, totalChildren: 1 },
    growthCheckups: [
      { id: 'gc_lan_1', date: '2022-08-15', ageInMonths: 6, height: 68, weight: 7.5, practitionerName: 'BS. Thảo', practitionerSignature: 'Trần Thanh Thảo', nutritionStatus: [] },
      { id: 'gc_lan_2', date: '2023-02-15', ageInMonths: 12, height: 76, weight: 9.0, practitionerName: 'BS. Thảo', practitionerSignature: 'Trần Thanh Thảo', nutritionStatus: [] },
      { id: 'gc_lan_3', date: '2023-08-20', ageInMonths: 18, height: 82, weight: 10.5, practitionerName: 'BS. Thảo', practitionerSignature: 'Trần Thanh Thảo', nutritionStatus: [] },
      { id: 'gc_lan_4', date: '2024-02-16', ageInMonths: 24, height: 86, weight: 11.8, practitionerName: 'BS. Thảo', practitionerSignature: 'Trần Thanh Thảo', nutritionStatus: [] },
      { id: 'gc_lan1', date: '2024-09-05', ageInMonths: 30, height: 89, weight: 12.8, practitionerName: 'Cô giáo Mai', practitionerSignature: 'Nguyễn Thị Mai', nutritionStatus: [] },
      { id: 'gc_lan2', date: '2024-12-05', ageInMonths: 33, height: 91, weight: 13.5, practitionerName: 'Cô giáo Mai', practitionerSignature: 'Nguyễn Thị Mai', nutritionStatus: [] }
    ]
  },
  {
    ...createInitialRecord(),
    id: '079210922002',
    recordId: '',
    schoolYear: '2025-2026',
    preschoolStage: 'Nhà trẻ',
    personalInfo: { fullName: 'TRẦN THỊ BÌNH', dob: '2021-09-22', gender: 'Nữ', school: 'Mầm non Họa Mi', class: 'Chồi 2', insuranceCode: 'HS4797934567890', address: '456 Đường DEF, Phường 5, Quận 3', city: 'TP. Hồ Chí Minh', photo: null },
    familyInfo: { father: { fullName: 'Trần Văn Long', occupation: 'Nhân viên văn phòng', phone: '0912345678', address: '456 Đường DEF, Phường 5, Quận 3' }, mother: { fullName: 'Lê Thị Hoa', occupation: 'Nội trợ', phone: '0987654321', address: '456 Đường DEF, Phường 5, Quận 3' }, birthOrder: 2, totalChildren: 2 },
    growthCheckups: [
      { id: 'gc_ttb1', date: '2025-09-10', ageInMonths: 48, height: 101, weight: 15.8, practitionerName: 'Cô giáo An', practitionerSignature: 'Nguyễn Thị An', nutritionStatus: [] },
      { id: 'gc_ttb2', date: '2025-12-15', ageInMonths: 51, height: 103, weight: 16.4, practitionerName: 'Cô giáo An', practitionerSignature: 'Nguyễn Thị An', nutritionStatus: [] }
    ]
  },
  {
    ...createInitialRecord(),
    id: '079211105007',
    recordId: '',
    schoolYear: '2025-2026',
    preschoolStage: 'Nhà trẻ',
    personalInfo: { fullName: 'ĐẶNG MINH TUẤN', dob: '2021-11-05', gender: 'Nam', school: 'Mầm non Họa Mi', class: 'Chồi 2', insuranceCode: 'HS4797989012345', address: '444 Đường STU, Gò Vấp', city: 'TP. Hồ Chí Minh', photo: null },
    familyInfo: { father: { fullName: 'Đặng Văn Nam', occupation: 'Kinh doanh', phone: '0956789012', address: '444 Đường STU, Gò Vấp' }, mother: { fullName: 'Bùi Thị Yến', occupation: 'Nhân viên bán hàng', phone: '0955432109', address: '444 Đường STU, Gò Vấp' }, birthOrder: 1, totalChildren: 1 },
    growthCheckups: [
      { id: 'gc_dmt1', date: '2025-09-10', ageInMonths: 46, height: 100, weight: 15.5, practitionerName: 'Cô giáo An', practitionerSignature: 'Nguyễn Thị An', nutritionStatus: [] },
      { id: 'gc_dmt2', date: '2025-12-15', ageInMonths: 49, height: 102, weight: 16.1, practitionerName: 'Cô giáo An', practitionerSignature: 'Nguyễn Thị An', nutritionStatus: [] }
    ]
  },
  {
    ...createInitialRecord(),
    id: '079211212015',
    recordId: '',
    schoolYear: '2025-2026',
    preschoolStage: 'Nhà trẻ',
    personalInfo: { fullName: 'PHẠM VIỆT HOÀNG', dob: '2021-12-12', gender: 'Nam', school: 'Mầm non Họa Mi', class: 'Chồi 2', insuranceCode: 'HS4797967801234', address: '321 Đường PQR, Bình Tân', city: 'TP. Hồ Chí Minh', photo: null },
    familyInfo: { father: { fullName: 'Phạm Nhật Vượng', occupation: 'Doanh nhân', phone: '0945678901', address: '321 Đường PQR, Bình Tân' }, mother: { fullName: 'Trần Thị Hằng', occupation: 'Luật sư', phone: '0954321098', address: '321 Đường PQR, Bình Tân' }, birthOrder: 1, totalChildren: 2 },
    growthCheckups: [
      { id: 'gc_pvh1', date: '2025-09-10', ageInMonths: 45, height: 99, weight: 15.2, practitionerName: 'Cô giáo An', practitionerSignature: 'Nguyễn Thị An', nutritionStatus: [] },
      { id: 'gc_pvh2', date: '2025-12-15', ageInMonths: 48, height: 101, weight: 15.8, practitionerName: 'Cô giáo An', practitionerSignature: 'Nguyễn Thị An', nutritionStatus: [] }
    ]
  },
   {
    ...createInitialRecord(),
    id: '079210810016',
    recordId: '',
    schoolYear: '2025-2026',
    preschoolStage: 'Nhà trẻ',
    personalInfo: { fullName: 'NGÔ BẢO CHÂU', dob: '2021-08-10', gender: 'Nữ', school: 'Mầm non Họa Mi', class: 'Chồi 2', insuranceCode: 'HS4797955667788', address: '10 Võ Văn Tần, Quận 3', city: 'TP. Hồ Chí Minh', photo: null },
    familyInfo: { father: { fullName: 'Ngô Văn Sĩ', occupation: 'Bác sĩ', phone: '0908123789', address: '10 Võ Văn Tần, Quận 3' }, mother: { fullName: 'Lê Thị Kim Ngân', occupation: 'Dược sĩ', phone: '0908987123', address: '10 Võ Văn Tần, Quận 3' }, birthOrder: 2, totalChildren: 2 },
    growthCheckups: [
      { id: 'gc_nbc1', date: '2025-09-10', ageInMonths: 49, height: 102, weight: 16.0, practitionerName: 'Cô giáo An', practitionerSignature: 'Nguyễn Thị An', nutritionStatus: [] },
      { id: 'gc_nbc2', date: '2025-12-15', ageInMonths: 52, height: 104, weight: 16.6, practitionerName: 'Cô giáo An', practitionerSignature: 'Nguyễn Thị An', nutritionStatus: [] }
    ]
  },
  {
    ...createInitialRecord(),
    id: '079220418009',
    recordId: '',
    schoolYear: '2025-2026',
    preschoolStage: 'Nhà trẻ',
    personalInfo: { fullName: 'PHAN THANH SƠN', dob: '2022-04-18', gender: 'Nam', school: 'Mầm non Họa Mi', class: 'Mầm 3', insuranceCode: 'HS4797901234567', address: '666 Đường YZ, Bình Thạnh', city: 'TP. Hồ Chí Minh', photo: null },
    familyInfo: { father: { fullName: 'Phan Văn Hải', occupation: 'Giảng viên', phone: '0978901234', address: '666 Đường YZ, Bình Thạnh' }, mother: { fullName: 'Lê Thị Thu Thủy', occupation: 'Bác sĩ', phone: '0933210987', address: '666 Đường YZ, Bình Thạnh' }, birthOrder: 1, totalChildren: 1 },
    growthCheckups: [
      { id: 'gc_pts1', date: '2025-09-12', ageInMonths: 41, height: 97, weight: 14.8, practitionerName: 'Cô giáo Lan', practitionerSignature: 'Vũ Thị Lan', nutritionStatus: [] },
      { id: 'gc_pts2', date: '2025-12-18', ageInMonths: 44, height: 99, weight: 15.3, practitionerName: 'Cô giáo Lan', practitionerSignature: 'Vũ Thị Lan', nutritionStatus: [] }
    ]
  },
  {
    ...createInitialRecord(),
    id: '079220301013',
    recordId: '',
    schoolYear: '2025-2026',
    preschoolStage: 'Nhà trẻ',
    personalInfo: { fullName: 'TRỊNH QUỐC BẢO', dob: '2022-03-01', gender: 'Nam', school: 'Mầm non Họa Mi', class: 'Mầm 3', insuranceCode: 'HS4797945678012', address: '111 Đường JKL, Thủ Đức', city: 'TP. Hồ Chí Minh', photo: null },
    familyInfo: { father: { fullName: 'Trịnh Công Sơn', occupation: 'Nhiếp ảnh gia', phone: '0912345678', address: '111 Đường JKL, Thủ Đức' }, mother: { fullName: 'Võ Đông Vy', occupation: 'Nhà báo', phone: '0987654321', address: '111 Đường JKL, Thủ Đức' }, birthOrder: 2, totalChildren: 2 },
    growthCheckups: [
      { id: 'gc_tqb1', date: '2025-09-12', ageInMonths: 42, height: 98, weight: 15.0, practitionerName: 'Cô giáo Lan', practitionerSignature: 'Vũ Thị Lan', nutritionStatus: [] },
      { id: 'gc_tqb2', date: '2025-12-18', ageInMonths: 45, height: 100, weight: 15.5, practitionerName: 'Cô giáo Lan', practitionerSignature: 'Vũ Thị Lan', nutritionStatus: [] }
    ]
  },
  // Mẫu giáo
  {
    ...createInitialRecord(),
    id: '079200510001',
    recordId: 'SYTMN079200510001',
    schoolYear: '2024-2025',
    preschoolStage: 'Mẫu giáo',
    personalInfo: { fullName: 'NGUYỄN VĂN AN', dob: '2020-05-10', gender: 'Nam', school: 'Mầm non Họa Mi', class: 'Lá 1', insuranceCode: 'HS4797923456789', address: '123 Đường ABC, Phường 1, Quận 1', city: 'TP. Hồ Chí Minh', photo: null },
    familyInfo: { father: { fullName: 'Nguyễn Văn Ba', occupation: 'Kỹ sư', phone: '0903123456', address: '123 Đường ABC, Phường 1, Quận 1' }, mother: { fullName: 'Trần Thị Lan', occupation: 'Giáo viên', phone: '0908765432', address: '123 Đường ABC, Phường 1, Quận 1' }, birthOrder: 1, totalChildren: 1 },
    growthCheckups: [
      { id: 'gc_nva1', date: '2021-05-15', ageInMonths: 12, height: 80, weight: 10.2, practitionerName: 'BS. Hùng', practitionerSignature: 'BS. Hùng', nutritionStatus: [] },
      { id: 'gc_nva2', date: '2021-11-12', ageInMonths: 18, height: 85, weight: 11.5, practitionerName: 'BS. Hùng', practitionerSignature: 'BS. Hùng', nutritionStatus: [] },
      { id: 'gc_nva3', date: '2022-05-10', ageInMonths: 24, height: 90, weight: 12.5, practitionerName: 'BS. Lan', practitionerSignature: 'BS. Lan', nutritionStatus: [] },
      { id: 'gc_nva4', date: '2023-05-11', ageInMonths: 36, height: 98, weight: 14.5, practitionerName: 'BS. Lan', practitionerSignature: 'BS. Lan', nutritionStatus: [] },
      { id: 'gc_nva5', date: '2024-05-10', ageInMonths: 48, height: 104, weight: 16.5, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] },
      { id: 'gc3', date: '2024-09-01', ageInMonths: 51, height: 105, weight: 17.5, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] },
      { id: 'gc4', date: '2025-01-10', ageInMonths: 56, height: 108, weight: 18.2, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] }
    ],
    healthEvents: [
      { id: 'he1', date: '2024-10-20', initialDiagnosis: 'Sốt nhẹ, ho', treatmentAtSchool: 'Cho uống siro ho, báo phụ huynh', referralLocation: 'Phụ huynh đón về', notes: 'Nhiệt độ 37.8°C, trẻ mệt mỏi.'}
    ],
    specialistExams: [
      {
        id: 'se_nva_1',
        date: '2024-10-15',
        doctorName: 'BS. Trần Minh Anh',
        doctorSignature: 'Trần Minh Anh',
        pediatrics: 'Phát triển thể chất bình thường theo lứa tuổi.',
        ent: 'Viêm họng cấp, không có dấu hiệu bất thường khác.',
        dental: 'Sâu răng hàm dưới, cần theo dõi và vệ sinh răng miệng tốt.',
        other: 'Không có',
        conclusion: 'Sức khỏe ổn định, cần chú ý vệ sinh răng miệng.'
      }
    ]
  },
  {
    ...createInitialRecord(),
    id: '079200115003',
    recordId: 'SYTMN079200115003',
    schoolYear: '2024-2025',
    preschoolStage: 'Mẫu giáo',
    personalInfo: { fullName: 'LÊ MINH KHOA', dob: '2020-01-15', gender: 'Nam', school: 'Mầm non Họa Mi', class: 'Lá 1', insuranceCode: 'HS4797945678901', address: '789 Đường GHI, Phường 10, Quận 5', city: 'TP. Hồ Chí Minh', photo: null },
    familyInfo: { father: { fullName: 'Lê Văn Tâm', occupation: 'Bác sĩ', phone: '0939112233', address: '789 Đường GHI, Phường 10, Quận 5' }, mother: { fullName: 'Phạm Thị Cúc', occupation: 'Dược sĩ', phone: '0945445566', address: '789 Đường GHI, Phường 10, Quận 5' }, birthOrder: 1, totalChildren: 2 },
    growthCheckups: [
      { id: 'gc_lmk_1', date: '2021-01-20', ageInMonths: 12, height: 80, weight: 10.5, practitionerName: 'Phụ huynh tự theo dõi', practitionerSignature: 'Lê Văn Tâm', nutritionStatus: [] },
      { id: 'gc_lmk_2', date: '2022-01-18', ageInMonths: 24, height: 91, weight: 13, practitionerName: 'Phụ huynh tự theo dõi', practitionerSignature: 'Lê Văn Tâm', nutritionStatus: [] },
      { id: 'gc_lmk_3', date: '2023-01-15', ageInMonths: 36, height: 99, weight: 15, practitionerName: 'Phụ huynh tự theo dõi', practitionerSignature: 'Lê Văn Tâm', nutritionStatus: [] },
      { id: 'gc_lmk_4', date: '2024-01-15', ageInMonths: 48, height: 105, weight: 17, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] },
      { id: 'gc_lmk1', date: '2024-09-01', ageInMonths: 55, height: 107, weight: 18.0, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] },
      { id: 'gc_lmk2', date: '2025-01-10', ageInMonths: 60, height: 110, weight: 18.8, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] }
    ],
    healthEvents: [
      { id: 'he_lmk1', date: '2024-09-30', initialDiagnosis: 'Bị ngã, trầy xước nhẹ ở đầu gối', treatmentAtSchool: 'Rửa sạch vết thương bằng nước muối sinh lý, sát khuẩn', referralLocation: 'Không', notes: 'Vết thương nhỏ, không chảy máu nhiều.' }
    ],
    specialistExams: [
        {
            id: 'se_lmk_1',
            date: '2025-02-18',
            doctorName: 'BS. Phạm Thị Cúc',
            doctorSignature: 'Phạm Thị Cúc',
            pediatrics: 'Phát triển tốt, cân nặng và chiều cao đạt chuẩn.',
            ent: 'Bình thường.',
            dental: 'Bình thường.',
            other: 'Không có.',
            conclusion: 'Sức khỏe tốt.'
        }
    ]
  },
  {
    ...createInitialRecord(),
    id: '079200819006',
    recordId: 'SYTMN079200819006',
    schoolYear: '2024-2025',
    preschoolStage: 'Mẫu giáo',
    personalInfo: { fullName: 'VŨ THỊ LAN ANH', dob: '2020-08-19', gender: 'Nữ', school: 'Mầm non Họa Mi', class: 'Lá 1', insuranceCode: 'HS4797978901234', address: '333 Đường PQR, Quận 12', city: 'TP. Hồ Chí Minh', photo: null },
    familyInfo: { father: { fullName: 'Vũ Văn Kiên', occupation: 'Kỹ sư', phone: '0945678901', address: '333 Đường PQR, Quận 12' }, mother: { fullName: 'Ngô Thị Thảo', occupation: 'Kế toán', phone: '0966543210', address: '333 Đường PQR, Quận 12' }, birthOrder: 1, totalChildren: 2 },
    growthCheckups: [
      { id: 'gc_vtla1', date: '2024-09-01', ageInMonths: 48, height: 102, weight: 16.5, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] },
      { id: 'gc_vtla2', date: '2025-01-10', ageInMonths: 53, height: 105, weight: 17.1, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] }
    ],
    healthEvents: [
      { id: 'he_vtla1', date: '2024-11-15', initialDiagnosis: 'Nổi mẩn đỏ ở tay, chân', treatmentAtSchool: 'Cách ly, theo dõi, báo phụ huynh', referralLocation: 'Phụ huynh đón về đi khám', notes: 'Nghi ngờ bệnh tay chân miệng. Trẻ không sốt.' }
    ]
  },
  {
    ...createInitialRecord(),
    id: '079201030010',
    recordId: 'SYTMN079201030010',
    schoolYear: '2025-2026',
    preschoolStage: 'Mẫu giáo',
    personalInfo: { fullName: 'ĐỖ GIA HÂN', dob: '2020-10-30', gender: 'Nữ', school: 'Mầm non Họa Mi', class: 'Lá 1', insuranceCode: 'HS4797912345678', address: '777 Đường ABC, Phú Nhuận', city: 'TP. Hồ Chí Minh', photo: null },
    familyInfo: { father: { fullName: 'Đỗ Minh Quân', occupation: 'Kiến trúc sư', phone: '0989012345', address: '777 Đường ABC, Phú Nhuận' }, mother: { fullName: 'Trần Ngọc Anh', occupation: 'Nội trợ', phone: '0922109876', address: '777 Đường ABC, Phú Nhuận' }, birthOrder: 3, totalChildren: 3 },
    growthCheckups: [
      { id: 'gc_dgh_1', date: '2021-11-01', ageInMonths: 12, height: 78, weight: 9.5, practitionerName: 'BS. Hoa', practitionerSignature: 'Lê Thị Hoa', nutritionStatus: [] },
      { id: 'gc_dgh_2', date: '2022-10-30', ageInMonths: 24, height: 88, weight: 12.0, practitionerName: 'BS. Hoa', practitionerSignature: 'Lê Thị Hoa', nutritionStatus: [] },
      { id: 'gc_dgh_3', date: '2023-10-28', ageInMonths: 36, height: 96, weight: 14.0, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] },
      { id: 'gc_dgh_4', date: '2024-10-30', ageInMonths: 48, height: 103, weight: 16.0, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] },
      { id: 'gc_dgh1', date: '2025-09-05', ageInMonths: 58, height: 109, weight: 18.5, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] },
      { id: 'gc_dgh2', date: '2026-01-15', ageInMonths: 62, height: 112, weight: 19.2, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] }
    ],
    healthEvents: [
      { id: 'he_dgh1', date: '2025-10-02', initialDiagnosis: 'Đau bụng, buồn nôn', treatmentAtSchool: 'Cho uống nước ấm, nghỉ ngơi tại phòng y tế', referralLocation: 'Theo dõi thêm tại trường', notes: 'Trẻ ăn sáng bình thường, không có dấu hiệu khác.' },
      { id: 'he_dgh2', date: '2026-02-20', initialDiagnosis: 'Chảy máu cam', treatmentAtSchool: 'Sơ cứu ban đầu (ngồi thẳng, bóp mũi), theo dõi', referralLocation: 'Phụ huynh đón về', notes: 'Máu ngừng chảy sau 5 phút.' }
    ],
    specialistExams: [
        {
            id: 'se_dgh_1',
            date: '2025-11-20',
            doctorName: 'BS. Lê Thị Hoa',
            doctorSignature: 'Lê Thị Hoa',
            pediatrics: 'Bình thường, vận động tốt.',
            ent: 'Amidan quá phát độ 2.',
            dental: 'Răng đều, không sâu.',
            other: 'Không có.',
            conclusion: 'Theo dõi tình trạng amidan. Tái khám chuyên khoa Tai Mũi Họng nếu có dấu hiệu khó thở khi ngủ.'
        },
        {
            id: 'se_dgh_2',
            date: '2024-12-01',
            doctorName: 'BS. Nguyễn Văn Hùng',
            doctorSignature: 'Nguyễn Văn Hùng',
            pediatrics: 'Thể trạng tốt, không có vấn đề về nhi khoa.',
            ent: 'Tai, mũi, họng không có dấu hiệu viêm nhiễm.',
            dental: 'Sâu 1 răng hàm, đã trám.',
            other: 'Da liễu: Chàm khô nhẹ ở khuỷu tay.',
            conclusion: 'Sức khỏe tốt. Dưỡng ẩm da thường xuyên.'
        }
    ]
  },
  {
    ...createInitialRecord(),
    id: '079200405014',
    recordId: 'SYTMN079200405014',
    schoolYear: '2024-2025',
    preschoolStage: 'Mẫu giáo',
    personalInfo: { fullName: 'LÝ MỸ DUYÊN', dob: '2020-04-05', gender: 'Nữ', school: 'Mầm non Họa Mi', class: 'Lá 1', insuranceCode: 'HS4797956780123', address: '222 Đường MNO, Quận 11', city: 'TP. Hồ Chí Minh', photo: null },
    familyInfo: { father: { fullName: 'Lý Hùng', occupation: 'Diễn viên', phone: '0934567890', address: '222 Đường MNO, Quận 11' }, mother: { fullName: 'Hoàng Yến', occupation: 'Người mẫu', phone: '0965432109', address: '222 Đường MNO, Quận 11' }, birthOrder: 1, totalChildren: 1 },
    growthCheckups: [
      { id: 'gc_lmd1', date: '2024-09-01', ageInMonths: 52, height: 104, weight: 17.0, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] },
      { id: 'gc_lmd2', date: '2025-01-10', ageInMonths: 57, height: 107, weight: 17.8, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] }
    ]
  },
  {
    ...createInitialRecord(),
    id: '079201111011',
    recordId: 'SYTMN079201111011',
    schoolYear: '2025-2026',
    preschoolStage: 'Mẫu giáo',
    personalInfo: { fullName: 'TRẦN GIA BẢO', dob: '2020-11-11', gender: 'Nam', school: 'Mầm non Họa Mi', class: 'Lá 1', insuranceCode: 'HS4797933445566', address: '11 Sư Vạn Hạnh, Quận 10', city: 'TP. Hồ Chí Minh', photo: null },
    familyInfo: { father: { fullName: 'Trần Quốc Toản', occupation: 'Lái xe', phone: '0903111222', address: '11 Sư Vạn Hạnh, Quận 10' }, mother: { fullName: 'Nguyễn Thị Lành', occupation: 'Công nhân', phone: '0903333444', address: '11 Sư Vạn Hạnh, Quận 10' }, birthOrder: 2, totalChildren: 2 },
    growthCheckups: [
      { id: 'gc_tgb1', date: '2025-09-05', ageInMonths: 58, height: 110, weight: 18.7, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] },
      { id: 'gc_tgb2', date: '2026-01-15', ageInMonths: 62, height: 113, weight: 19.5, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] }
    ]
  },
  {
    ...createInitialRecord(),
    id: '079200312004',
    recordId: 'SYTMN079200312004',
    schoolYear: '2024-2025',
    preschoolStage: 'Mẫu giáo',
    personalInfo: { fullName: 'NGUYỄN THỊ CÚC', dob: '2020-03-12', gender: 'Nữ', school: 'Mầm non Họa Mi', class: 'Lá 2', insuranceCode: 'HS4797956789012', address: '101 Đường JKL, Quận 7', city: 'TP. Hồ Chí Minh', photo: null },
    familyInfo: { father: { fullName: 'Nguyễn Văn Dũng', occupation: 'Tài xế', phone: '0918123456', address: '101 Đường JKL, Quận 7' }, mother: { fullName: 'Đinh Thị Mai', occupation: 'Công nhân', phone: '0988765432', address: '101 Đường JKL, Quận 7' }, birthOrder: 1, totalChildren: 1 },
    growthCheckups: [
      { id: 'gc_ntc1', date: '2024-09-03', ageInMonths: 54, height: 106, weight: 17.3, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] },
      { id: 'gc_ntc2', date: '2025-01-12', ageInMonths: 58, height: 109, weight: 18.0, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] }
    ]
  },
  {
    ...createInitialRecord(),
    id: '079200225008',
    recordId: 'SYTMN079200225008',
    schoolYear: '2024-2025',
    preschoolStage: 'Mẫu giáo',
    personalInfo: { fullName: 'BÙI THỊ THU HÀ', dob: '2020-02-25', gender: 'Nữ', school: 'Mầm non Họa Mi', class: 'Lá 2', insuranceCode: 'HS4797990123456', address: '555 Đường VWX, Tân Bình', city: 'TP. Hồ Chí Minh', photo: null },
    familyInfo: { father: { fullName: 'Bùi Văn Hùng', occupation: 'Lập trình viên', phone: '0967890123', address: '555 Đường VWX, Tân Bình' }, mother: { fullName: 'Phan Thị Diệu', occupation: 'Thiết kế đồ họa', phone: '0944321098', address: '555 Đường VWX, Tân Bình' }, birthOrder: 2, totalChildren: 3 },
    growthCheckups: [
      { id: 'gc_btth1', date: '2024-09-03', ageInMonths: 54, height: 105, weight: 17.1, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] },
      { id: 'gc_btth2', date: '2025-01-12', ageInMonths: 58, height: 108, weight: 17.9, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] }
    ]
  },
  {
    ...createInitialRecord(),
    id: '079200615012',
    recordId: 'SYTMN079200615012',
    schoolYear: '2024-2025',
    preschoolStage: 'Mẫu giáo',
    personalInfo: { fullName: 'MAI ANH THƯ', dob: '2020-06-15', gender: 'Nữ', school: 'Mầm non Họa Mi', class: 'Lá 2', insuranceCode: 'HS4797934567801', address: '999 Đường GHI, Quận 9', city: 'TP. Hồ Chí Minh', photo: null },
    familyInfo: { father: { fullName: 'Mai Tuấn Kiệt', occupation: 'Nhạc sĩ', phone: '0901234567', address: '999 Đường GHI, Quận 9' }, mother: { fullName: 'Phạm Quỳnh Hương', occupation: 'Ca sĩ', phone: '0909876543', address: '999 Đường GHI, Quận 9' }, birthOrder: 1, totalChildren: 1 },
    growthCheckups: [
      { id: 'gc_mat1', date: '2024-09-03', ageInMonths: 51, height: 104, weight: 16.8, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] },
      { id: 'gc_mat2', date: '2025-01-12', ageInMonths: 55, height: 107, weight: 17.5, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] }
    ]
  },
  {
    ...createInitialRecord(),
    id: '079190101001',
    recordId: 'SYTMN079190101001',
    schoolYear: '2025-2026',
    preschoolStage: 'Mẫu giáo',
    personalInfo: { fullName: 'VÕ MINH KHANG', dob: '2019-01-01', gender: 'Nam', school: 'Mầm non Họa Mi', class: 'Lá 3', insuranceCode: 'HS4797988776655', address: '30/4 đường Xô Viết Nghệ Tĩnh, Bình Thạnh', city: 'TP. Hồ Chí Minh', photo: null },
    familyInfo: { father: { fullName: 'Võ Thành Tâm', occupation: 'Quản lý dự án', phone: '0913123123', address: '30/4 đường Xô Viết Nghệ Tĩnh, Bình Thạnh' }, mother: { fullName: 'Huỳnh Thị Bích Trâm', occupation: 'Kinh doanh online', phone: '0913456456', address: '30/4 đường Xô Viết Nghệ Tĩnh, Bình Thạnh' }, birthOrder: 1, totalChildren: 1 },
    growthCheckups: [
      { id: 'gc_vmk1', date: '2025-09-08', ageInMonths: 80, height: 120, weight: 22.0, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] },
      { id: 'gc_vmk2', date: '2026-01-20', ageInMonths: 84, height: 123, weight: 22.8, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] }
    ]
  },
  {
    ...createInitialRecord(),
    id: '079190520002',
    recordId: 'SYTMN079190520002',
    schoolYear: '2025-2026',
    preschoolStage: 'Mẫu giáo',
    personalInfo: { fullName: 'ĐINH BẢO NGỌC', dob: '2019-05-20', gender: 'Nữ', school: 'Mầm non Họa Mi', class: 'Lá 3', insuranceCode: 'HS4797977665544', address: '200 Pasteur, Quận 3', city: 'TP. Hồ Chí Minh', photo: null },
    familyInfo: { father: { fullName: 'Đinh Tiến Dũng', occupation: 'Giáo viên', phone: '0988111222', address: '200 Pasteur, Quận 3' }, mother: { fullName: 'Hà Thị Thu', occupation: 'Nội trợ', phone: '0988333444', address: '200 Pasteur, Quận 3' }, birthOrder: 2, totalChildren: 2 },
    growthCheckups: [
      { id: 'gc_dbn1', date: '2025-09-08', ageInMonths: 76, height: 118, weight: 21.0, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] },
      { id: 'gc_dbn2', date: '2026-01-20', ageInMonths: 80, height: 121, weight: 21.7, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] }
    ]
  },
  {
    ...createInitialRecord(),
    id: '079190909003',
    recordId: 'SYTMN079190909003',
    schoolYear: '2025-2026',
    preschoolStage: 'Mẫu giáo',
    personalInfo: { fullName: 'LƯƠNG THẾ VINH', dob: '2019-09-09', gender: 'Nam', school: 'Mầm non Họa Mi', class: 'Lá 3', insuranceCode: 'HS4797966554433', address: '99 Nguyễn Huệ, Quận 1', city: 'TP. Hồ Chí Minh', photo: null },
    familyInfo: { father: { fullName: 'Lương Mạnh Hải', occupation: 'Kiến trúc sư', phone: '0977888999', address: '99 Nguyễn Huệ, Quận 1' }, mother: { fullName: 'Châu Tấn', occupation: 'Luật sư', phone: '0977111000', address: '99 Nguyễn Huệ, Quận 1' }, birthOrder: 1, totalChildren: 2 },
    growthCheckups: [
      { id: 'gc_ltv1', date: '2025-09-08', ageInMonths: 72, height: 116, weight: 20.5, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] },
      { id: 'gc_ltv2', date: '2026-01-20', ageInMonths: 76, height: 119, weight: 21.3, practitionerName: 'Y tế trường', practitionerSignature: 'Y tế', nutritionStatus: [] }
    ]
  }
];

const migrateSpecialistExams = (oldExams: any[]): SpecialistExam[] => {
  return oldExams.map((exam, index) => {
    let otherName = '';
    let otherFindings = exam.other || '';
    if (exam.other && exam.other.includes(':')) {
      const parts = exam.other.split(':');
      otherName = parts[0].trim();
      otherFindings = parts.slice(1).join(':').trim();
    }

    const doctor = exam.doctorName || '';
    const signature = exam.doctorSignature || doctor;

    return {
      id: exam.id || `se-${Date.now()}-${index}`,
      date: exam.date,
      pediatrics: {
        conclusion: exam.pediatrics || '',
        circulation: '', respiratory: '', digestion: '', urogenital: '', neuropsychiatric: '', otherClinical: '',
        doctorName: doctor, doctorSignature: signature,
      },
      ent: {
        conclusion: exam.ent || '',
        hearingLeftNormal: '', hearingLeftWhisper: '', hearingRightNormal: '', hearingRightWhisper: '', entDiseases: '',
        doctorName: doctor, doctorSignature: signature,
      },
      dental: {
        conclusion: exam.dental || '',
        upperJaw: '', lowerJaw: '', dentalDiseases: '',
        doctorName: doctor, doctorSignature: signature,
      },
      eye: {
        visionWithoutGlassesRight: '', visionWithoutGlassesLeft: '', visionWithGlassesRight: '', visionWithGlassesLeft: '',
        eyeDiseases: '', conclusion: '',
        doctorName: doctor, doctorSignature: signature,
      },
      other: {
        name: otherName,
        findings: otherFindings,
        conclusion: exam.conclusion || '',
        doctorName: doctor, doctorSignature: signature,
      }
    };
  });
};


const initialRecords: ChildHealthRecord[] = demoData.map(record => ({
  ...record,
  specialistExams: migrateSpecialistExams(record.specialistExams),
}));


const processedDemoData = initialRecords.map(record => ({
    ...record,
    growthCheckups: record.growthCheckups.map(checkup => ({
        ...checkup,
        // FIX: Explicitly cast weight and height to numbers to match the service function's signature.
        // The GrowthCheckup type allows for `''` for empty inputs, but the evaluation function expects numbers.
        nutritionStatus: evaluateNutritionStatus(
            record.personalInfo.gender,
            checkup.ageInMonths,
            Number(checkup.weight),
            Number(checkup.height)
        )
    }))
}));

export type MainView = 'students' | 'signatures' | 'utilities';

const App: React.FC = () => {
  const [healthRecords, setHealthRecords] = useState<ChildHealthRecord[]>(processedDemoData);
  const [mainView, setMainView] = useState<MainView>('students');
  const [currentView, setCurrentView] = useState<'list' | 'detail'>('list');
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [schoolYearFilter, setSchoolYearFilter] = useState('2025-2026');

  const uniqueSchoolYears = useMemo(() => {
    const years = new Set(healthRecords.map(r => r.schoolYear).filter(Boolean));
    return [...years].sort((a: string, b: string) => b.localeCompare(a));
  }, [healthRecords]);

  const handleSelectStudent = useCallback((id: string) => {
    setSelectedRecordId(id);
    setCurrentView('detail');
  }, []);

  const handleBackToList = useCallback(() => {
    setSelectedRecordId(null);
    setCurrentView('list');
  }, []);
  
  const handleGenerateRecordIds = useCallback((ids: string[]) => {
    setHealthRecords(prevRecords => {
      const recordsToUpdate = prevRecords.filter(r => ids.includes(r.id) && !r.recordId);
      if (recordsToUpdate.length === 0) return prevRecords;

      const updatedRecords = [...prevRecords];

      recordsToUpdate.forEach(recordToUpdate => {
        const newId = `SYTMN${recordToUpdate.id}`;
        
        const recordIndex = updatedRecords.findIndex(r => r.id === recordToUpdate.id);
        if (recordIndex !== -1) {
          updatedRecords[recordIndex] = { ...updatedRecords[recordIndex], recordId: newId };
        }
      });
      
      return updatedRecords;
    });
  }, []);

  const setCurrentlySelectedRecord = useCallback((updater: React.SetStateAction<ChildHealthRecord>) => {
    setHealthRecords(prevRecords => 
      prevRecords.map(record => {
        if (record.id === selectedRecordId) {
          return typeof updater === 'function' ? updater(record) : updater;
        }
        return record;
      })
    );
  }, [selectedRecordId]);
  
  const handleNavigate = (view: MainView) => {
    setMainView(view);
    // Reset student view when navigating away
    if (view !== 'students') {
        handleBackToList();
    }
  };
  
  const handleImportComplete = useCallback((updatedRecords: ChildHealthRecord[]) => {
    setHealthRecords(updatedRecords);
    // Switch to student list to see the result
    setMainView('students');
  }, []);

  const activeRecord = healthRecords.find(record => record.id === selectedRecordId);

  const renderMainView = () => {
    switch(mainView) {
        case 'students':
            return currentView === 'list' ? (
              <StudentListView
                records={healthRecords}
                onSelectStudent={handleSelectStudent}
                schoolYearFilter={schoolYearFilter}
                onGenerateRecordIds={handleGenerateRecordIds}
              />
            ) : activeRecord ? (
              <StudentDetailView
                record={activeRecord}
                setRecord={setCurrentlySelectedRecord}
                onBack={handleBackToList}
              />
            ) : (
               <div className="text-center py-10">
                  <h3 className="text-lg font-semibold">Lỗi: Không tìm thấy hồ sơ học sinh</h3>
                  <p className="text-gray-500">Vui lòng quay lại danh sách và thử lại.</p>
                  <button onClick={handleBackToList} className="mt-4 px-4 py-2 bg-teal-500 text-white rounded-md hover:bg-teal-600">
                    Trở về danh sách
                  </button>
               </div>
            );
        case 'signatures':
            return <DigitalSignatures 
                        records={healthRecords} 
                        setRecords={setHealthRecords} 
                        schoolYearFilter={schoolYearFilter} 
                   />;
        case 'utilities':
            return <BulkImport 
                        records={healthRecords}
                        onImportComplete={handleImportComplete} 
                   />;
        default:
            return null;
    }
  }

  return (
    <div className="min-h-screen text-gray-800">
      <Header 
        selectedSchoolYear={schoolYearFilter}
        availableSchoolYears={uniqueSchoolYears}
        onSchoolYearChange={setSchoolYearFilter}
        onNavigate={handleNavigate}
      />
      <MainNavigation activeView={mainView} onNavigate={handleNavigate} />
      <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        {renderMainView()}
      </main>
    </div>
  );
};

export default App;
