
import React, { useState, useMemo, useCallback } from 'react';
import type { ChildHealthRecord, GrowthCheckup, HealthEvent } from '../types';
import InputGroup from '../components/InputGroup';
import { evaluateNutritionStatus } from '../services/nutritionService';

interface HealthMonitoringProps {
  record: ChildHealthRecord;
  setRecord: React.Dispatch<React.SetStateAction<ChildHealthRecord>>;
}

const SectionHeader: React.FC<{ 
    title: string; 
    icon: string; 
    isCollapsed: boolean; 
    onToggle: () => void; 
}> = ({ title, icon, isCollapsed, onToggle }) => (
    <button 
        onClick={onToggle} 
        className="w-full flex justify-between items-center text-xl font-semibold text-teal-700 p-3 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors"
        aria-expanded={!isCollapsed}
    >
        <div className="flex items-center gap-3">
            <span className="w-6 text-center"><i className={icon}></i></span>
            <span>{title}</span>
        </div>
        <div className="flex items-center gap-2 text-sm font-medium text-teal-600 hover:text-teal-800">
            <span>{isCollapsed ? 'Mở rộng' : 'Thu gọn'}</span>
            <i className={`fa-solid fa-chevron-down transition-transform duration-300 ${isCollapsed ? '' : 'rotate-180'}`}></i>
        </div>
    </button>
);

const CollapsibleContent: React.FC<{ isCollapsed: boolean; children: React.ReactNode }> = ({ isCollapsed, children }) => (
    <div className={`transition-[max-height,padding] duration-500 ease-in-out overflow-hidden ${isCollapsed ? 'max-h-0 pt-0' : 'max-h-[3500px] pt-6'}`}>
        {children}
    </div>
);

const NutritionStatusBadge: React.FC<{ status: string }> = ({ status }) => {
    const isNormal = status.toLowerCase().includes('bình thường');
    const isSevere = status.toLowerCase().includes('nặng');
    const isOverweight = status.toLowerCase().includes('thừa cân') || status.toLowerCase().includes('béo phì');

    let colorClasses = 'bg-yellow-100 text-yellow-800'; // Default for warning (underweight, stunting)
    if (isNormal) {
        colorClasses = 'bg-green-100 text-green-800';
    } else if (isSevere) {
        colorClasses = 'bg-red-100 text-red-800';
    } else if (isOverweight) {
        colorClasses = 'bg-orange-100 text-orange-800';
    }
    
    return (
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${colorClasses}`}>
            {status}
        </span>
    );
};


const NutritionGuide = () => {
  const tableHeaderClasses = "px-4 py-2 text-left text-sm font-semibold text-gray-700 bg-gray-100";
  const tableCellClasses = "px-4 py-2 text-sm text-gray-800";
  const statusColors = {
    severe: 'bg-red-50',
    moderate: 'bg-yellow-50',
    normal: 'bg-green-50',
    overweight: 'bg-orange-50',
    obese: 'bg-rose-50'
  };

  return (
    <div className="mt-8 p-4 bg-slate-50 border border-slate-200 rounded-lg">
      <h4 className="text-md font-bold text-teal-800 mb-4 flex items-center gap-2">
        <i className="fa-solid fa-book-open"></i>
        Hướng dẫn đọc kết quả đánh giá dinh dưỡng
      </h4>
      <div className="text-sm text-gray-700 mb-6 space-y-2">
        <p>Đánh giá dinh dưỡng được thực hiện dựa trên chỉ số Z-score theo chuẩn tăng trưởng của WHO. Z-score cho biết một đứa trẻ chênh lệch bao nhiêu so với mức trung bình của những đứa trẻ khỏe mạnh cùng tuổi, giới tính và chiều cao.</p>
        <div>
            <p className="font-semibold">Công thức tính Z-score (ước tính):</p>
            <p className="font-mono bg-gray-200 p-2 rounded-md text-center mt-1 text-gray-800">Z-score = (Chỉ số của trẻ - Chỉ số trung vị) / (Độ lệch chuẩn)</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Table 1: Cân nặng theo tuổi */}
        <div>
          <h5 className="font-semibold text-gray-800 mb-2">1. Chỉ số Cân nặng / Tuổi (W/A)</h5>
          <p className="text-xs text-gray-500 mb-2 italic">Đánh giá tình trạng nhẹ cân.</p>
          <div className="overflow-x-auto rounded-md border border-gray-300">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className={tableHeaderClasses}>Chỉ số Z-score</th>
                  <th className={tableHeaderClasses}>Đánh giá</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr className={statusColors.severe}><td className={tableCellClasses}>Z-score &lt; -3 SD</td><td className={tableCellClasses}>Suy dinh dưỡng thể nhẹ cân mức độ nặng</td></tr>
                <tr className={statusColors.moderate}><td className={tableCellClasses}>Z-score &lt; -2 SD</td><td className={tableCellClasses}>Suy dinh dưỡng thể nhẹ cân</td></tr>
                <tr className={statusColors.normal}><td className={tableCellClasses}>-2 SD ≤ Z-score ≤ 2 SD</td><td className={tableCellClasses}>Bình thường</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Table 2: Chiều cao theo tuổi */}
        <div>
          <h5 className="font-semibold text-gray-800 mb-2">2. Chỉ số Chiều cao / Tuổi (H/A)</h5>
          <p className="text-xs text-gray-500 mb-2 italic">Đánh giá tình trạng thấp còi.</p>
           <div className="overflow-x-auto rounded-md border border-gray-300">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className={tableHeaderClasses}>Chỉ số Z-score</th>
                  <th className={tableHeaderClasses}>Đánh giá</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr className={statusColors.severe}><td className={tableCellClasses}>Z-score &lt; -3 SD</td><td className={tableCellClasses}>Thấp còi mức độ nặng</td></tr>
                <tr className={statusColors.moderate}><td className={tableCellClasses}>Z-score &lt; -2 SD</td><td className={tableCellClasses}>Thấp còi</td></tr>
                <tr className={statusColors.normal}><td className={tableCellClasses}>Z-score ≥ -2 SD</td><td className={tableCellClasses}>Bình thường</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Table 3: Cân nặng theo chiều cao */}
        <div>
          <h5 className="font-semibold text-gray-800 mb-2">3. Chỉ số Cân nặng / Chiều cao (W/H)</h5>
          <p className="text-xs text-gray-500 mb-2 italic">Đánh giá tình trạng gầy còm, thừa cân, béo phì.</p>
           <div className="overflow-x-auto rounded-md border border-gray-300">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className={tableHeaderClasses}>Chỉ số Z-score</th>
                  <th className={tableHeaderClasses}>Đánh giá</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                 <tr className={statusColors.obese}><td className={tableCellClasses}>Z-score &gt; +3 SD</td><td className={tableCellClasses}>Béo phì</td></tr>
                 <tr className={statusColors.overweight}><td className={tableCellClasses}>Z-score &gt; +2 SD</td><td className={tableCellClasses}>Thừa cân</td></tr>
                 <tr className={statusColors.normal}><td className={tableCellClasses}>-2 SD ≤ Z-score ≤ +2 SD</td><td className={tableCellClasses}>Bình thường</td></tr>
                 <tr className={statusColors.moderate}><td className={tableCellClasses}>Z-score &lt; -2 SD</td><td className={tableCellClasses}>Suy dinh dưỡng thể gầy còm</td></tr>
                 <tr className={statusColors.severe}><td className={tableCellClasses}>Z-score &lt; -3 SD</td><td className={tableCellClasses}>Suy dinh dưỡng thể gầy còm mức độ nặng</td></tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};


const MonthlyGrowthTracker: React.FC<{ record: ChildHealthRecord; setRecord: React.Dispatch<React.SetStateAction<ChildHealthRecord>> }> = ({ record, setRecord }) => {
    const schoolYear = record.schoolYear;
    const isMauGiao = record.preschoolStage === 'Mẫu giáo';

    const monthlySlots = useMemo(() => {
        if (!schoolYear || !/^\d{4}-\d{4}$/.test(schoolYear)) return [];
        const startYear = parseInt(schoolYear.split('-')[0], 10);
        const slots = [];
        for (let i = 0; i < 10; i++) {
            const month = (8 + i - 1) % 12 + 1;
            const year = startYear + Math.floor((8 + i - 1) / 12);
            slots.push({ year, month });
        }
        return slots;
    }, [schoolYear]);

    const checkupsByMonth = useMemo(() => {
        const map = new Map<string, GrowthCheckup>();
        record.growthCheckups.forEach(c => {
            if (c.date) {
                const date = new Date(c.date);
                const key = `${date.getFullYear()}-${date.getMonth() + 1}`;
                map.set(key, c);
            }
        });
        return map;
    }, [record.growthCheckups]);
    
    const handleUpdate = useCallback((year: number, month: number, field: keyof GrowthCheckup, value: string) => {
        setRecord(prev => {
            const key = `${year}-${month}`;
            const existingCheckup = prev.growthCheckups.find(c => {
                if (!c.date) return false;
                const d = new Date(c.date);
                return d.getFullYear() === year && d.getMonth() + 1 === month;
            });
    
            let updatedCheckups = [...prev.growthCheckups];
            
            const isNumericField = ['height', 'weight', 'heartRate'].includes(field as string);
            let processedValue: number | string = value;
            if (isNumericField) {
                if (value.trim() === '') {
                    processedValue = '';
                } else {
                    const num = parseFloat(value);
                    processedValue = isNaN(num) ? '' : num; // Store empty string for invalid numbers
                }
            }

            if (existingCheckup) {
                const updatedCheckup = { ...existingCheckup, [field]: processedValue };
    
                if (field === 'practitionerName') {
                    updatedCheckup.practitionerSignature = value as string;
                }
    
                if ((field === 'height' || field === 'weight') && Number(updatedCheckup.height) > 0 && Number(updatedCheckup.weight) > 0) {
                    updatedCheckup.nutritionStatus = evaluateNutritionStatus(prev.personalInfo.gender, updatedCheckup.ageInMonths, Number(updatedCheckup.weight), Number(updatedCheckup.height));
                }
                updatedCheckups = updatedCheckups.map(c => c.id === updatedCheckup.id ? updatedCheckup : c);
            } else {
                 if (value.trim() === '') return prev;
    
                const dob = new Date(prev.personalInfo.dob);
                const checkupDate = new Date(year, month - 1, 15);
                let monthsDiff = (checkupDate.getFullYear() - dob.getFullYear()) * 12;
                monthsDiff -= dob.getMonth();
                monthsDiff += checkupDate.getMonth();
                const ageInMonths = monthsDiff <= 0 ? 0 : monthsDiff;
    
                const newCheckup: GrowthCheckup = {
                    id: key + '-' + Date.now(),
                    date: checkupDate.toISOString().split('T')[0],
                    ageInMonths: ageInMonths,
                    height: '',
                    weight: '',
                    practitionerName: '',
                    practitionerSignature: '',
                    nutritionStatus: [],
                    bloodPressure: '',
                    heartRate: '',
                    [field]: processedValue,
                };
                 if (field === 'practitionerName') {
                    newCheckup.practitionerSignature = value as string;
                }
    
                if ((field === 'height' || field === 'weight') && Number(newCheckup.height) > 0 && Number(newCheckup.weight) > 0) {
                    newCheckup.nutritionStatus = evaluateNutritionStatus(prev.personalInfo.gender, newCheckup.ageInMonths, Number(newCheckup.weight), Number(newCheckup.height));
                }
                updatedCheckups.push(newCheckup);
            }
    
            return { ...prev, growthCheckups: updatedCheckups };
        });
    }, [setRecord]);

    if (!schoolYear) {
        return (
            <div className="text-center py-10 bg-gray-50 rounded-lg">
                <p className="text-gray-500">Vui lòng chọn năm học cho học sinh trong mục "Thông tin chung" để hiển thị bảng theo dõi.</p>
            </div>
        );
    }
    
    return (
        <div className="overflow-x-auto border border-gray-200 rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-100">
                    <tr>
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600 uppercase tracking-wider border-r border-gray-200">Tháng/Năm</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600 uppercase tracking-wider border-r border-gray-200">Tuổi (Tháng)</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600 uppercase tracking-wider border-r border-gray-200">Chiều cao (cm)</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600 uppercase tracking-wider border-r border-gray-200">Cân nặng (kg)</th>
                        {isMauGiao && (
                            <>
                                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600 uppercase tracking-wider border-r border-gray-200">Huyết áp (mmHg)</th>
                                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600 uppercase tracking-wider border-r border-gray-200">Nhịp tim (lần/phút)</th>
                            </>
                        )}
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600 uppercase tracking-wider border-r border-gray-200">Đánh giá dinh dưỡng</th>
                        <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600 uppercase tracking-wider">Người thực hiện</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                   {monthlySlots.map(({ year, month }) => {
                       const key = `${year}-${month}`;
                       const checkup = checkupsByMonth.get(key);

                       // Calculate age for display
                       let displayAgeInMonths: number | string = '';
                       if (checkup?.ageInMonths !== undefined) {
                           displayAgeInMonths = checkup.ageInMonths;
                       } else if (record.personalInfo.dob) {
                           const dob = new Date(record.personalInfo.dob);
                           const checkupDate = new Date(year, month - 1, 15); // Consistent with handleUpdate
                           let monthsDiff = (checkupDate.getFullYear() - dob.getFullYear()) * 12;
                           monthsDiff -= dob.getMonth();
                           monthsDiff += checkupDate.getMonth();
                           displayAgeInMonths = monthsDiff < 0 ? '' : monthsDiff;
                       }

                       const commonInputClasses = "p-1 text-center bg-slate-100 border border-gray-300 rounded-md shadow-sm hover:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition";

                       return (
                           <tr key={key}>
                               <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-center text-gray-700 bg-gray-50 border-r border-gray-200">{String(month).padStart(2, '0')}/{year}</td>
                               <td className="px-4 py-2 whitespace-nowrap text-sm text-center border-r border-gray-200">{displayAgeInMonths}</td>
                               <td className="px-4 py-2 whitespace-nowrap text-sm text-center border-r border-gray-200">
                                   <input type="number" value={checkup?.height || ''} onChange={e => handleUpdate(year, month, 'height', e.target.value)} className={`w-24 ${commonInputClasses}`}/>
                               </td>
                               <td className="px-4 py-2 whitespace-nowrap text-sm text-center border-r border-gray-200">
                                   <input type="number" value={checkup?.weight || ''} onChange={e => handleUpdate(year, month, 'weight', e.target.value)} className={`w-24 ${commonInputClasses}`}/>
                               </td>
                                {isMauGiao && (
                                    <>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-center border-r border-gray-200">
                                            <input type="text" placeholder="VD: 90/60" value={checkup?.bloodPressure || ''} onChange={e => handleUpdate(year, month, 'bloodPressure', e.target.value)} className={`w-24 ${commonInputClasses}`}/>
                                        </td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-center border-r border-gray-200">
                                            <input type="number" value={checkup?.heartRate || ''} onChange={e => handleUpdate(year, month, 'heartRate', e.target.value)} className={`w-24 ${commonInputClasses}`}/>
                                        </td>
                                    </>
                                )}
                               <td className="px-4 py-2 whitespace-nowrap text-sm text-center border-r border-gray-200">
                                   <div className="flex flex-col items-center gap-1">
                                       {checkup?.nutritionStatus && checkup.nutritionStatus.length > 0 ? 
                                           checkup.nutritionStatus.map((status, index) => (
                                               <NutritionStatusBadge key={index} status={status} />
                                           )) : 
                                           <span className="text-xs text-gray-400 italic"></span>
                                       }
                                   </div>
                               </td>
                               <td className="px-4 py-2 whitespace-nowrap text-sm text-center">
                                    <input type="text" value={checkup?.practitionerName || ''} onChange={e => handleUpdate(year, month, 'practitionerName', e.target.value)} className={`w-40 ${commonInputClasses}`}/>
                               </td>
                           </tr>
                       );
                   })}
                </tbody>
            </table>
        </div>
    );
};


const HealthMonitoring: React.FC<HealthMonitoringProps> = ({ record, setRecord }) => {
  const [newHealthEvent, setNewHealthEvent] = useState<Omit<HealthEvent, 'id'>>({ date: '', initialDiagnosis: '', treatmentAtSchool: '', referralLocation: '', notes: '' });
  const [eventErrors, setEventErrors] = useState<{ date?: string; initialDiagnosis?: string; }>({});

  const [collapsedSections, setCollapsedSections] = useState({
    growth: false,
    events: false,
  });
  
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [isSavingEvent, setIsSavingEvent] = useState(false);


  const toggleSection = (section: keyof typeof collapsedSections) => {
    setCollapsedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };
  
  const handleEventChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (eventErrors[name as keyof typeof eventErrors]) {
        setEventErrors(prev => ({ ...prev, [name]: undefined }));
    }
    setNewHealthEvent(prev => ({ ...prev, [name]: value }));
  };

  const validateEvent = () => {
    const errors: { date?: string; initialDiagnosis?: string; } = {};
    if (!newHealthEvent.date) errors.date = 'Vui lòng nhập thời gian.';
    if (!newHealthEvent.initialDiagnosis.trim()) errors.initialDiagnosis = 'Vui lòng nhập chẩn đoán.';

    setEventErrors(errors);
    return Object.keys(errors).length === 0;
  }

  const handleAddHealthEvent = () => {
    if (!validateEvent()) return;

    setIsSavingEvent(true);
    setTimeout(() => {
        setRecord(prev => ({ ...prev, healthEvents: [...prev.healthEvents, { ...newHealthEvent, id: Date.now().toString() }] }));
        handleCloseEventModal();
        setIsSavingEvent(false);
    }, 500);
  };
  
  const handleCloseEventModal = () => {
    setIsEventModalOpen(false);
    setNewHealthEvent({ date: '', initialDiagnosis: '', treatmentAtSchool: '', referralLocation: '', notes: '' });
    setEventErrors({});
  };

  const sortedHealthEvents = [...record.healthEvents].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-4">
      <section>
        <SectionHeader 
            title="Theo dõi thể lực"
            icon="fa-solid fa-ruler-vertical"
            isCollapsed={collapsedSections.growth}
            onToggle={() => toggleSection('growth')}
        />
        <CollapsibleContent isCollapsed={collapsedSections.growth}>
            <p className="text-sm text-gray-600 mb-4 italic">Nhập trực tiếp số liệu cân nặng, chiều cao và người thực hiện vào bảng dưới đây cho từng tháng. Hệ thống sẽ tự động tính tuổi và đánh giá dinh dưỡng.</p>
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-800" role="alert">
              <p className="font-bold text-sm">Lưu ý về tần suất theo dõi:</p>
              <ul className="list-disc list-outside ml-5 mt-2 space-y-1 text-sm">
                  <li><strong>Đối với trẻ dưới 24 tháng tuổi:</strong> thực hiện mỗi tháng một lần.</li>
                  <li><strong>Đối với trẻ từ 24 tháng tuổi đến dưới 36 tháng tuổi:</strong> thực hiện mỗi quý một lần.</li>
                  <li><strong>Đối với trẻ trên 36 tháng tuổi:</strong> thực hiện 4 lần/năm (lần 1 vào đầu năm học, lần 2 vào tháng 12, lần 3 vào tháng 3, lần 4 vào cuối năm học).</li>
              </ul>
            </div>
            <MonthlyGrowthTracker record={record} setRecord={setRecord} />
            <NutritionGuide />
        </CollapsibleContent>
      </section>

      <section>
        <SectionHeader 
            title="Theo dõi diễn biến bất thường về sức khoẻ"
            icon="fa-solid fa-triangle-exclamation"
            isCollapsed={collapsedSections.events}
            onToggle={() => toggleSection('events')}
        />
        <CollapsibleContent isCollapsed={collapsedSections.events}>
           <div className="flex justify-end mb-4">
                <button 
                    onClick={() => setIsEventModalOpen(true)}
                    className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 px-4 rounded-lg transition-colors inline-flex items-center gap-2 shadow-sm"
                >
                    <i className="fa-solid fa-plus"></i>
                    Thêm sự kiện
                </button>
            </div>
            <div className="overflow-x-auto border border-gray-200 rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600 uppercase tracking-wider border-r border-gray-200">Thời gian</th>
                            <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600 uppercase tracking-wider border-r border-gray-200">Chẩn đoán</th>
                            <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600 uppercase tracking-wider border-r border-gray-200">Xử trí</th>
                            <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600 uppercase tracking-wider border-r border-gray-200">Chuyển đến</th>
                            <th className="px-4 py-3 text-center text-sm font-semibold text-gray-600 uppercase tracking-wider">Ghi chú</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {sortedHealthEvents.length > 0 ? (
                            sortedHealthEvents.map(event => (
                                <tr key={event.id}>
                                    <td className="px-4 py-2 text-sm border-r border-gray-200">{event.date ? new Date(event.date).toLocaleDateString('vi-VN') : ''}</td>
                                    <td className="px-4 py-2 text-sm border-r border-gray-200">{event.initialDiagnosis}</td>
                                    <td className="px-4 py-2 text-sm border-r border-gray-200">{event.treatmentAtSchool}</td>
                                    <td className="px-4 py-2 text-sm border-r border-gray-200">{event.referralLocation}</td>
                                    <td className="px-4 py-2 text-sm">{event.notes}</td>
                                </tr>
                            ))
                        ) : (
                             <tr>
                                <td colSpan={5} className="px-4 py-4 text-center text-sm text-gray-500 italic">
                                    Chưa có sự kiện nào được ghi nhận.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </CollapsibleContent>
      </section>

      {/* Event Modal */}
      {isEventModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4" aria-modal="true" role="dialog">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-3xl transform transition-all">
            <div className="flex justify-between items-center border-b pb-3 mb-5">
              <h3 className="text-xl font-semibold text-gray-800">Thêm sự kiện bất thường</h3>
              <button onClick={handleCloseEventModal} className="text-gray-400 hover:text-gray-600 transition-colors text-2xl" aria-label="Đóng">&times;</button>
            </div>
            <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputGroup label="Thời gian" id="event-date" name="date" type="date" value={newHealthEvent.date} onChange={handleEventChange} error={eventErrors.date} />
                    <InputGroup label="Chẩn đoán ban đầu" id="event-initialDiagnosis" name="initialDiagnosis" value={newHealthEvent.initialDiagnosis} onChange={handleEventChange} error={eventErrors.initialDiagnosis} />
                    <InputGroup label="Xử trí tại trường" id="event-treatmentAtSchool" name="treatmentAtSchool" value={newHealthEvent.treatmentAtSchool} onChange={handleEventChange} />
                    <InputGroup label="Chuyển đến" id="event-referralLocation" name="referralLocation" value={newHealthEvent.referralLocation} onChange={handleEventChange} />
                </div>
                <div>
                     <label htmlFor="event-notes" className="block text-sm font-medium text-gray-700 mb-1">Ghi chú</label>
                     <textarea id="event-notes" name="notes" rows={3} value={newHealthEvent.notes} onChange={handleEventChange} className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"></textarea>
                </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={handleCloseEventModal} className="px-5 py-2 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 font-semibold border border-gray-300">Hủy</button>
              <button onClick={handleAddHealthEvent} disabled={isSavingEvent} className="px-5 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 font-semibold disabled:bg-amber-300 disabled:cursor-wait w-28 text-center">
                {isSavingEvent ? 'Đang lưu...' : 'Lưu'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HealthMonitoring;