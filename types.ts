
export interface PersonalInfo {
  fullName: string;
  dob: string;
  gender: 'Nam' | 'Nữ' | '';
  school: string;
  class: string;
  insuranceCode: string;
  address: string;
  city: string;
  photo: string | null;
}

export interface ParentInfo {
  fullName:string;
  occupation: string;
  phone: string;
  address: string;
}

export interface FamilyInfo {
  father: ParentInfo;
  mother: ParentInfo;
  birthOrder: number;
  totalChildren: number;
}

export interface HealthHistory {
  birthCondition: string[];
  maternalHealthIssues: string;
  preExistingConditions: string[];
  currentTreatments: string;
  otherHealthNotes: string;
  // Fields specific to Mẫu giáo
  pastIllnesses?: string[];
  allergyDetails?: string;
  psychologicalNotes?: string;
}

export enum VaccinationStatus {
  Yes = 'Có',
  No = 'Không',
  Unknown = 'Không nhớ rõ',
}

export interface Vaccination {
  name: string;
  doses: { doseName: string; status: VaccinationStatus }[];
}

export interface GrowthCheckup {
  id: string;
  date: string;
  ageInMonths: number;
  height: number | '';
  weight: number | '';
  practitionerName: string;
  practitionerSignature: string;
  nutritionStatus: string[];
  // Mẫu giáo specific fields
  bloodPressure?: string;
  heartRate?: number | '';
}

export interface HealthEvent {
  id: string;
  date: string;
  initialDiagnosis: string;
  treatmentAtSchool: string;
  referralLocation: string;
  notes: string;
}

export interface PediatricsExam {
  circulation: string;
  respiratory: string;
  digestion: string;
  urogenital: string;
  neuropsychiatric: string;
  otherClinical: string;
  conclusion: string;
  doctorName: string;
  doctorSignature: string;
}

export interface EntExam {
  hearingLeftNormal: string;
  hearingLeftWhisper: string;
  hearingRightNormal: string;
  hearingRightWhisper: string;
  entDiseases: string;
  conclusion: string;
  doctorName: string;
  doctorSignature: string;
}

export interface DentalExam {
  upperJaw: string;
  lowerJaw: string;
  dentalDiseases: string;
  conclusion: string;
  doctorName: string;
  doctorSignature: string;
}

export interface EyeExam {
  visionWithoutGlassesRight: string;
  visionWithoutGlassesLeft: string;
  visionWithGlassesRight: string;
  visionWithGlassesLeft: string;
  eyeDiseases: string;
  conclusion: string;
  doctorName: string;
  doctorSignature: string;
}

export interface OtherExam {
    name: string;
    findings: string;
    conclusion: string;
    doctorName: string;
    doctorSignature: string;
}

export interface SpecialistExam {
  id: string;
  date: string;
  pediatrics: PediatricsExam;
  ent: EntExam;
  dental: DentalExam;
  eye: EyeExam;
  other: OtherExam;
}

export type SignatureStatus = 'Chưa ký' | 'Đã ký';

export interface SignatureInfo {
  status: SignatureStatus;
  timestamp: string | null;
  signerName: string;
}

export interface MonthlySignature {
  monthYear: string; // "YYYY-MM"
  teacherSignature: SignatureInfo;
  headmasterSignature: SignatureInfo;
  clerkSignature: SignatureInfo;
  xmlData: string | null;
}


export interface ChildHealthRecord {
  id: string;
  recordId: string;
  schoolYear: string;
  preschoolStage: 'Nhà trẻ' | 'Mẫu giáo' | '';
  personalInfo: PersonalInfo;
  familyInfo: FamilyInfo;
  healthHistory: HealthHistory;
  vaccinations: Vaccination[];
  growthCheckups: GrowthCheckup[];
  healthEvents: HealthEvent[];
  specialistExams: SpecialistExam[];
  monthlySignatures: MonthlySignature[];
}