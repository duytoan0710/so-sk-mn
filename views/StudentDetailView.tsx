
import React, { useState, useMemo } from 'react';
import type { ChildHealthRecord } from '../types';
import GeneralInfo from './GeneralInfo';
import Vaccination from './Vaccination';
import HealthMonitoring from './HealthMonitoring';
import SpecialistExams from './SpecialistExams';
import GrowthCharts from './GrowthCharts';
import AiAssistant from './AiAssistant';

interface StudentDetailViewProps {
  record: ChildHealthRecord;
  setRecord: React.Dispatch<React.SetStateAction<ChildHealthRecord>>;
  onBack: () => void;
}

type Section = 'general' | 'vaccination' | 'monitoring' | 'exams' | 'charts' | 'ai';

const menuItems: { id: Section; label: string; icon: string }[] = [
    { id: 'general', label: 'Thông tin chung', icon: 'fa-user' },
    { id: 'vaccination', label: 'Tiêm chủng', icon: 'fa-syringe' },
    { id: 'monitoring', label: 'Theo dõi sức khỏe', icon: 'fa-heart-pulse' },
    { id: 'exams', label: 'Khám chuyên khoa', icon: 'fa-stethoscope' },
    { id: 'charts', label: 'Biểu đồ', icon: 'fa-chart-line' },
    { id: 'ai', label: 'Trợ lý AI', icon: 'fa-robot' },
];

const StudentDetailView: React.FC<StudentDetailViewProps> = ({ record, setRecord, onBack }) => {
  const [activeSection, setActiveSection] = useState<Section>('general');

  const ageString = useMemo(() => {
    if (!record.personalInfo.dob) return null;
    const dob = new Date(record.personalInfo.dob);
    const today = new Date();
    
    let ageInMonths = (today.getFullYear() - dob.getFullYear()) * 12;
    ageInMonths -= dob.getMonth();
    ageInMonths += today.getMonth();
    
    if (today.getDate() < dob.getDate()) {
      ageInMonths--;
    }
    
    ageInMonths = ageInMonths <= 0 ? 0 : ageInMonths;

    if (ageInMonths < 24) {
        return `${ageInMonths} tháng tuổi`;
    }
    const years = Math.floor(ageInMonths / 12);
    const remainingMonths = ageInMonths % 12;

    if (remainingMonths === 0) {
        return `${years} tuổi`;
    }
    return `${years} tuổi ${remainingMonths} tháng`;
  }, [record.personalInfo.dob]);

  const renderContent = () => {
    switch (activeSection) {
      case 'general': return <GeneralInfo record={record} setRecord={setRecord} />;
      case 'vaccination': return <Vaccination record={record} setRecord={setRecord} />;
      case 'monitoring': return <HealthMonitoring record={record} setRecord={setRecord} />;
      case 'exams': return <SpecialistExams record={record} setRecord={setRecord} />;
      case 'charts': return <GrowthCharts checkups={record.growthCheckups} gender={record.personalInfo.gender} />;
      case 'ai': return <AiAssistant />;
      default: return null;
    }
  };

  return (
    <div>
        <div className="mb-4">
            <button onClick={onBack} className="text-teal-600 hover:text-teal-800 font-medium inline-flex items-center gap-2">
                <i className="fa-solid fa-arrow-left"></i>
                Trở về danh sách
            </button>
            <h2 className="text-2xl font-bold text-gray-800 mt-2">
                Hồ sơ sức khoẻ: {record.personalInfo.fullName || '(Học sinh mới)'}
            </h2>
             <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-gray-500 mt-1">
                <span>Mã số: {record.recordId || '(Chưa có mã số)'}</span>
                {ageString && (
                    <>
                        <span className="text-gray-300 select-none hidden sm:inline">|</span>
                        <span className="flex items-center gap-2">
                            <i className="fa-solid fa-cake-candles text-teal-500"></i>
                            {ageString}
                        </span>
                    </>
                )}
            </div>
        </div>
        <div className="flex flex-col md:flex-row gap-8">
            <aside className="md:w-56 flex-shrink-0">
                <nav className="flex flex-col space-y-1">
                    {menuItems.map(item => (
                        <button
                            key={item.id}
                            onClick={() => setActiveSection(item.id)}
                            className={`w-full text-left flex items-center gap-3 p-3 rounded-md text-base font-medium transition-colors ${
                                activeSection === item.id 
                                ? 'bg-teal-100 text-teal-700' 
                                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                            }`}
                        >
                            <i className={`fa-solid ${item.icon} w-5 text-center flex-shrink-0`}></i>
                            <span>{item.label}</span>
                        </button>
                    ))}
                </nav>
            </aside>
            <main className="flex-1">
                <div className="bg-white p-6 rounded-lg shadow-sm">
                    {renderContent()}
                </div>
            </main>
        </div>
    </div>
  );
};

export default StudentDetailView;
