
import React, { useCallback, useState } from 'react';
import type { ChildHealthRecord } from '../types';
import InputGroup from '../components/InputGroup';

interface GeneralInfoProps {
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
        className="w-full flex justify-between items-center text-xl font-semibold text-teal-700 border-b-2 border-teal-100 pb-2"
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
    <div className={`transition-[max-height,padding] duration-500 ease-in-out overflow-hidden ${isCollapsed ? 'max-h-0 pt-0' : 'max-h-[1500px] pt-6'}`}>
        {children}
    </div>
);


const GeneralInfo: React.FC<GeneralInfoProps> = ({ record, setRecord }) => {
  const [photoPreview, setPhotoPreview] = useState<string | null>(record.personalInfo.photo);
  const [collapsedSections, setCollapsedSections] = useState({
    recordInfo: true,
    childAndFamily: false, // Default to open
    fatherInfo: true,
    motherInfo: true,
    healthHistory: true,
  });

  const toggleSection = (section: keyof typeof collapsedSections) => {
    setCollapsedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handlePersonalInfoChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setRecord(prev => ({ ...prev, personalInfo: { ...prev.personalInfo, [name]: value } }));
  }, [setRecord]);

  const handleFamilyInfoChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setRecord(prev => ({ ...prev, familyInfo: { ...prev.familyInfo, [name]: value } }));
  }, [setRecord]);

  const handleHealthHistoryChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setRecord(prev => ({ ...prev, healthHistory: { ...prev.healthHistory, [name]: value } }));
  }, [setRecord]);
  
  const handleCheckboxChange = (field: keyof ChildHealthRecord['healthHistory'], value: string) => {
    setRecord(prev => {
        const currentValues = prev.healthHistory[field] as string[] || [];
        const newValues = currentValues.includes(value)
            ? currentValues.filter(item => item !== value)
            : [...currentValues, value];
        return { ...prev, healthHistory: { ...prev.healthHistory, [field]: newValues } };
    });
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setRecord(prev => ({...prev, personalInfo: {...prev.personalInfo, photo: base64String }}));
        setPhotoPreview(base64String);
      };
      reader.readAsDataURL(file);
    }
  };


  const HealthHistoryForNhaTre = () => (
    <div className="space-y-8">
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">1. Tình trạng lúc sinh</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-3">
                {['Bình thường', 'Đẻ thiếu tháng', 'Đẻ thừa tháng', 'Đẻ có can thiệp', 'Đẻ ngạt'].map(item => (
                    <div key={item} className="flex items-center">
                        <input id={item} type="checkbox" checked={record.healthHistory.birthCondition.includes(item)} onChange={() => handleCheckboxChange('birthCondition', item)} className="h-4 w-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500" />
                        <label htmlFor={item} className="ml-3 block text-sm text-gray-900">{item}</label>
                    </div>
                ))}
            </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-8">
            <div>
                <label htmlFor="maternalHealthIssues" className="block text-sm font-medium text-gray-700 mb-3">2. Mẹ bị bệnh trong thời kì mang thai</label>
                <input 
                    type="text"
                    id="maternalHealthIssues"
                    name="maternalHealthIssues"
                    value={record.healthHistory.maternalHealthIssues}
                    onChange={handleHealthHistoryChange}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">3. Tiền sử bệnh/tật của trẻ</label>
                <div className="grid grid-cols-2 gap-x-8 gap-y-3">
                    {['Hen', 'Động kinh', 'Dị ứng', 'Tim bẩm sinh'].map(item => (
                        <div key={item} className="flex items-center">
                            <input id={`cond-${item}`} type="checkbox" checked={record.healthHistory.preExistingConditions.includes(item)} onChange={() => handleCheckboxChange('preExistingConditions', item)} className="h-4 w-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500" />
                            <label htmlFor={`cond-${item}`} className="ml-3 block text-sm text-gray-900">{item}</label>
                        </div>
                    ))}
                </div>
            </div>
        </div>

        <div>
            <label htmlFor="currentTreatments" className="block text-sm font-medium text-gray-700 mb-1">4. Hiện tại có đang điều trị bệnh gì không? Nếu có, ghi rõ tên bệnh và liệt kê các thuốc đang dùng:</label>
            <textarea id="currentTreatments" name="currentTreatments" rows={3} value={record.healthHistory.currentTreatments} onChange={handleHealthHistoryChange} className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"></textarea>
        </div>
        
        <div>
            <label htmlFor="otherHealthNotes" className="block text-sm font-medium text-gray-700 mb-1">5. Những vấn đề cần lưu ý khác về sức khoẻ (ví dụ: dị ứng thức ăn, khó ngủ, chảy máu cam...):</label>
            <textarea id="otherHealthNotes" name="otherHealthNotes" rows={3} value={record.healthHistory.otherHealthNotes} onChange={handleHealthHistoryChange} className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"></textarea>
        </div>
    </div>
  );

  const HealthHistoryForMauGiao = () => (
    <div className="space-y-8">
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">1. Tiền sử bệnh/tật của trẻ</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-3">
                {['Hen', 'Động kinh', 'Dị ứng', 'Tim bẩm sinh'].map(item => (
                    <div key={item} className="flex items-center">
                        <input id={`cond-mg-${item}`} type="checkbox" checked={record.healthHistory.preExistingConditions.includes(item)} onChange={() => handleCheckboxChange('preExistingConditions', item)} className="h-4 w-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500" />
                        <label htmlFor={`cond-mg-${item}`} className="ml-3 block text-sm text-gray-900">{item}</label>
                    </div>
                ))}
            </div>
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">2. Các bệnh đã mắc</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-3">
                {['Sởi', 'Quai bị', 'Thủy đậu', 'Sốt xuất huyết', 'Tay chân miệng'].map(item => (
                    <div key={item} className="flex items-center">
                        <input id={`ill-${item}`} type="checkbox" checked={record.healthHistory.pastIllnesses?.includes(item)} onChange={() => handleCheckboxChange('pastIllnesses', item)} className="h-4 w-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500" />
                        <label htmlFor={`ill-${item}`} className="ml-3 block text-sm text-gray-900">{item}</label>
                    </div>
                ))}
            </div>
        </div>
        
        <div>
            <label htmlFor="allergyDetails" className="block text-sm font-medium text-gray-700 mb-1">3. Tiền sử dị ứng (ghi rõ dị ứng với thuốc, thức ăn... gì)</label>
            <textarea id="allergyDetails" name="allergyDetails" rows={3} value={record.healthHistory.allergyDetails || ''} onChange={handleHealthHistoryChange} className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"></textarea>
        </div>

         <div>
            <label htmlFor="psychologicalNotes" className="block text-sm font-medium text-gray-700 mb-1">4. Đặc điểm tâm sinh lý (ghi rõ các vấn đề cần lưu ý: tăng động, tự kỷ, khó tập trung...)</label>
            <textarea id="psychologicalNotes" name="psychologicalNotes" rows={3} value={record.healthHistory.psychologicalNotes || ''} onChange={handleHealthHistoryChange} className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"></textarea>
        </div>

        <div>
            <label htmlFor="currentTreatments" className="block text-sm font-medium text-gray-700 mb-1">5. Hiện tại có đang điều trị bệnh gì không? Nếu có, ghi rõ tên bệnh và liệt kê các thuốc đang dùng:</label>
            <textarea id="currentTreatments" name="currentTreatments" rows={3} value={record.healthHistory.currentTreatments} onChange={handleHealthHistoryChange} className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"></textarea>
        </div>
        
        <div>
            <label htmlFor="otherHealthNotes" className="block text-sm font-medium text-gray-700 mb-1">6. Những vấn đề cần lưu ý khác về sức khoẻ (ví dụ: khó ngủ, chảy máu cam...):</label>
            <textarea id="otherHealthNotes" name="otherHealthNotes" rows={3} value={record.healthHistory.otherHealthNotes} onChange={handleHealthHistoryChange} className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"></textarea>
        </div>
    </div>
  );


  return (
    <div className="space-y-4">
       <section>
        <SectionHeader 
          title="Thông tin chung về sổ" 
          icon="fa-solid fa-book-medical"
          isCollapsed={collapsedSections.recordInfo}
          onToggle={() => toggleSection('recordInfo')}
        />
        <CollapsibleContent isCollapsed={collapsedSections.recordInfo}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                    <label htmlFor="recordId" className="block text-sm font-medium text-gray-700 mb-1">Mã số sổ</label>
                    <div id="recordId" className="block w-full px-3 py-2 border border-gray-200 bg-gray-100 rounded-md shadow-sm sm:text-sm text-gray-600">
                        {record.recordId || '(Chưa có mã số)'}
                    </div>
                </div>
                <div>
                    <label htmlFor="preschoolStage" className="block text-sm font-medium text-gray-700 mb-1">Cấp học</label>
                    <div id="preschoolStage" className="block w-full px-3 py-2 border border-gray-200 bg-gray-100 rounded-md shadow-sm sm:text-sm text-gray-600">
                        {record.preschoolStage || '(Chưa có thông tin)'}
                    </div>
                </div>
            </div>
        </CollapsibleContent>
      </section>

      <section>
        <SectionHeader 
          title="Thông tin về trẻ và gia đình" 
          icon="fa-solid fa-users"
          isCollapsed={collapsedSections.childAndFamily}
          onToggle={() => toggleSection('childAndFamily')}
        />
        <CollapsibleContent isCollapsed={collapsedSections.childAndFamily}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Left Side: Info */}
              <div className="md:col-span-2 space-y-6">
                <div>
                  <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">Họ và tên trẻ (chữ in hoa)</label>
                  <div id="fullName" className="block w-full px-3 py-2 border border-gray-200 bg-gray-100 rounded-md shadow-sm sm:text-sm text-gray-600 cursor-not-allowed">
                    {record.personalInfo.fullName}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="dob" className="block text-sm font-medium text-gray-700 mb-1">Ngày, tháng, năm sinh</label>
                    <div id="dob" className="block w-full px-3 py-2 border border-gray-200 bg-gray-100 rounded-md shadow-sm sm:text-sm text-gray-600 cursor-not-allowed">
                      {record.personalInfo.dob ? new Date(record.personalInfo.dob).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : ''}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-1">Giới tính</label>
                    <div id="gender" className="block w-full px-3 py-2 border border-gray-200 bg-gray-100 rounded-md shadow-sm sm:text-sm text-gray-600 cursor-not-allowed">
                      {record.personalInfo.gender}
                    </div>
                  </div>
                </div>
                
                <InputGroup label="Mã số BHYT" id="insuranceCode" name="insuranceCode" value={record.personalInfo.insuranceCode} onChange={handlePersonalInfoChange} />
              </div>

              {/* Right Side: Photo */}
              <div className="md:col-span-1 flex flex-col items-center justify-start">
                <label className="block text-sm font-medium text-gray-700 mb-2 self-start md:self-center">Ảnh của trẻ</label>
                <div className="w-40 h-52 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center mb-3 bg-gray-50 overflow-hidden">
                  {photoPreview ? <img src={photoPreview} alt="Ảnh của trẻ" className="w-full h-full object-cover" /> : <span className="text-xs text-gray-500 text-center px-2">Ảnh của trẻ</span>}
                </div>
                <label htmlFor="photo-upload" className="cursor-pointer bg-white py-2 px-3 border border-gray-300 rounded-md shadow-sm text-sm leading-4 font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500">
                  <span>Tải ảnh lên</span>
                  <input id="photo-upload" name="photo-upload" type="file" className="sr-only" onChange={handlePhotoChange} accept="image/*" />
                </label>
              </div>
            </div>
        </CollapsibleContent>
      </section>

       <section>
        <SectionHeader 
          title="Thông tin cha hoặc người giám hộ" 
          icon="fa-solid fa-person"
          isCollapsed={collapsedSections.fatherInfo}
          onToggle={() => toggleSection('fatherInfo')}
        />
        <CollapsibleContent isCollapsed={collapsedSections.fatherInfo}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                    <label htmlFor="fatherFullName" className="block text-sm font-medium text-gray-700 mb-1">Họ và tên</label>
                    <div id="fatherFullName" className="block w-full px-3 py-2 border border-gray-200 bg-gray-100 rounded-md shadow-sm sm:text-sm text-gray-600 cursor-not-allowed">
                        {record.familyInfo.father.fullName}
                    </div>
                </div>
                <div>
                    <label htmlFor="fatherOccupation" className="block text-sm font-medium text-gray-700 mb-1">Nghề nghiệp</label>
                    <div id="fatherOccupation" className="block w-full px-3 py-2 border border-gray-200 bg-gray-100 rounded-md shadow-sm sm:text-sm text-gray-600 cursor-not-allowed">
                        {record.familyInfo.father.occupation}
                    </div>
                </div>
                <div>
                    <label htmlFor="fatherPhone" className="block text-sm font-medium text-gray-700 mb-1">Điện thoại</label>
                    <div id="fatherPhone" className="block w-full px-3 py-2 border border-gray-200 bg-gray-100 rounded-md shadow-sm sm:text-sm text-gray-600 cursor-not-allowed">
                        {record.familyInfo.father.phone}
                    </div>
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                    <label htmlFor="fatherAddress" className="block text-sm font-medium text-gray-700 mb-1">Chỗ ở hiện tại</label>
                    <div id="fatherAddress" className="block w-full px-3 py-2 border border-gray-200 bg-gray-100 rounded-md shadow-sm sm:text-sm text-gray-600 cursor-not-allowed">
                        {record.familyInfo.father.address}
                    </div>
                </div>
            </div>
        </CollapsibleContent>
       </section>
       
       <section>
        <SectionHeader 
            title="Thông tin mẹ hoặc người giám hộ" 
            icon="fa-solid fa-person-dress"
            isCollapsed={collapsedSections.motherInfo}
            onToggle={() => toggleSection('motherInfo')}
        />
        <CollapsibleContent isCollapsed={collapsedSections.motherInfo}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                    <label htmlFor="motherFullName" className="block text-sm font-medium text-gray-700 mb-1">Họ và tên</label>
                    <div id="motherFullName" className="block w-full px-3 py-2 border border-gray-200 bg-gray-100 rounded-md shadow-sm sm:text-sm text-gray-600 cursor-not-allowed">
                        {record.familyInfo.mother.fullName}
                    </div>
                </div>
                <div>
                    <label htmlFor="motherOccupation" className="block text-sm font-medium text-gray-700 mb-1">Nghề nghiệp</label>
                    <div id="motherOccupation" className="block w-full px-3 py-2 border border-gray-200 bg-gray-100 rounded-md shadow-sm sm:text-sm text-gray-600 cursor-not-allowed">
                        {record.familyInfo.mother.occupation}
                    </div>
                </div>
                <div>
                    <label htmlFor="motherPhone" className="block text-sm font-medium text-gray-700 mb-1">Điện thoại</label>
                    <div id="motherPhone" className="block w-full px-3 py-2 border border-gray-200 bg-gray-100 rounded-md shadow-sm sm:text-sm text-gray-600 cursor-not-allowed">
                        {record.familyInfo.mother.phone}
                    </div>
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                    <label htmlFor="motherAddress" className="block text-sm font-medium text-gray-700 mb-1">Chỗ ở hiện tại</label>
                    <div id="motherAddress" className="block w-full px-3 py-2 border border-gray-200 bg-gray-100 rounded-md shadow-sm sm:text-sm text-gray-600 cursor-not-allowed">
                        {record.familyInfo.mother.address}
                    </div>
                </div>
            </div>
        </CollapsibleContent>
      </section>

      <section>
        <SectionHeader 
            title="Tiền sử sức khoẻ của trẻ" 
            icon="fa-solid fa-notes-medical"
            isCollapsed={collapsedSections.healthHistory}
            onToggle={() => toggleSection('healthHistory')}
        />
        <CollapsibleContent isCollapsed={collapsedSections.healthHistory}>
            {record.preschoolStage === 'Mẫu giáo' ? <HealthHistoryForMauGiao /> : <HealthHistoryForNhaTre />}
        </CollapsibleContent>
      </section>

    </div>
  );
};

export default GeneralInfo;