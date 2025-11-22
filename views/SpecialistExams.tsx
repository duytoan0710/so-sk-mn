
import React, { useState } from 'react';
import type { ChildHealthRecord, SpecialistExam, PediatricsExam, EntExam, DentalExam, OtherExam, EyeExam } from '../types';
import InputGroup from '../components/InputGroup';

interface SpecialistExamsProps {
  record: ChildHealthRecord;
  setRecord: React.Dispatch<React.SetStateAction<ChildHealthRecord>>;
}

const emptyPediatrics: Omit<PediatricsExam, 'doctorSignature'> = { circulation: '', respiratory: '', digestion: '', urogenital: '', neuropsychiatric: '', otherClinical: '', conclusion: '', doctorName: '' };
const emptyEnt: Omit<EntExam, 'doctorSignature'> = { hearingLeftNormal: '', hearingLeftWhisper: '', hearingRightNormal: '', hearingRightWhisper: '', entDiseases: '', conclusion: '', doctorName: '' };
const emptyDental: Omit<DentalExam, 'doctorSignature'> = { upperJaw: '', lowerJaw: '', dentalDiseases: '', conclusion: '', doctorName: '' };
const emptyEye: Omit<EyeExam, 'doctorSignature'> = { visionWithoutGlassesRight: '', visionWithoutGlassesLeft: '', visionWithGlassesRight: '', visionWithGlassesLeft: '', eyeDiseases: '', conclusion: '', doctorName: '' };
const emptyOther: Omit<OtherExam, 'doctorSignature'> = { name: '', findings: '', conclusion: '', doctorName: '' };

const createEmptyExam = (): Omit<SpecialistExam, 'id'> => ({
    date: '',
    pediatrics: { ...emptyPediatrics, doctorSignature: '' },
    ent: { ...emptyEnt, doctorSignature: '' },
    dental: { ...emptyDental, doctorSignature: '' },
    eye: { ...emptyEye, doctorSignature: '' },
    other: { ...emptyOther, doctorSignature: '' },
});


const SpecialistExams: React.FC<SpecialistExamsProps> = ({ record, setRecord }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newExam, setNewExam] = useState(createEmptyExam());
  const [errors, setErrors] = useState<{ date?: string; }>({});
  const [openExamIndex, setOpenExamIndex] = useState<number | null>(0); // Open the first item by default

  const handleNewExamChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    if (name === 'date') {
        if (errors.date) {
            setErrors(prev => ({ ...prev, date: undefined }));
        }
        setNewExam(prev => ({ ...prev, [name]: value }));
    } else {
        const [section, field] = name.split('.');
        setNewExam(prev => ({
            ...prev,
            [section]: {
                // @ts-ignore
                ...prev[section],
                [field]: value
            }
        }));
    }
  };
  
  const validateExam = () => {
    const newErrors: { date?: string } = {};
    if (!newExam.date) newErrors.date = 'Vui lòng nhập ngày khám.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddExam = () => {
    if (!validateExam()) return;

    setIsSaving(true);
    setTimeout(() => {
      const examToAdd: SpecialistExam = {
        ...newExam,
        id: `se-${Date.now()}`,
        pediatrics: { ...newExam.pediatrics, doctorSignature: newExam.pediatrics.doctorName },
        ent: { ...newExam.ent, doctorSignature: newExam.ent.doctorName },
        dental: { ...newExam.dental, doctorSignature: newExam.dental.doctorName },
        eye: { ...newExam.eye, doctorSignature: newExam.eye.doctorName },
        other: { ...newExam.other, doctorSignature: newExam.other.doctorName },
      };
      setRecord(prev => ({ ...prev, specialistExams: [examToAdd, ...prev.specialistExams] }));
      handleCloseModal();
      setIsSaving(false);
      setOpenExamIndex(0); // Open the newly added exam
    }, 500);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setNewExam(createEmptyExam());
    setErrors({});
  };
  
  const toggleExamDetails = (index: number) => {
    setOpenExamIndex(prevIndex => (prevIndex === index ? null : index));
  };
  
  const sortedExams = [...record.specialistExams].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const renderField = (label: string, value: string) => (
      <div className="py-2 border-b border-gray-100 last:border-b-0">
        <span className="font-semibold text-gray-500 text-sm">{label}:</span>
        <p className="text-gray-800 pl-2">{value || <span className="italic text-gray-400">Chưa có dữ liệu</span>}</p>
      </div>
  );
  
  const renderDoctor = (doctorSignature: string) => (
     <div className="mt-2 pt-2 border-t border-gray-100 flex justify-between items-center">
        <h5 className="text-xs font-semibold text-gray-500">Bác sĩ khám</h5>
        <p className="text-gray-900 font-bold">{doctorSignature || <span className="italic text-gray-400 font-normal">Chưa có</span>}</p>
    </div>
  );

  return (
    <section>
       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b-2 border-teal-100 pb-2 mb-6">
            <h2 className="text-xl font-semibold text-teal-700 flex items-center gap-3">
                <i className="fa-solid fa-stethoscope"></i>
                Khám sức khỏe theo chuyên khoa
            </h2>
            <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg transition-colors inline-flex items-center gap-2 shadow-sm w-full sm:w-auto justify-center"
            >
                <i className="fa-solid fa-plus"></i>
                Thêm kết quả khám
            </button>
      </div>
      
      <div className="space-y-4">
        {sortedExams.length > 0 ? (
          sortedExams.map((exam, index) => (
            <div key={exam.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
              <button 
                onClick={() => toggleExamDetails(index)}
                className={`w-full flex justify-between items-center p-4 text-left transition-colors ${
                  openExamIndex === index ? 'bg-teal-100' : 'bg-gray-50 hover:bg-gray-100'
                }`}
                aria-expanded={openExamIndex === index}
              >
                <span className="font-bold text-teal-800 text-lg">Lần khám {sortedExams.length - index}</span>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-gray-600">Ngày: {new Date(exam.date).toLocaleDateString('vi-VN')}</span>
                  <i className={`fa-solid fa-chevron-down text-teal-600 transition-transform duration-300 ${openExamIndex === index ? 'rotate-180' : ''}`}></i>
                </div>
              </button>
              {openExamIndex === index && (
                <div className="p-4 md:p-6 border-t border-teal-200 bg-slate-50">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {/* Pediatrics */}
                        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                            <h4 className="font-bold text-base text-teal-700 mb-2 border-b pb-2">NHI KHOA</h4>
                            {renderField('a) Tuần hoàn', exam.pediatrics.circulation)}
                            {renderField('b) Hô hấp', exam.pediatrics.respiratory)}
                            {renderField('c) Tiêu hoá', exam.pediatrics.digestion)}
                            {renderField('d) Thận - Tiết niệu', exam.pediatrics.urogenital)}
                            {renderField('đ) Thần kinh - Tâm thần', exam.pediatrics.neuropsychiatric)}
                            {renderField('e) Khám lâm sàng khác', exam.pediatrics.otherClinical)}
                            {renderField('Kết luận', exam.pediatrics.conclusion)}
                            {renderDoctor(exam.pediatrics.doctorSignature)}
                        </div>
                        {/* ENT */}
                        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                            <h4 className="font-bold text-base text-teal-700 mb-2 border-b pb-2">TAI - MŨI - HỌNG</h4>
                            <div className="py-2 border-b border-gray-100">
                                <span className="font-semibold text-gray-500 text-sm">a) Kết quả khám thính lực:</span>
                                <div className="pl-4 text-sm mt-1 space-y-1">
                                    <p><strong>Tai trái:</strong> Nói thường: {exam.ent.hearingLeftNormal || '__'}m / Nói thầm: {exam.ent.hearingLeftWhisper || '__'}m</p>
                                    <p><strong>Tai phải:</strong> Nói thường: {exam.ent.hearingRightNormal || '__'}m / Nói thầm: {exam.ent.hearingRightWhisper || '__'}m</p>
                                </div>
                            </div>
                            {renderField('b) Các bệnh về tai - mũi - họng', exam.ent.entDiseases)}
                            {renderField('Kết luận', exam.ent.conclusion)}
                            {renderDoctor(exam.ent.doctorSignature)}
                        </div>
                         {/* Eye */}
                        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                            <h4 className="font-bold text-base text-teal-700 mb-2 border-b pb-2">MẮT</h4>
                            <div className="py-2 border-b border-gray-100">
                                <span className="font-semibold text-gray-500 text-sm">a) Kết quả khám thị lực:</span>
                                <div className="pl-4 text-sm mt-1 space-y-1">
                                    <p><strong>Không kính:</strong> Mắt phải: {exam.eye.visionWithoutGlassesRight || '__'}/10 / Mắt trái: {exam.eye.visionWithoutGlassesLeft || '__'}/10</p>
                                    <p><strong>Có kính:</strong> Mắt phải: {exam.eye.visionWithGlassesRight || '__'}/10 / Mắt trái: {exam.eye.visionWithGlassesLeft || '__'}/10</p>
                                </div>
                            </div>
                            {renderField('b) Các bệnh về mắt', exam.eye.eyeDiseases)}
                            {renderField('Kết luận', exam.eye.conclusion)}
                            {renderDoctor(exam.eye.doctorSignature)}
                        </div>
                        {/* Dental */}
                         <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                            <h4 className="font-bold text-base text-teal-700 mb-2 border-b pb-2">RĂNG - HÀM - MẶT</h4>
                            {renderField('a) Kết quả khám - Hàm trên', exam.dental.upperJaw)}
                            {renderField('a) Kết quả khám - Hàm dưới', exam.dental.lowerJaw)}
                            {renderField('b) Các bệnh về răng - hàm - mặt', exam.dental.dentalDiseases)}
                            {renderField('Kết luận', exam.dental.conclusion)}
                            {renderDoctor(exam.dental.doctorSignature)}
                        </div>
                        {/* Other */}
                        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm lg:col-span-2">
                            <h4 className="font-bold text-base text-teal-700 mb-2 border-b pb-2">CÁC CHUYÊN KHOA KHÁC</h4>
                            {renderField('Chuyên khoa', exam.other.name)}
                            {renderField('Kết quả', exam.other.findings)}
                            {renderField('Kết luận', exam.other.conclusion)}
                            {renderDoctor(exam.other.doctorSignature)}
                        </div>
                    </div>
                </div>
              )}
            </div>
          ))
        ) : (
             <div className="text-center py-10 bg-gray-50 rounded-lg">
                <p className="text-gray-500 italic">Chưa có kết quả khám chuyên khoa nào.</p>
             </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4" aria-modal="true" role="dialog">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl transform transition-all">
            <div className="flex justify-between items-center border-b p-4">
              <h3 className="text-xl font-semibold text-gray-800">Thêm kết quả khám mới</h3>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600 transition-colors text-2xl" aria-label="Đóng">&times;</button>
            </div>
            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InputGroup label="Ngày khám chung" id="exam-date" name="date" type="date" value={newExam.date} onChange={handleNewExamChange} error={errors.date} required />
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Col 1 */}
                <div className="space-y-6">
                    <fieldset className="bg-slate-50 border border-slate-200 p-4 rounded-lg">
                        <legend className="px-2 font-semibold text-teal-700">Nhi khoa</legend>
                        <div className="space-y-3">
                            <InputGroup label="a) Tuần hoàn" id="ped-circ" name="pediatrics.circulation" value={newExam.pediatrics.circulation} onChange={handleNewExamChange} />
                            <InputGroup label="b) Hô hấp" id="ped-resp" name="pediatrics.respiratory" value={newExam.pediatrics.respiratory} onChange={handleNewExamChange} />
                            <InputGroup label="c) Tiêu hoá" id="ped-dig" name="pediatrics.digestion" value={newExam.pediatrics.digestion} onChange={handleNewExamChange} />
                            <InputGroup label="d) Thận - Tiết niệu" id="ped-uro" name="pediatrics.urogenital" value={newExam.pediatrics.urogenital} onChange={handleNewExamChange} />
                            <InputGroup label="đ) Thần kinh - Tâm thần" id="ped-neur" name="pediatrics.neuropsychiatric" value={newExam.pediatrics.neuropsychiatric} onChange={handleNewExamChange} />
                            <InputGroup label="e) Khám lâm sàng khác" id="ped-oth" name="pediatrics.otherClinical" value={newExam.pediatrics.otherClinical} onChange={handleNewExamChange} />
                            <div><label htmlFor="ped-conc" className="block text-sm font-medium text-gray-700 mb-1">Kết luận</label><textarea id="ped-conc" name="pediatrics.conclusion" value={newExam.pediatrics.conclusion} onChange={handleNewExamChange} rows={2} className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm sm:text-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"></textarea></div>
                             <InputGroup label="Bác sĩ khám (Nhi)" id="ped-doc" name="pediatrics.doctorName" value={newExam.pediatrics.doctorName} onChange={handleNewExamChange} />
                        </div>
                    </fieldset>
                    <fieldset className="bg-slate-50 border border-slate-200 p-4 rounded-lg">
                        <legend className="px-2 font-semibold text-teal-700">Mắt</legend>
                        <div className="space-y-3">
                            <label className="block text-sm font-medium text-gray-700">a) Kết quả khám thị lực</label>
                            <div className="pl-2 space-y-3">
                                <p className="text-sm font-medium text-gray-600">Không kính:</p>
                                <div className="grid grid-cols-2 gap-x-4 pl-4">
                                    <InputGroup label="Mắt phải (.../10)" id="eye-nwr" name="eye.visionWithoutGlassesRight" value={newExam.eye.visionWithoutGlassesRight} onChange={handleNewExamChange} />
                                    <InputGroup label="Mắt trái (.../10)" id="eye-nwl" name="eye.visionWithoutGlassesLeft" value={newExam.eye.visionWithoutGlassesLeft} onChange={handleNewExamChange} />
                                </div>
                                <p className="text-sm font-medium text-gray-600">Có kính:</p>
                                <div className="grid grid-cols-2 gap-x-4 pl-4">
                                    <InputGroup label="Mắt phải (.../10)" id="eye-wwr" name="eye.visionWithGlassesRight" value={newExam.eye.visionWithGlassesRight} onChange={handleNewExamChange} />
                                    <InputGroup label="Mắt trái (.../10)" id="eye-wwl" name="eye.visionWithGlassesLeft" value={newExam.eye.visionWithGlassesLeft} onChange={handleNewExamChange} />
                                </div>
                            </div>
                            <InputGroup label="b) Các bệnh về mắt (nếu có)" id="eye-dis" name="eye.eyeDiseases" value={newExam.eye.eyeDiseases} onChange={handleNewExamChange} />
                            <div><label htmlFor="eye-conc" className="block text-sm font-medium text-gray-700 mb-1">Kết luận</label><textarea id="eye-conc" name="eye.conclusion" value={newExam.eye.conclusion} onChange={handleNewExamChange} rows={2} className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm sm:text-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"></textarea></div>
                            <InputGroup label="Bác sĩ khám (Mắt)" id="eye-doc" name="eye.doctorName" value={newExam.eye.doctorName} onChange={handleNewExamChange} />
                        </div>
                    </fieldset>
                    <fieldset className="bg-slate-50 border border-slate-200 p-4 rounded-lg">
                        <legend className="px-2 font-semibold text-teal-700">Các chuyên khoa khác</legend>
                         <div className="space-y-3">
                            <InputGroup label="Tên chuyên khoa (Ghi rõ)" id="oth-name" name="other.name" value={newExam.other.name} onChange={handleNewExamChange} />
                            <InputGroup label="Kết quả khám" id="oth-find" name="other.findings" value={newExam.other.findings} onChange={handleNewExamChange} />
                             <div><label htmlFor="oth-conc" className="block text-sm font-medium text-gray-700 mb-1">Kết luận</label><textarea id="oth-conc" name="other.conclusion" value={newExam.other.conclusion} onChange={handleNewExamChange} rows={2} className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm sm:text-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"></textarea></div>
                            <InputGroup label="Bác sĩ khám" id="oth-doc" name="other.doctorName" value={newExam.other.doctorName} onChange={handleNewExamChange} />
                        </div>
                    </fieldset>
                </div>
                {/* Col 2 */}
                <div className="space-y-6">
                     <fieldset className="bg-slate-50 border border-slate-200 p-4 rounded-lg">
                        <legend className="px-2 font-semibold text-teal-700">Tai - Mũi - Họng</legend>
                        <div className="space-y-3">
                            <label className="block text-sm font-medium text-gray-700">a) Kết quả khám thính lực</label>
                            <div className="grid grid-cols-2 gap-x-4 gap-y-2 pl-2">
                                <span className="font-medium text-sm">Tai trái:</span> <span className="font-medium text-sm">Tai phải:</span>
                                <InputGroup label="Nói thường (...m)" id="ent-hln" name="ent.hearingLeftNormal" value={newExam.ent.hearingLeftNormal} onChange={handleNewExamChange} />
                                <InputGroup label="Nói thường (...m)" id="ent-hrn" name="ent.hearingRightNormal" value={newExam.ent.hearingRightNormal} onChange={handleNewExamChange} />
                                <InputGroup label="Nói thầm (...m)" id="ent-hlw" name="ent.hearingLeftWhisper" value={newExam.ent.hearingLeftWhisper} onChange={handleNewExamChange} />
                                <InputGroup label="Nói thầm (...m)" id="ent-hrw" name="ent.hearingRightWhisper" value={newExam.ent.hearingRightWhisper} onChange={handleNewExamChange} />
                            </div>
                            <InputGroup label="b) Các bệnh về tai - mũi - họng" id="ent-dis" name="ent.entDiseases" value={newExam.ent.entDiseases} onChange={handleNewExamChange} />
                             <div><label htmlFor="ent-conc" className="block text-sm font-medium text-gray-700 mb-1">Kết luận</label><textarea id="ent-conc" name="ent.conclusion" value={newExam.ent.conclusion} onChange={handleNewExamChange} rows={2} className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm sm:text-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"></textarea></div>
                             <InputGroup label="Bác sĩ khám (TMH)" id="ent-doc" name="ent.doctorName" value={newExam.ent.doctorName} onChange={handleNewExamChange} />
                        </div>
                    </fieldset>
                    <fieldset className="bg-slate-50 border border-slate-200 p-4 rounded-lg">
                        <legend className="px-2 font-semibold text-teal-700">Răng - Hàm - Mặt</legend>
                        <div className="space-y-3">
                            <InputGroup label="a) Kết quả khám - Hàm trên" id="den-up" name="dental.upperJaw" value={newExam.dental.upperJaw} onChange={handleNewExamChange} />
                            <InputGroup label="a) Kết quả khám - Hàm dưới" id="den-low" name="dental.lowerJaw" value={newExam.dental.lowerJaw} onChange={handleNewExamChange} />
                            <InputGroup label="b) Các bệnh về răng - hàm - mặt" id="den-dis" name="dental.dentalDiseases" value={newExam.dental.dentalDiseases} onChange={handleNewExamChange} />
                            <div><label htmlFor="den-conc" className="block text-sm font-medium text-gray-700 mb-1">Kết luận</label><textarea id="den-conc" name="dental.conclusion" value={newExam.dental.conclusion} onChange={handleNewExamChange} rows={2} className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm sm:text-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"></textarea></div>
                            <InputGroup label="Bác sĩ khám (RHM)" id="den-doc" name="dental.doctorName" value={newExam.dental.doctorName} onChange={handleNewExamChange} />
                        </div>
                    </fieldset>
                </div>
              </div>
            </div>
            <div className="p-4 flex justify-end gap-3 bg-gray-50 border-t">
              <button onClick={handleCloseModal} className="px-5 py-2 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 font-semibold border border-gray-300">Hủy</button>
              <button onClick={handleAddExam} disabled={isSaving} className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold disabled:bg-indigo-400 disabled:cursor-wait w-32 text-center">
                {isSaving ? 'Đang lưu...' : 'Lưu kết quả'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default SpecialistExams;
