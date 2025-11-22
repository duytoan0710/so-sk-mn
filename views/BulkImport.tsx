import React, { useState, useCallback, useMemo, useEffect } from 'react';
// FIX: Changed to a value import for VaccinationStatus enum, which is used at runtime. ChildHealthRecord remains a type import.
import { type ChildHealthRecord, VaccinationStatus, type HealthHistory, type GrowthCheckup, type SpecialistExam, type PediatricsExam, type EntExam, type DentalExam, type EyeExam, type OtherExam } from '../types';
import { evaluateNutritionStatus } from '../services/nutritionService';

interface BulkImportProps {
  records: ChildHealthRecord[];
  onImportComplete: (updatedRecords: ChildHealthRecord[]) => void;
}

type ImportStep = 'upload' | 'preview' | 'complete';
type ActiveTab = 'healthHistory' | 'vaccination' | 'growth' | 'specialistExam';

type ParsedRow = {
  data: any;
  status: 'ready' | 'error' | 'notFound';
  errors: string[];
  originalIndex: number;
};

// Simple deep clone for records to avoid mutation issues
const deepCloneRecords = (recordsToClone: ChildHealthRecord[]): ChildHealthRecord[] => {
    return recordsToClone.map(r => ({
        ...r,
        personalInfo: { ...r.personalInfo },
        familyInfo: { 
            ...r.familyInfo,
            father: { ...r.familyInfo.father },
            mother: { ...r.familyInfo.mother },
        },
        healthHistory: { ...r.healthHistory, birthCondition: [...r.healthHistory.birthCondition], preExistingConditions: [...(r.healthHistory.preExistingConditions || [])], pastIllnesses: [...(r.healthHistory.pastIllnesses || [])] },
        vaccinations: r.vaccinations.map(v => ({ ...v, doses: v.doses.map(d => ({...d})) })),
        growthCheckups: r.growthCheckups.map(gc => ({...gc})),
        healthEvents: r.healthEvents.map(he => ({...he})),
        specialistExams: r.specialistExams.map(se => JSON.parse(JSON.stringify(se))), // Easiest way for nested objects
        monthlySignatures: r.monthlySignatures.map(ms => ({...ms})),
    }));
};

const BulkImport: React.FC<BulkImportProps> = ({ records, onImportComplete }) => {
    const [activeTab, setActiveTab] = useState<ActiveTab>('healthHistory');
    const [stageFilter, setStageFilter] = useState<'all' | 'Nhà trẻ' | 'Mẫu giáo'>('all');
    const [classFilter, setClassFilter] = useState<string>('all');
    
    // State for bulk data entry tables
    // FIX: The type for the `bulkData` state's Map value was not guaranteed to be an object,
    // which can cause "Spread types may only be created from object types" errors on spread operations.
    // Typing it as `Record<string, string>` ensures that any retrieved value is a spreadable object.
    const [bulkData, setBulkData] = useState<Map<string, Record<string, string>>>(new Map());

    // States for the import modal
    const [isImportModalOpen, setImportModalOpen] = useState(false);
    const [importStep, setImportStep] = useState<ImportStep>('upload');
    const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
    const [fileName, setFileName] = useState<string | null>(null);
    const [importError, setImportError] = useState<string | null>(null);
    
    const studentIdMap = useMemo(() => new Map(records.map(r => [r.id, r])), [records]);

    const uniqueClasses = useMemo(() => {
        const filteredByStage = records.filter(r => stageFilter === 'all' || r.preschoolStage === stageFilter);
        const classes = new Set(filteredByStage.map(r => r.personalInfo.class).filter(Boolean));
        return Array.from(classes).sort();
    }, [records, stageFilter]);

    const filteredRecords = useMemo(() => {
       const sorted = records.filter(record => {
            const matchesStage = stageFilter === 'all' || record.preschoolStage === stageFilter;
            const matchesClass = classFilter === 'all' || record.personalInfo.class === classFilter;
            return matchesStage && matchesClass;
        });
        // Sort by class then by name
        return sorted.sort((a, b) => {
            const classComparison = a.personalInfo.class.localeCompare(b.personalInfo.class);
            if (classComparison !== 0) return classComparison;
            return a.personalInfo.fullName.localeCompare(b.personalInfo.fullName);
        });
    }, [records, stageFilter, classFilter]);
    
    // Reset selections and data when filters or tab change
    useEffect(() => {
        setClassFilter('all');
    }, [stageFilter]);
    
    useEffect(() => {
        setBulkData(new Map());
    }, [activeTab, stageFilter, classFilter]);


    const handleResetImport = useCallback(() => {
        setImportStep('upload');
        setParsedRows([]);
        setFileName(null);
        setImportError(null);
    }, []);

    const handleOpenImportModal = () => {
        handleResetImport();
        setImportModalOpen(true);
    }
    
    const TABS_CONFIG = {
        healthHistory: { id: 'healthHistory', label: 'Tiền sử sức khỏe', title: 'Cập nhật hàng loạt Tiền sử Sức khỏe', description: 'Cập nhật thông tin tiền sử sức khỏe cho các học sinh hiện có.', templateHeaders: [ "Số định danh cá nhân", "Tình trạng lúc sinh (cách nhau bởi ;)", "Bệnh của mẹ khi mang thai", "Tiền sử bệnh/tật của trẻ (cách nhau bởi ;)", "Các bệnh đã mắc (Mẫu giáo, cách nhau bởi ;)", "Tiền sử dị ứng (Mẫu giáo)", "Đặc điểm tâm sinh lý (Mẫu giáo)", "Bệnh đang điều trị & thuốc", "Lưu ý sức khỏe khác" ], templateFileName: 'mau_cap_nhat_tien_su_suc_khoe.xlsx' },
        vaccination: { id: 'vaccination', label: 'Tiêm chủng', title: 'Cập nhật hàng loạt tình trạng Tiêm chủng', description: 'Cập nhật trạng thái các mũi tiêm cho học sinh.', templateHeaders: [ "Số định danh cá nhân", "Tên vắc xin", "Tên mũi tiêm", "Tình trạng (Có/Không/Không nhớ rõ)" ], templateFileName: 'mau_cap_nhat_tiem_chung.xlsx' },
        growth: { id: 'growth', label: 'Theo dõi tăng trưởng', title: 'Thêm hàng loạt dữ liệu Theo dõi Tăng trưởng', description: 'Thêm các lần cân đo mới cho nhiều học sinh.', templateHeaders: [ "Số định danh cá nhân", "Ngày khám (YYYY-MM-DD)", "Chiều cao (cm)", "Cân nặng (kg)", "Người thực hiện", "Huyết áp (mmHg)", "Nhịp tim (lần/phút)" ], templateFileName: 'mau_them_theo_doi_tang_truong.xlsx' },
        specialistExam: { id: 'specialistExam', label: 'Khám chuyên khoa', title: 'Thêm hàng loạt kết quả Khám chuyên khoa', description: 'Thêm kết quả khám tổng quát mới cho nhiều học sinh.', templateHeaders: [ "Số định danh cá nhân", "Ngày khám (YYYY-MM-DD)", "Nhi - Tuần hoàn", "Nhi - Hô hấp", "Nhi - Tiêu hoá", "Nhi - Thận, tiết niệu", "Nhi - Thần kinh, tâm thần", "Nhi - Khám lâm sàng khác", "Nhi - Kết luận", "Nhi - Bác sĩ", "TMH - Thính lực nói thường (Trái)", "TMH - Thính lực nói thầm (Trái)", "TMH - Thính lực nói thường (Phải)", "TMH - Thính lực nói thầm (Phải)", "TMH - Các bệnh về tai mũi họng", "TMH - Kết luận", "TMH - Bác sĩ", "RHM - Hàm trên", "RHM - Hàm dưới", "RHM - Các bệnh về răng hàm mặt", "RHM - Kết luận", "RHM - Bác sĩ", "Mắt - Thị lực không kính (Phải)", "Mắt - Thị lực không kính (Trái)", "Mắt - Thị lực có kính (Phải)", "Mắt - Thị lực có kính (Trái)", "Mắt - Các bệnh về mắt", "Mắt - Kết luận", "Mắt - Bác sĩ", "Khác - Tên chuyên khoa", "Khác - Kết quả", "Khác - Kết luận", "Khác - Bác sĩ" ], templateFileName: 'mau_them_kham_chuyen_khoa.xlsx' },
    };
    
    const activeConfig = TABS_CONFIG[activeTab];

    const handleDownloadTemplate = useCallback(() => {
        const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + activeConfig.templateHeaders.join(',') + '\n';
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", activeConfig.templateFileName.replace('.xlsx', '.csv'));
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, [activeConfig]);
    
    const TabButton: React.FC<{ id: ActiveTab; label: string }> = ({ id, label }) => {
        const isActive = activeTab === id;
        return (
            <button
                onClick={() => { setActiveTab(id); }}
                className={`px-4 py-2 text-sm font-semibold rounded-t-lg border-b-2 transition-colors ${ isActive ? 'text-teal-600 border-teal-600' : 'text-gray-500 border-transparent hover:text-teal-600 hover:border-gray-300' }`}
            >
                {label}
            </button>
        )
    }

    // Generic simple table UI for Health History and Vaccination
    const FileImportUI = () => (
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800">{activeConfig.title}</h3>
            <p className="text-sm text-gray-600 mt-1 mb-6">{activeConfig.description} cho <span className="font-bold">{filteredRecords.length}</span> học sinh đang được hiển thị.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-slate-50 rounded-lg border">
                 <div className="bg-white p-4 rounded-lg border">
                    <h4 className="text-lg font-semibold text-sky-800">Bước 1: Tải file mẫu</h4>
                    <p className="text-sm text-sky-700 mt-1">Sử dụng file mẫu để đảm bảo định dạng chính xác.</p>
                    <button onClick={handleDownloadTemplate} className="mt-3 bg-white hover:bg-sky-100 text-sky-700 font-bold py-2 px-4 rounded-lg inline-flex items-center gap-2 border border-sky-300 shadow-sm transition-colors">
                        <i className="fa-solid fa-download"></i><span>Tải mẫu (.csv)</span>
                    </button>
                </div>
                <div className="bg-white p-4 rounded-lg border">
                    <h4 className="text-lg font-semibold text-sky-800">Bước 2: Tải lên file dữ liệu</h4>
                    <p className="text-sm text-sky-700 mt-1">Chọn file đã điền đầy đủ thông tin.</p>
                    <button onClick={handleOpenImportModal} className="mt-3 bg-sky-600 hover:bg-sky-700 cursor-pointer text-white font-bold py-2 px-4 rounded-lg inline-flex items-center gap-2 shadow-sm transition-colors">
                        <i className="fa-solid fa-upload"></i><span>Mở trình nhập file</span>
                    </button>
                </div>
            </div>
        </div>
    );
    
    // Growth Data Entry Table
    const GrowthEntryTable = () => {
        const [commonDate, setCommonDate] = useState('');
        
        const handleApplyDateToAll = () => {
            if (!commonDate) return;
            const newData = new Map(bulkData);
            filteredRecords.forEach(record => {
                const currentEntry = newData.get(record.id);
                // FIX: Replaced spread operator with Object.assign to prevent "Spread types may only be created from object types" error.
                newData.set(record.id, Object.assign({}, currentEntry, { date: commonDate }));
            });
            setBulkData(newData);
        };
        
        const handleEntryChange = (studentId: string, field: keyof GrowthCheckup, value: string) => {
            const currentEntry = bulkData.get(studentId);
            // FIX: Replaced spread operator with Object.assign for safer object merging.
            setBulkData(new Map(bulkData).set(studentId, Object.assign({}, currentEntry, { [field]: value })));
        };

        const handleSave = () => {
            const updatedRecords = deepCloneRecords(records);
            const recordsMap = new Map(updatedRecords.map(r => [r.id, r]));

            bulkData.forEach((data, studentId) => {
                const record = recordsMap.get(studentId);
                const weight = parseFloat(data.weight);
                const height = parseFloat(data.height);

                if (record && data.date && !isNaN(weight) && !isNaN(height)) {
                    const dob = new Date(record.personalInfo.dob);
                    const checkupDate = new Date(data.date);
                    let ageInMonths = (checkupDate.getFullYear() - dob.getFullYear()) * 12 - dob.getMonth() + checkupDate.getMonth();
                    
                    const newCheckup: GrowthCheckup = {
                        id: `gc-bulk-${Date.now()}-${Math.random()}`,
                        date: data.date,
                        ageInMonths: ageInMonths <= 0 ? 0 : ageInMonths,
                        height: height,
                        weight: weight,
                        practitionerName: data.practitionerName || '',
                        practitionerSignature: data.practitionerName || '',
                        nutritionStatus: evaluateNutritionStatus(record.personalInfo.gender, ageInMonths, weight, height),
                        bloodPressure: data.bloodPressure || '',
                        heartRate: parseFloat(data.heartRate) || '',
                    };
                    record.growthCheckups.push(newCheckup);
                }
            });
            onImportComplete(Array.from(recordsMap.values()));
            alert('Đã lưu thành công!');
            setBulkData(new Map());
        };

        return (
            <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">Bảng nhập liệu theo dõi tăng trưởng</h3>
                    <button onClick={handleOpenImportModal} className="px-3 py-1.5 text-sm bg-sky-600 text-white rounded-md hover:bg-sky-700">Nhập từ file</button>
                </div>
                <div className="flex items-center gap-2 p-3 bg-slate-100 rounded-md mb-4">
                    <label htmlFor="common-date" className="text-sm font-medium">Ngày cân đo chung:</label>
                    <input type="date" id="common-date" value={commonDate} onChange={e => setCommonDate(e.target.value)} className="p-1 border rounded-md"/>
                    <button onClick={handleApplyDateToAll} className="px-3 py-1 text-sm bg-white border rounded-md hover:bg-gray-50">Áp dụng cho tất cả</button>
                </div>
                <div className="max-h-[60vh] overflow-auto">
                    <table className="min-w-full divide-y divide-gray-200 border">
                        <thead className="bg-gray-100 sticky top-0">
                             <tr>
                                {['STT', 'Họ và tên', 'Ngày cân đo', 'Chiều cao (cm)', 'Cân nặng (kg)', 'Người thực hiện', 'Huyết áp (mmHg)', 'Nhịp tim (l/p)'].map(h => 
                                <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-gray-600 uppercase">{h}</th>)}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                           {filteredRecords.map((r, i) => {
                               const entry = bulkData.get(r.id) || {};
                               return (
                                <tr key={r.id}>
                                    <td className="px-3 py-1 text-sm">{i + 1}</td>
                                    <td className="px-3 py-1 text-sm font-medium">{r.personalInfo.fullName}</td>
                                    <td><input type="date" value={entry.date || ''} onChange={e => handleEntryChange(r.id, 'date', e.target.value)} className="w-36 p-1 border rounded-md"/></td>
                                    <td><input type="number" value={entry.height || ''} onChange={e => handleEntryChange(r.id, 'height', e.target.value)} className="w-24 p-1 border rounded-md"/></td>
                                    <td><input type="number" value={entry.weight || ''} onChange={e => handleEntryChange(r.id, 'weight', e.target.value)} className="w-24 p-1 border rounded-md"/></td>
                                    <td><input type="text" value={entry.practitionerName || ''} onChange={e => handleEntryChange(r.id, 'practitionerName', e.target.value)} className="w-36 p-1 border rounded-md"/></td>
                                    <td><input type="text" value={entry.bloodPressure || ''} placeholder="VD: 90/60" onChange={e => handleEntryChange(r.id, 'bloodPressure', e.target.value)} className="w-28 p-1 border rounded-md"/></td>
                                    <td><input type="number" value={entry.heartRate || ''} onChange={e => handleEntryChange(r.id, 'heartRate', e.target.value)} className="w-24 p-1 border rounded-md"/></td>
                                </tr>
                               )
                           })}
                        </tbody>
                    </table>
                </div>
                <div className="mt-6 flex justify-end">
                    <button onClick={handleSave} className="px-5 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 font-semibold disabled:bg-gray-400">Lưu kết quả cân đo</button>
                </div>
            </div>
        );
    }
    
     // Specialist Exam Data Entry Table
    const SpecialistExamEntryTable = () => {
        const [commonDate, setCommonDate] = useState('');

        const handleApplyDateToAll = () => {
            if (!commonDate) return;
            const newData = new Map(bulkData);
            filteredRecords.forEach(record => {
                const currentEntry = newData.get(record.id);
                // FIX: Replaced spread operator with Object.assign to prevent "Spread types may only be created from object types" error.
                newData.set(record.id, Object.assign({}, currentEntry, { date: commonDate }));
            });
            setBulkData(newData);
        };
        
        const handleEntryChange = (studentId: string, field: string, value: string) => {
            const currentEntry = bulkData.get(studentId);
            // FIX: Replaced spread operator with Object.assign for safer object merging.
            setBulkData(new Map(bulkData).set(studentId, Object.assign({}, currentEntry, { [field]: value })));
        };

        const handleSave = () => {
            const updatedRecords = deepCloneRecords(records);
            const recordsMap = new Map(updatedRecords.map(r => [r.id, r]));

            let changesMade = 0;
            bulkData.forEach((data, studentId) => {
                const record = recordsMap.get(studentId);
                const hasAnyData = Object.keys(data).some(key => key !== 'date' && data[key]);

                if (record && data.date && hasAnyData) {
                    const newExam: SpecialistExam = {
                        id: `se-bulk-${Date.now()}-${Math.random()}`,
                        date: data.date,
                        pediatrics: {
                            circulation: data['pediatrics.circulation'] || '',
                            respiratory: data['pediatrics.respiratory'] || '',
                            digestion: data['pediatrics.digestion'] || '',
                            urogenital: data['pediatrics.urogenital'] || '',
                            neuropsychiatric: data['pediatrics.neuropsychiatric'] || '',
                            otherClinical: data['pediatrics.otherClinical'] || '',
                            conclusion: data['pediatrics.conclusion'] || '',
                            doctorName: data['pediatrics.doctorName'] || '',
                            doctorSignature: data['pediatrics.doctorName'] || '',
                        },
                        ent: {
                            hearingLeftNormal: data['ent.hearingLeftNormal'] || '',
                            hearingLeftWhisper: data['ent.hearingLeftWhisper'] || '',
                            hearingRightNormal: data['ent.hearingRightNormal'] || '',
                            hearingRightWhisper: data['ent.hearingRightWhisper'] || '',
                            entDiseases: data['ent.entDiseases'] || '',
                            conclusion: data['ent.conclusion'] || '',
                            doctorName: data['ent.doctorName'] || '',
                            doctorSignature: data['ent.doctorName'] || '',
                        },
                        dental: {
                            upperJaw: data['dental.upperJaw'] || '',
                            lowerJaw: data['dental.lowerJaw'] || '',
                            dentalDiseases: data['dental.dentalDiseases'] || '',
                            conclusion: data['dental.conclusion'] || '',
                            doctorName: data['dental.doctorName'] || '',
                            doctorSignature: data['dental.doctorName'] || '',
                        },
                        eye: {
                            visionWithoutGlassesRight: data['eye.visionWithoutGlassesRight'] || '',
                            visionWithoutGlassesLeft: data['eye.visionWithoutGlassesLeft'] || '',
                            visionWithGlassesRight: data['eye.visionWithGlassesRight'] || '',
                            visionWithGlassesLeft: data['eye.visionWithGlassesLeft'] || '',
                            eyeDiseases: data['eye.eyeDiseases'] || '',
                            conclusion: data['eye.conclusion'] || '',
                            doctorName: data['eye.doctorName'] || '',
                            doctorSignature: data['eye.doctorName'] || '',
                        },
                        other: {
                            name: data['other.name'] || '',
                            findings: data['other.findings'] || '',
                            conclusion: data['other.conclusion'] || '',
                            doctorName: data['other.doctorName'] || '',
                            doctorSignature: data['other.doctorName'] || '',
                        }
                    };
                    record.specialistExams.push(newExam);
                    changesMade++;
                }
            });
            
            if (changesMade > 0) {
                onImportComplete(Array.from(recordsMap.values()));
                alert(`Đã lưu thành công kết quả khám cho ${changesMade} học sinh!`);
                setBulkData(new Map());
            } else {
                alert('Không có dữ liệu hợp lệ để lưu. Vui lòng nhập ngày khám và ít nhất một thông tin khám cho mỗi học sinh.');
            }
        };
        
        const headerClass = "px-2 py-2 text-left text-xs font-semibold text-gray-600 uppercase whitespace-nowrap border-l border-gray-200";
        const cellClass = "px-1 py-1 align-top border-l border-gray-200";
        const inputClass = "w-full p-1 border rounded-md text-sm";
        
        return (
            <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">Bảng nhập liệu chi tiết kết quả khám chuyên khoa</h3>
                    <button onClick={handleOpenImportModal} className="px-3 py-1.5 text-sm bg-sky-600 text-white rounded-md hover:bg-sky-700">Nhập từ file</button>
                </div>
                <div className="flex flex-wrap items-center gap-4 p-3 bg-slate-100 rounded-md mb-4">
                    <div className="flex items-center gap-2">
                        <label htmlFor="common-date-se" className="text-sm font-medium">Ngày khám chung:</label>
                        <input type="date" id="common-date-se" value={commonDate} onChange={e => setCommonDate(e.target.value)} className="p-1 border rounded-md"/>
                        <button onClick={handleApplyDateToAll} className="px-3 py-1 text-sm bg-white border rounded-md hover:bg-gray-50">Áp dụng</button>
                    </div>
                </div>
                <div className="max-h-[60vh] overflow-auto border border-gray-300 rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200 border-collapse">
                        <thead className="bg-gray-100 sticky top-0 z-10">
                             <tr className="divide-x divide-gray-200">
                                <th rowSpan={2} className="px-2 py-2 text-left text-xs font-semibold text-gray-600 uppercase bg-gray-100">STT</th>
                                <th rowSpan={2} className="px-2 py-2 text-left text-xs font-semibold text-gray-600 uppercase bg-gray-100">Họ và tên</th>
                                <th rowSpan={2} className="px-2 py-2 text-left text-xs font-semibold text-gray-600 uppercase bg-gray-100">Ngày khám</th>
                                <th colSpan={8} className="px-2 py-2 text-center text-xs font-semibold text-teal-800 uppercase bg-teal-50">Nhi khoa</th>
                                <th colSpan={7} className="px-2 py-2 text-center text-xs font-semibold text-blue-800 uppercase bg-blue-50">Tai - Mũi - Họng</th>
                                <th colSpan={5} className="px-2 py-2 text-center text-xs font-semibold text-indigo-800 uppercase bg-indigo-50">Răng - Hàm - Mặt</th>
                                <th colSpan={7} className="px-2 py-2 text-center text-xs font-semibold text-purple-800 uppercase bg-purple-50">Mắt</th>
                                <th colSpan={4} className="px-2 py-2 text-center text-xs font-semibold text-slate-800 uppercase bg-slate-200">Chuyên khoa khác</th>
                            </tr>
                            <tr className="divide-x divide-gray-200">
                                {/* Nhi */}
                                <th className={`${headerClass} bg-teal-50`}>Tuần hoàn</th><th className={`${headerClass} bg-teal-50`}>Hô hấp</th><th className={`${headerClass} bg-teal-50`}>Tiêu hoá</th><th className={`${headerClass} bg-teal-50`}>Thận-TN</th><th className={`${headerClass} bg-teal-50`}>TK-TT</th><th className={`${headerClass} bg-teal-50`}>Khác</th><th className={`${headerClass} bg-teal-50`}>Kết luận</th><th className={`${headerClass} bg-teal-50`}>Bác sĩ</th>
                                {/* TMH */}
                                <th className={`${headerClass} bg-blue-50`}>TL Nói thường (T)</th><th className={`${headerClass} bg-blue-50`}>TL Nói thầm (T)</th><th className={`${headerClass} bg-blue-50`}>TL Nói thường (P)</th><th className={`${headerClass} bg-blue-50`}>TL Nói thầm (P)</th><th className={`${headerClass} bg-blue-50`}>Bệnh TMH</th><th className={`${headerClass} bg-blue-50`}>Kết luận</th><th className={`${headerClass} bg-blue-50`}>Bác sĩ</th>
                                {/* RHM */}
                                <th className={`${headerClass} bg-indigo-50`}>Hàm trên</th><th className={`${headerClass} bg-indigo-50`}>Hàm dưới</th><th className={`${headerClass} bg-indigo-50`}>Bệnh RHM</th><th className={`${headerClass} bg-indigo-50`}>Kết luận</th><th className={`${headerClass} bg-indigo-50`}>Bác sĩ</th>
                                {/* Mắt */}
                                <th className={`${headerClass} bg-purple-50`}>TL Ko kính (P)</th><th className={`${headerClass} bg-purple-50`}>TL Ko kính (T)</th><th className={`${headerClass} bg-purple-50`}>TL Có kính (P)</th><th className={`${headerClass} bg-purple-50`}>TL Có kính (T)</th><th className={`${headerClass} bg-purple-50`}>Bệnh về mắt</th><th className={`${headerClass} bg-purple-50`}>Kết luận</th><th className={`${headerClass} bg-purple-50`}>Bác sĩ</th>
                                {/* Khác */}
                                <th className={`${headerClass} bg-slate-200`}>Tên CK</th><th className={`${headerClass} bg-slate-200`}>Kết quả</th><th className={`${headerClass} bg-slate-200`}>Kết luận</th><th className={`${headerClass} bg-slate-200`}>Bác sĩ</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                           {filteredRecords.map((r, i) => {
                               const entry = bulkData.get(r.id) || {};
                               return (
                                <tr key={r.id} className="divide-x divide-gray-200">
                                    <td className="px-2 py-1 text-sm text-center">{i + 1}</td>
                                    <td className="px-2 py-1 text-sm font-medium whitespace-nowrap">{r.personalInfo.fullName}</td>
                                    <td className={cellClass} style={{minWidth: '150px'}}><input type="date" value={entry.date || ''} onChange={e => handleEntryChange(r.id, 'date', e.target.value)} className={inputClass}/></td>
                                    {/* Nhi */}
                                    <td className={cellClass}><textarea value={entry['pediatrics.circulation'] || ''} onChange={e => handleEntryChange(r.id, 'pediatrics.circulation', e.target.value)} className={inputClass} rows={1}></textarea></td>
                                    <td className={cellClass}><textarea value={entry['pediatrics.respiratory'] || ''} onChange={e => handleEntryChange(r.id, 'pediatrics.respiratory', e.target.value)} className={inputClass} rows={1}></textarea></td>
                                    <td className={cellClass}><textarea value={entry['pediatrics.digestion'] || ''} onChange={e => handleEntryChange(r.id, 'pediatrics.digestion', e.target.value)} className={inputClass} rows={1}></textarea></td>
                                    <td className={cellClass}><textarea value={entry['pediatrics.urogenital'] || ''} onChange={e => handleEntryChange(r.id, 'pediatrics.urogenital', e.target.value)} className={inputClass} rows={1}></textarea></td>
                                    <td className={cellClass}><textarea value={entry['pediatrics.neuropsychiatric'] || ''} onChange={e => handleEntryChange(r.id, 'pediatrics.neuropsychiatric', e.target.value)} className={inputClass} rows={1}></textarea></td>
                                    <td className={cellClass}><textarea value={entry['pediatrics.otherClinical'] || ''} onChange={e => handleEntryChange(r.id, 'pediatrics.otherClinical', e.target.value)} className={inputClass} rows={1}></textarea></td>
                                    <td className={cellClass}><textarea value={entry['pediatrics.conclusion'] || ''} onChange={e => handleEntryChange(r.id, 'pediatrics.conclusion', e.target.value)} className={inputClass} rows={1}></textarea></td>
                                    <td className={cellClass}><input type="text" value={entry['pediatrics.doctorName'] || ''} onChange={e => handleEntryChange(r.id, 'pediatrics.doctorName', e.target.value)} className={inputClass} /></td>
                                    {/* TMH */}
                                    <td className={cellClass}><input type="text" value={entry['ent.hearingLeftNormal'] || ''} onChange={e => handleEntryChange(r.id, 'ent.hearingLeftNormal', e.target.value)} className={inputClass} /></td>
                                    <td className={cellClass}><input type="text" value={entry['ent.hearingLeftWhisper'] || ''} onChange={e => handleEntryChange(r.id, 'ent.hearingLeftWhisper', e.target.value)} className={inputClass} /></td>
                                    <td className={cellClass}><input type="text" value={entry['ent.hearingRightNormal'] || ''} onChange={e => handleEntryChange(r.id, 'ent.hearingRightNormal', e.target.value)} className={inputClass} /></td>
                                    <td className={cellClass}><input type="text" value={entry['ent.hearingRightWhisper'] || ''} onChange={e => handleEntryChange(r.id, 'ent.hearingRightWhisper', e.target.value)} className={inputClass} /></td>
                                    <td className={cellClass}><textarea value={entry['ent.entDiseases'] || ''} onChange={e => handleEntryChange(r.id, 'ent.entDiseases', e.target.value)} className={inputClass} rows={1}></textarea></td>
                                    <td className={cellClass}><textarea value={entry['ent.conclusion'] || ''} onChange={e => handleEntryChange(r.id, 'ent.conclusion', e.target.value)} className={inputClass} rows={1}></textarea></td>
                                    <td className={cellClass}><input type="text" value={entry['ent.doctorName'] || ''} onChange={e => handleEntryChange(r.id, 'ent.doctorName', e.target.value)} className={inputClass} /></td>
                                    {/* RHM */}
                                    <td className={cellClass}><textarea value={entry['dental.upperJaw'] || ''} onChange={e => handleEntryChange(r.id, 'dental.upperJaw', e.target.value)} className={inputClass} rows={1}></textarea></td>
                                    <td className={cellClass}><textarea value={entry['dental.lowerJaw'] || ''} onChange={e => handleEntryChange(r.id, 'dental.lowerJaw', e.target.value)} className={inputClass} rows={1}></textarea></td>
                                    <td className={cellClass}><textarea value={entry['dental.dentalDiseases'] || ''} onChange={e => handleEntryChange(r.id, 'dental.dentalDiseases', e.target.value)} className={inputClass} rows={1}></textarea></td>
                                    <td className={cellClass}><textarea value={entry['dental.conclusion'] || ''} onChange={e => handleEntryChange(r.id, 'dental.conclusion', e.target.value)} className={inputClass} rows={1}></textarea></td>
                                    <td className={cellClass}><input type="text" value={entry['dental.doctorName'] || ''} onChange={e => handleEntryChange(r.id, 'dental.doctorName', e.target.value)} className={inputClass} /></td>
                                    {/* Mắt */}
                                    <td className={cellClass}><input type="text" value={entry['eye.visionWithoutGlassesRight'] || ''} onChange={e => handleEntryChange(r.id, 'eye.visionWithoutGlassesRight', e.target.value)} className={inputClass} /></td>
                                    <td className={cellClass}><input type="text" value={entry['eye.visionWithoutGlassesLeft'] || ''} onChange={e => handleEntryChange(r.id, 'eye.visionWithoutGlassesLeft', e.target.value)} className={inputClass} /></td>
                                    <td className={cellClass}><input type="text" value={entry['eye.visionWithGlassesRight'] || ''} onChange={e => handleEntryChange(r.id, 'eye.visionWithGlassesRight', e.target.value)} className={inputClass} /></td>
                                    <td className={cellClass}><input type="text" value={entry['eye.visionWithGlassesLeft'] || ''} onChange={e => handleEntryChange(r.id, 'eye.visionWithGlassesLeft', e.target.value)} className={inputClass} /></td>
                                    <td className={cellClass}><textarea value={entry['eye.eyeDiseases'] || ''} onChange={e => handleEntryChange(r.id, 'eye.eyeDiseases', e.target.value)} className={inputClass} rows={1}></textarea></td>
                                    <td className={cellClass}><textarea value={entry['eye.conclusion'] || ''} onChange={e => handleEntryChange(r.id, 'eye.conclusion', e.target.value)} className={inputClass} rows={1}></textarea></td>
                                    <td className={cellClass}><input type="text" value={entry['eye.doctorName'] || ''} onChange={e => handleEntryChange(r.id, 'eye.doctorName', e.target.value)} className={inputClass} /></td>
                                    {/* Khác */}
                                    <td className={cellClass}><input type="text" value={entry['other.name'] || ''} onChange={e => handleEntryChange(r.id, 'other.name', e.target.value)} className={inputClass} /></td>
                                    <td className={cellClass}><textarea value={entry['other.findings'] || ''} onChange={e => handleEntryChange(r.id, 'other.findings', e.target.value)} className={inputClass} rows={1}></textarea></td>
                                    <td className={cellClass}><textarea value={entry['other.conclusion'] || ''} onChange={e => handleEntryChange(r.id, 'other.conclusion', e.target.value)} className={inputClass} rows={1}></textarea></td>
                                    <td className={cellClass}><input type="text" value={entry['other.doctorName'] || ''} onChange={e => handleEntryChange(r.id, 'other.doctorName', e.target.value)} className={inputClass} /></td>
                                </tr>
                               )
                           })}
                        </tbody>
                    </table>
                </div>
                <div className="mt-6 flex justify-end">
                    <button onClick={handleSave} className="px-5 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 font-semibold disabled:bg-gray-400">Lưu kết quả khám</button>
                </div>
            </div>
        );
    }

    // Render current view
    const renderContent = () => {
        if (filteredRecords.length === 0 && (stageFilter !== 'all' || classFilter !== 'all')) {
            return <div className="text-center p-8 bg-white rounded-lg border">Không tìm thấy học sinh nào phù hợp với bộ lọc.</div>
        }
        switch (activeTab) {
            case 'healthHistory':
            case 'vaccination':
                return <FileImportUI />;
            case 'growth':
                return <GrowthEntryTable />;
            case 'specialistExam':
                 return <SpecialistExamEntryTable />;
            default:
                return null;
        }
    }


    return (
        <section>
            <h2 className="text-xl font-semibold text-teal-700 border-b-2 border-teal-100 pb-2 mb-2 flex items-center gap-3">
                <i className="fa-solid fa-cogs"></i>
                Tiện ích cập nhật dữ liệu hàng loạt
            </h2>
             <div className="flex border-b mb-6 flex-wrap">
                {Object.values(TABS_CONFIG).map(tab => <TabButton key={tab.id} id={tab.id as ActiveTab} label={tab.label} />)}
            </div>

            <div className="flex flex-wrap items-center gap-4 mb-6 p-4 bg-slate-50 rounded-lg border">
                <span className="font-semibold text-gray-700">Bộ lọc học sinh:</span>
                <div className="flex items-center gap-2">
                    <label htmlFor="stage-filter" className="text-sm">Nhóm lớp:</label>
                    <select id="stage-filter" value={stageFilter} onChange={e => setStageFilter(e.target.value as any)} className="px-3 py-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 bg-white">
                        <option value="all">Tất cả nhóm lớp</option>
                        <option value="Nhà trẻ">Nhà trẻ</option>
                        <option value="Mẫu giáo">Mẫu giáo</option>
                    </select>
                </div>
                 <div className="flex items-center gap-2">
                    <label htmlFor="class-filter" className="text-sm">Lớp:</label>
                    <select id="class-filter" value={classFilter} onChange={e => setClassFilter(e.target.value)} className="px-3 py-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 bg-white">
                        <option value="all">Tất cả lớp</option>
                        {uniqueClasses.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
                <div className="flex-grow text-right text-sm text-gray-600">
                    Tìm thấy <strong className="text-teal-700">{filteredRecords.length}</strong> học sinh.
                </div>
            </div>

            <div>
                {renderContent()}
            </div>

        </section>
    );
};

export default BulkImport;