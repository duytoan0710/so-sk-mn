
import React, { useCallback } from 'react';
import type { ChildHealthRecord } from '../types';
import InputGroup from '../components/InputGroup';

interface SignaturesProps {
  record: ChildHealthRecord;
  setRecord: React.Dispatch<React.SetStateAction<ChildHealthRecord>>;
}

const Signatures: React.FC<SignaturesProps> = ({ record, setRecord }) => {

  const handleSignatureChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setRecord(prev => ({
      ...prev,
      signatures: {
        ...prev.signatures,
        endOfYear: {
          ...prev.signatures.endOfYear,
          [name]: value,
        }
      }
    }));
  }, [setRecord]);

  return (
    <section>
      <h2 className="text-xl font-semibold text-teal-700 border-b-2 border-teal-100 pb-2 mb-6 flex items-center gap-3">
        <i className="fa-solid fa-signature"></i>
        Xác nhận và Ký tên
      </h2>

      <div className="bg-slate-50 p-6 rounded-lg border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Xác nhận cuối năm học</h3>
        <p className="text-sm text-slate-600 mb-6">
          Phụ huynh, giáo viên và ban giám hiệu nhà trường ký tên để xác nhận các thông tin trong sổ là chính xác vào thời điểm cuối năm học.
        </p>
        <div className="space-y-6">
          {/* Parent Signature */}
          <div className="p-4 border rounded-md bg-white">
            <h4 className="font-medium text-gray-700 mb-3">Phụ huynh hoặc người giám hộ</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputGroup 
                label="Họ và tên người xác nhận" 
                id="parentName" 
                name="parentName"
                value={record.signatures.endOfYear.parentName}
                onChange={handleSignatureChange}
              />
              <InputGroup 
                label="Ngày xác nhận" 
                id="parentSignatureDate"
                name="parentSignatureDate"
                type="date"
                value={record.signatures.endOfYear.parentSignatureDate}
                onChange={handleSignatureChange}
              />
            </div>
            <p className="mt-2 text-xs text-gray-500 italic">Bằng việc nhập tên và ngày tháng, bạn xác nhận tính chính xác của các thông tin trong sổ.</p>
          </div>

          {/* Teacher Signature */}
          <div className="p-4 border rounded-md bg-white">
            <h4 className="font-medium text-gray-700 mb-3">Giáo viên phụ trách</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputGroup 
                label="Họ và tên người xác nhận" 
                id="teacherName" 
                name="teacherName"
                value={record.signatures.endOfYear.teacherName}
                onChange={handleSignatureChange}
              />
              <InputGroup 
                label="Ngày xác nhận" 
                id="teacherSignatureDate"
                name="teacherSignatureDate"
                type="date"
                value={record.signatures.endOfYear.teacherSignatureDate}
                onChange={handleSignatureChange}
              />
            </div>
            <p className="mt-2 text-xs text-gray-500 italic">Bằng việc nhập tên và ngày tháng, bạn xác nhận tính chính xác của các thông tin trong sổ.</p>
          </div>
          
          {/* Headmaster Signature */}
          <div className="p-4 border rounded-md bg-white">
            <h4 className="font-medium text-gray-700 mb-3">Ban giám hiệu nhà trường</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputGroup 
                label="Họ và tên người xác nhận" 
                id="headmasterName"
                name="headmasterName" 
                value={record.signatures.endOfYear.headmasterName}
                onChange={handleSignatureChange}
              />
              <InputGroup 
                label="Ngày xác nhận" 
                id="headmasterSignatureDate"
                name="headmasterSignatureDate"
                type="date"
                value={record.signatures.endOfYear.headmasterSignatureDate}
                onChange={handleSignatureChange}
              />
            </div>
             <p className="mt-2 text-xs text-gray-500 italic">Bằng việc nhập tên và ngày tháng, bạn xác nhận tính chính xác của các thông tin trong sổ.</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Signatures;
