
import React, { useState, useMemo, useEffect } from 'react';
import type { ChildHealthRecord } from '../types';

interface StudentListViewProps {
  records: ChildHealthRecord[];
  onSelectStudent: (id: string) => void;
  schoolYearFilter: string;
  onGenerateRecordIds: (ids: string[]) => void;
}

const GenerateRecordIdModal = ({ isOpen, onClose, onConfirm, count }: { isOpen: boolean, onClose: () => void, onConfirm: () => void, count: number }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 p-4" aria-modal="true" role="dialog">
            <div className="relative bg-white rounded-2xl shadow-2xl p-6 sm:p-8 max-w-2xl w-full">
                <button onClick={onClose} className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 transition-colors" aria-label="Đóng">
                    <i className="fa-solid fa-times text-2xl"></i>
                </button>

                <div className="flex flex-col items-center text-center gap-4 mb-5">
                    <div className="flex-shrink-0 flex items-center justify-center h-16 w-16 rounded-full bg-teal-100">
                        <i className="fa-solid fa-id-card text-teal-600 text-3xl"></i>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900" id="modal-title">Xác nhận khởi tạo mã số sổ</h3>
                </div>

                <div className="text-gray-600 space-y-5 text-base text-center">
                    <p>Bạn sắp khởi tạo mã số sổ cho <strong>{count}</strong> học sinh đã chọn.</p>
                    
                    <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-inner">
                        <p className="font-semibold text-gray-800 mb-4">Cấu trúc mã số sẽ được tạo tự động như sau:</p>
                        <div className="text-sm">
                            <code className="bg-gray-200 text-gray-900 px-2 py-1 rounded-md font-mono">SYTMN + Số định danh cá nhân của học sinh</code>
                            <br/>
                            <span className="text-xs text-gray-500 italic ml-1">Ví dụ: SYTMN079210922002</span>
                        </div>

                        <div className="mt-4 text-sm text-teal-900 bg-teal-50 p-3 rounded-lg flex items-start gap-3 text-left">
                            <div className="mt-0.5 text-teal-600">
                                <i className="fa-solid fa-circle-info"></i>
                            </div>
                            <span className="flex-1">Hệ thống sẽ tự động lấy mã số định danh của học sinh để tạo mã số sổ.</span>
                        </div>
                    </div>
                </div>

                <div className="mt-8 flex justify-center gap-4">
                    <button 
                        onClick={onClose} 
                        className="px-6 py-2.5 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 font-semibold transition-colors border border-gray-300"
                    >
                        Hủy
                    </button>
                    <button 
                        onClick={onConfirm} 
                        className="px-6 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 font-semibold transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
                    >
                        Xác nhận
                    </button>
                </div>
            </div>
        </div>
    );
};


const StudentListView: React.FC<StudentListViewProps> = ({ records, onSelectStudent, schoolYearFilter, onGenerateRecordIds }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState<'all' | 'Nhà trẻ' | 'Mẫu giáo'>('all');
  const [classFilter, setClassFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'issued' | 'not_issued'>('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);

  const uniqueClasses = useMemo(() => {
    const filteredByYear = records.filter(r => schoolYearFilter === 'all' || r.schoolYear === schoolYearFilter);
    const classes = new Set(filteredByYear.map(r => r.personalInfo.class).filter(Boolean));
    return Array.from(classes).sort();
  }, [records, schoolYearFilter]);

  useEffect(() => {
    if (classFilter !== 'all' && !uniqueClasses.includes(classFilter)) {
      setClassFilter('all');
    }
  }, [uniqueClasses, classFilter]);

  const filteredRecords = useMemo(() => records.filter(record => {
    const matchesSearch = record.personalInfo.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (record.recordId && record.recordId.toLowerCase().includes(searchTerm.toLowerCase())) ||
                          record.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSchoolYear = schoolYearFilter === 'all' || record.schoolYear === schoolYearFilter;
    const matchesStage = stageFilter === 'all' || record.preschoolStage === stageFilter;
    const matchesClass = classFilter === 'all' || record.personalInfo.class === classFilter;
    const matchesStatus = statusFilter === 'all' ||
                          (statusFilter === 'issued' && !!record.recordId) ||
                          (statusFilter === 'not_issued' && !record.recordId);
    
    return matchesSearch && matchesSchoolYear && matchesStage && matchesClass && matchesStatus;
  }), [records, searchTerm, schoolYearFilter, stageFilter, classFilter, statusFilter]);

  const eligibleForGeneration = useMemo(() => 
    filteredRecords.filter(r => !r.recordId), 
    [filteredRecords]
  );

  const handleSelect = (id: string) => {
    setSelectedIds(prev => {
        const newSet = new Set(prev);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        return newSet;
    });
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
        const allEligibleIds = eligibleForGeneration.map(r => r.id);
        setSelectedIds(new Set(allEligibleIds));
    } else {
        setSelectedIds(new Set());
    }
  };
  
  const handleConfirmGeneration = () => {
    onGenerateRecordIds(Array.from(selectedIds));
    setIsModalOpen(false);
    setSelectedIds(new Set());
  };
  
  const isAllSelected = eligibleForGeneration.length > 0 && selectedIds.size === eligibleForGeneration.length;

  return (
    <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm">
      <div className="flex flex-col sm:flex-row justify-start items-center mb-6 gap-4">
        <div className="w-full flex flex-wrap items-center gap-2">
           <button
             onClick={() => setIsModalOpen(true)}
             disabled={selectedIds.size === 0}
             className="px-4 py-2 bg-teal-600 text-white font-semibold rounded-md shadow-sm hover:bg-teal-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-2"
           >
             <i className="fa-solid fa-id-card"></i>
             Khởi tạo sổ ({selectedIds.size})
           </button>
           <select
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value as any)}
                className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 bg-white"
                aria-label="Lọc theo nhóm lớp"
            >
                <option value="all">Tất cả nhóm lớp</option>
                <option value="Nhà trẻ">Nhà trẻ</option>
                <option value="Mẫu giáo">Mẫu giáo</option>
            </select>
             <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 bg-white"
                aria-label="Lọc theo lớp"
            >
                <option value="all">Tất cả lớp</option>
                {uniqueClasses.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 bg-white"
                aria-label="Lọc theo trạng thái"
            >
                <option value="all">Tất cả trạng thái</option>
                <option value="issued">Đã cấp mã sổ</option>
                <option value="not_issued">Chưa cấp mã sổ</option>
            </select>
          <div className="relative flex-grow">
            <i className="fa-solid fa-search absolute top-1/2 left-3 -translate-y-1/2 text-gray-400"></i>
            <input
              type="text"
              placeholder="Tìm theo tên hoặc Số định danh cá nhân"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gradient-to-r from-teal-500 to-cyan-600">
            <tr>
              <th scope="col" className="px-2 sm:px-4 py-3 text-left border-r border-white/20">
                <input 
                    type="checkbox" 
                    className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                    onChange={handleSelectAll}
                    checked={isAllSelected}
                    disabled={eligibleForGeneration.length === 0}
                    aria-label="Chọn tất cả học sinh đủ điều kiện"
                />
              </th>
              <th className="px-2 sm:px-6 py-3 text-center text-xs sm:text-sm font-semibold text-white uppercase tracking-wider border-r border-white/20">STT</th>
              <th className="px-2 sm:px-6 py-3 text-center text-xs sm:text-sm font-semibold text-white uppercase tracking-wider border-r border-white/20">Mã số định danh</th>
              <th className="px-2 sm:px-6 py-3 text-left text-xs sm:text-sm font-semibold text-white uppercase tracking-wider border-r border-white/20">Họ và tên</th>
              <th className="px-2 sm:px-6 py-3 text-center text-xs sm:text-sm font-semibold text-white uppercase tracking-wider border-r border-white/20">Nhóm lớp</th>
              <th className="px-2 sm:px-6 py-3 text-center text-xs sm:text-sm font-semibold text-white uppercase tracking-wider border-r border-white/20">Lớp</th>
              <th className="px-2 sm:px-6 py-3 text-center text-xs sm:text-sm font-semibold text-white uppercase tracking-wider border-r border-white/20">Mã số sổ</th>
              <th className="px-2 sm:px-6 py-3 text-right text-xs sm:text-sm font-semibold text-white uppercase tracking-wider">Hành động</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredRecords.length > 0 ? (
              filteredRecords.map((record, index) => (
                <tr key={record.id} className={`transition-colors ${selectedIds.has(record.id) ? 'bg-teal-50' : 'hover:bg-gray-50'}`}>
                  <td className="px-2 sm:px-4 py-4 border-r border-gray-200">
                    {!record.recordId && (
                        <input 
                            type="checkbox" 
                            className="h-4 w-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                            checked={selectedIds.has(record.id)}
                            onChange={() => handleSelect(record.id)}
                            aria-label={`Chọn ${record.personalInfo.fullName}`}
                        />
                    )}
                  </td>
                  <td className="px-2 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center border-r border-gray-200">{index + 1}</td>
                  <td className="px-2 sm:px-6 py-4 whitespace-nowrap text-xs sm:text-sm text-gray-500 font-mono text-center border-r border-gray-200">{record.id}</td>
                  <td className="px-2 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 border-r border-gray-200">{record.personalInfo.fullName || '(Chưa có tên)'}</td>
                  <td className="px-2 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center border-r border-gray-200">{record.preschoolStage}</td>
                  <td className="px-2 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center border-r border-gray-200">{record.personalInfo.class}</td>
                  <td className="px-2 sm:px-6 py-4 whitespace-nowrap text-xs sm:text-sm text-gray-500 text-center border-r border-gray-200">{record.recordId ? <span className="font-semibold text-green-700 font-mono">{record.recordId}</span> : <span className="text-xs text-gray-400 italic">Chưa có</span>}</td>
                  <td className="px-2 sm:px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    {record.recordId ? (
                      <button
                        onClick={() => onSelectStudent(record.id)}
                        className="text-teal-600 hover:text-teal-800 transition-colors"
                      >
                        Xem chi tiết
                      </button>
                    ) : (
                      <div>
                        <button
                          disabled
                          className="text-gray-400 cursor-not-allowed"
                        >
                          Xem chi tiết
                        </button>
                        <p className="text-red-500 text-xs mt-1">Cần tạo sổ</p>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="px-6 py-10 text-center text-gray-500">
                  {records.length === 0 ? "Chưa có học sinh nào trong danh sách." : "Không tìm thấy học sinh phù hợp."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <GenerateRecordIdModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirmGeneration}
        count={selectedIds.size}
      />
    </div>
  );
};

export default StudentListView;
