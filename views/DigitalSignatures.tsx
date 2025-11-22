
import React, { useState, useMemo, useCallback } from 'react';
import type { ChildHealthRecord, MonthlySignature, SignatureInfo } from '../types';

interface DigitalSignaturesProps {
  records: ChildHealthRecord[];
  setRecords: React.Dispatch<React.SetStateAction<ChildHealthRecord[]>>;
  schoolYearFilter: string;
}

type MonthData = { year: number; month: number };

const DigitalSignatures: React.FC<DigitalSignaturesProps> = ({ records, setRecords, schoolYearFilter }) => {
  const [stageFilter, setStageFilter] = useState<'all' | 'Nhà trẻ' | 'Mẫu giáo'>('all');
  const [classFilter, setClassFilter] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState<MonthData | null>(null);
  const [selectedStudents, setSelectedStudents] = useState<Set<string>>(new Set());

  const schoolYearMonths = useMemo(() => {
    if (!schoolYearFilter || schoolYearFilter === 'all' || !/^\d{4}-\d{4}$/.test(schoolYearFilter)) return [];
    const startYear = parseInt(schoolYearFilter.split('-')[0], 10);
    const months: MonthData[] = [];
    for (let i = 0; i < 10; i++) {
      const month = (8 + i - 1) % 12 + 1;
      const year = startYear + Math.floor((8 + i - 1) / 12);
      months.push({ year, month });
    }
    return months;
  }, [schoolYearFilter]);
  
  const uniqueClasses = useMemo(() => {
    const filteredByYear = records.filter(r => schoolYearFilter === 'all' || r.schoolYear === schoolYearFilter);
    const classes = new Set(filteredByYear.map(r => r.personalInfo.class).filter(Boolean));
    return Array.from(classes).sort();
  }, [records, schoolYearFilter]);

  const filteredRecords = useMemo(() => records.filter(record => {
    const matchesSchoolYear = schoolYearFilter === 'all' || record.schoolYear === schoolYearFilter;
    const matchesStage = stageFilter === 'all' || record.preschoolStage === stageFilter;
    const matchesClass = classFilter === 'all' || record.personalInfo.class === classFilter;
    return matchesSchoolYear && matchesStage && matchesClass;
  }), [records, schoolYearFilter, stageFilter, classFilter]);
  
  const getMonthStatus = (monthData: MonthData) => {
    if (filteredRecords.length === 0) return { label: "N/A", color: "gray", signed: 0, total: 0 };
    
    const monthYear = `${monthData.year}-${String(monthData.month).padStart(2, '0')}`;
    
    let clerkSignedCount = 0;
    const states = filteredRecords.map(r => {
        const sig = r.monthlySignatures.find(s => s.monthYear === monthYear);
        if (!sig || !sig.xmlData) return 0; // Not started
        if (sig.teacherSignature.status !== 'Đã ký') return 1; // Pending Teacher
        if (sig.headmasterSignature.status !== 'Đã ký') return 2; // Pending Headmaster
        if (sig.clerkSignature.status !== 'Đã ký') return 3; // Pending Clerk
        clerkSignedCount++;
        return 4; // Done
    });

    const total = filteredRecords.length;

    // The overall status of the batch is determined by the EARLIEST stage that is not yet completed by ALL students.
    const allCompleted = states.every(s => s === 4);
    if (allCompleted) {
        return { label: "Hoàn tất", color: "green", signed: clerkSignedCount, total };
    }

    const allReadyForClerk = states.every(s => s >= 3);
    if (allReadyForClerk) {
        return { label: "Chờ văn thư ký", color: "purple", signed: clerkSignedCount, total };
    }
    
    const allReadyForHeadmaster = states.every(s => s >= 2);
    if (allReadyForHeadmaster) {
        return { label: "Chờ hiệu trưởng ký", color: "blue", signed: clerkSignedCount, total };
    }
    
    const anyStarted = states.some(s => s > 0);
    if (anyStarted) {
        // If at least one student has started, but not all are ready for the headmaster,
        // the process is still in the teacher's stage.
        return { label: "Chờ giáo viên ký", color: "sky", signed: clerkSignedCount, total };
    }
    
    // Default if no one has started
    return { label: "Chưa bắt đầu", color: "gray", signed: clerkSignedCount, total };
  };
  
  const handleSelectStudent = (id: string) => {
    setSelectedStudents(prev => {
        const newSet = new Set(prev);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        return newSet;
    });
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedStudents(new Set(filteredRecords.map(r => r.id)));
    } else {
      setSelectedStudents(new Set());
    }
  };
  
  const handleAction = useCallback((action: 'createXml' | 'teacherSign' | 'headmasterSign' | 'clerkSign') => {
      if (!selectedMonth) return;
      const monthYear = `${selectedMonth.year}-${String(selectedMonth.month).padStart(2, '0')}`;
      
      setRecords(prevRecords => {
          return prevRecords.map(record => {
              if (selectedStudents.has(record.id)) {
                  const newSignatures = [...record.monthlySignatures];
                  let monthSignature = newSignatures.find(s => s.monthYear === monthYear);

                  const createEmptySignature = (): MonthlySignature => ({
                      monthYear,
                      xmlData: null,
                      teacherSignature: { status: 'Chưa ký', timestamp: null, signerName: '' },
                      headmasterSignature: { status: 'Chưa ký', timestamp: null, signerName: '' },
                      clerkSignature: { status: 'Chưa ký', timestamp: null, signerName: '' },
                  });
                  
                  if (!monthSignature) {
                      monthSignature = createEmptySignature();
                      newSignatures.push(monthSignature);
                  }

                  const sign = (sigInfo: SignatureInfo, name: string) => {
                      sigInfo.status = 'Đã ký';
                      sigInfo.timestamp = new Date().toISOString();
                      sigInfo.signerName = name;
                  };

                  if (action === 'createXml') {
                      monthSignature.xmlData = `<HealthRecord id="${record.id}" student="${record.personalInfo.fullName}" month="${monthYear}">\n  <!-- Dữ liệu sức khỏe của học sinh trong tháng -->\n</HealthRecord>`;
                  } else if (action === 'teacherSign' && monthSignature.xmlData) {
                      sign(monthSignature.teacherSignature, 'Cô giáo chủ nhiệm');
                  } else if (action === 'headmasterSign' && monthSignature.teacherSignature.status === 'Đã ký') {
                      sign(monthSignature.headmasterSignature, 'Hiệu trưởng');
                  } else if (action === 'clerkSign' && monthSignature.headmasterSignature.status === 'Đã ký') {
                      sign(monthSignature.clerkSignature, 'Văn thư');
                  }
                  
                  return { ...record, monthlySignatures: newSignatures };
              }
              return record;
          });
      });
      setSelectedStudents(new Set());
  }, [selectedMonth, setRecords, selectedStudents]);

  const handleDownloadXml = (record: ChildHealthRecord, monthYear: string) => {
    const signature = record.monthlySignatures.find(s => s.monthYear === monthYear);
    if (signature?.xmlData) {
        const blob = new Blob([signature.xmlData], { type: 'application/xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${record.id}_${monthYear}.xml`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    } else {
        alert('Chưa có dữ liệu XML để tải.');
    }
  };


  const renderStatus = (sigInfo: SignatureInfo) => {
      const isSigned = sigInfo.status === 'Đã ký';
      return (
        <div className="flex flex-col items-center">
            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${isSigned ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                {sigInfo.status}
            </span>
            {isSigned && sigInfo.timestamp && (
                <span className="text-xs text-gray-500 mt-1">{new Date(sigInfo.timestamp).toLocaleDateString('vi-VN')}</span>
            )}
        </div>
      );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-gray-800 shrink-0">Ký số & Xuất sổ hàng loạt</h2>
        <div className="w-full sm:w-auto flex flex-wrap items-center gap-2">
           <select
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value as any)}
                className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 bg-white"
            >
                <option value="all">Tất cả nhóm lớp</option>
                <option value="Nhà trẻ">Nhà trẻ</option>
                <option value="Mẫu giáo">Mẫu giáo</option>
            </select>
             <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 bg-white"
            >
                <option value="all">Tất cả lớp</option>
                {uniqueClasses.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 border rounded-lg">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider">Tháng / Năm</th>
              <th className="px-6 py-3 text-center text-sm font-semibold text-gray-600 uppercase tracking-wider">Trạng thái</th>
              <th className="px-6 py-3 text-center text-sm font-semibold text-gray-600 uppercase tracking-wider">Số lượng</th>
              <th className="px-6 py-3 text-right text-sm font-semibold text-gray-600 uppercase tracking-wider">Hành động</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {schoolYearMonths.map((monthData) => {
                 const status = getMonthStatus(monthData);
                 const statusColorClasses = {
                     gray: 'bg-gray-100 text-gray-800',
                     green: 'bg-green-100 text-green-800',
                     sky: 'bg-sky-100 text-sky-800',
                     blue: 'bg-blue-100 text-blue-800',
                     purple: 'bg-purple-100 text-purple-800',
                 }[status.color] || 'bg-gray-100 text-gray-800';

                 return (
                    <tr key={`${monthData.year}-${monthData.month}`}>
                      <td className="px-6 py-4 whitespace-nowrap text-lg font-bold text-gray-800">{String(monthData.month).padStart(2, '0')}/{monthData.year}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <span className={`px-3 py-1 text-sm font-semibold rounded-full ${statusColorClasses}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center font-medium">{status.signed} / {status.total}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button onClick={() => setSelectedMonth(monthData)} className="px-4 py-2 bg-teal-600 text-white font-semibold rounded-md shadow-sm hover:bg-teal-700 disabled:bg-gray-300 transition-colors">
                          Xem chi tiết
                        </button>
                      </td>
                    </tr>
                 )
            })}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {selectedMonth && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4" aria-modal="true">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-7xl transform transition-all flex flex-col h-[90vh]">
                <div className="flex justify-between items-center border-b border-teal-700 px-6 py-4 bg-teal-600">
                    <h3 className="text-xl font-bold text-white">
                        Chi tiết ký số - Tháng {String(selectedMonth.month).padStart(2, '0')}/{selectedMonth.year}
                    </h3>
                    <button onClick={() => { setSelectedMonth(null); setSelectedStudents(new Set()); }} className="text-teal-100 hover:text-white text-3xl leading-none" aria-label="Đóng">&times;</button>
                </div>
                <div className="p-4 bg-gray-50 border-b flex flex-wrap items-center gap-3">
                    <span className="font-semibold mr-2 shrink-0">Tác vụ hàng loạt:</span>
                    <div className="flex items-center gap-2 flex-wrap">
                        <button onClick={() => handleAction('createXml')} disabled={selectedStudents.size === 0} className="px-3 py-1.5 text-sm bg-sky-500 text-white rounded-md hover:bg-sky-600 disabled:bg-gray-400">Bước 1: Giáo viên tạo file XML</button>
                        <i className="fa-solid fa-arrow-right text-gray-400"></i>
                        <button onClick={() => handleAction('teacherSign')} disabled={selectedStudents.size === 0} className="px-3 py-1.5 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:bg-gray-400">Bước 2: Giáo viên ký số</button>
                        <i className="fa-solid fa-arrow-right text-gray-400"></i>
                        <button onClick={() => handleAction('headmasterSign')} disabled={selectedStudents.size === 0} className="px-3 py-1.5 text-sm bg-purple-500 text-white rounded-md hover:bg-purple-600 disabled:bg-gray-400">Bước 3: Hiệu trưởng ký số</button>
                        <i className="fa-solid fa-arrow-right text-gray-400"></i>
                        <button onClick={() => handleAction('clerkSign')} disabled={selectedStudents.size === 0} className="px-3 py-1.5 text-sm bg-green-500 text-white rounded-md hover:bg-green-600 disabled:bg-gray-400">Bước 4: Văn thư ký số</button>
                    </div>
                    <div className="flex-grow"></div>
                    <button onClick={() => alert("Chức năng đang phát triển")} disabled={selectedStudents.size === 0} className="px-3 py-1.5 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:bg-gray-400 ml-auto">Xuất PDF</button>
                </div>
                <div className="flex-1 overflow-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-100 sticky top-0">
                            <tr>
                                <th className="px-4 py-4 text-left align-middle"><input type="checkbox" onChange={handleSelectAll} className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500" /></th>
                                <th className="px-4 py-4 text-left text-sm font-semibold text-gray-600 align-middle">STT</th>
                                <th className="px-4 py-4 text-left text-sm font-semibold text-gray-600 align-middle">Họ và tên</th>
                                <th className="px-4 py-4 text-center text-sm font-semibold text-gray-600 align-middle">Giáo viên</th>
                                <th className="px-4 py-4 text-center text-sm font-semibold text-gray-600 align-middle">Hiệu trưởng</th>
                                <th className="px-4 py-4 text-center text-sm font-semibold text-gray-600 align-middle">Văn thư</th>
                                <th className="px-4 py-4 text-center text-sm font-semibold text-gray-600 align-middle">Tệp tin</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                           {filteredRecords.map((record, index) => {
                               const monthYear = `${selectedMonth.year}-${String(selectedMonth.month).padStart(2, '0')}`;
                               const signature = record.monthlySignatures.find(s => s.monthYear === monthYear) || {
                                   teacherSignature: { status: 'Chưa ký', timestamp: null },
                                   headmasterSignature: { status: 'Chưa ký', timestamp: null },
                                   clerkSignature: { status: 'Chưa ký', timestamp: null },
                                   xmlData: null,
                               };
                               return (
                                   <tr key={record.id} className={selectedStudents.has(record.id) ? 'bg-teal-50' : ''}>
                                        <td className="px-4 py-4 text-left align-middle"><input type="checkbox" checked={selectedStudents.has(record.id)} onChange={() => handleSelectStudent(record.id)} className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500" /></td>
                                        <td className="px-4 py-4 text-sm text-gray-500 align-middle">{index + 1}</td>
                                        <td className="px-4 py-4 text-sm font-medium text-gray-900 align-middle">{record.personalInfo.fullName}</td>
                                        <td className="px-4 py-4 text-center align-middle">{renderStatus(signature.teacherSignature)}</td>
                                        <td className="px-4 py-4 text-center align-middle">{renderStatus(signature.headmasterSignature)}</td>
                                        <td className="px-4 py-4 text-center align-middle">{renderStatus(signature.clerkSignature)}</td>
                                        <td className="px-4 py-4 text-center align-middle">
                                            <div className="flex justify-center gap-2">
                                                <button onClick={() => alert("Chức năng đang phát triển")} disabled={!signature.xmlData} className="text-red-500 hover:text-red-700 disabled:text-gray-300 text-lg"><i className="fa-solid fa-file-pdf"></i></button>
                                                <button onClick={() => handleDownloadXml(record, monthYear)} disabled={!signature.xmlData} className="text-blue-500 hover:text-blue-700 disabled:text-gray-300 text-lg"><i className="fa-solid fa-file-code"></i></button>
                                            </div>
                                        </td>
                                   </tr>
                               );
                           })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
      )}

    </div>
  );
};

export default DigitalSignatures;
