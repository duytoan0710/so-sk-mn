
import React from 'react';
import type { ChildHealthRecord } from '../types';
import { VaccinationStatus } from '../types';

interface VaccinationProps {
  record: ChildHealthRecord;
  setRecord: React.Dispatch<React.SetStateAction<ChildHealthRecord>>;
}

const Vaccination: React.FC<VaccinationProps> = ({ record, setRecord }) => {

  const handleStatusChange = (vaccineIndex: number, doseIndex: number, status: VaccinationStatus) => {
    setRecord(prev => {
      const newVaccinations = [...prev.vaccinations];
      newVaccinations[vaccineIndex].doses[doseIndex].status = status;
      return { ...prev, vaccinations: newVaccinations };
    });
  };

  return (
    <section>
      <h2 className="text-xl font-semibold text-teal-700 border-b-2 border-teal-100 pb-2 mb-6 flex items-center gap-3">
        <i className="fa-solid fa-syringe"></i>
        Tiêm chủng
      </h2>
      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-teal-600">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-sm font-semibold text-white uppercase tracking-wider border-r border-teal-500">
                Loại vắc xin
              </th>
              <th scope="col" className="px-6 py-3 text-center text-sm font-semibold text-white uppercase tracking-wider border-r border-teal-500">
                Mũi tiêm
              </th>
              <th scope="col" className="px-6 py-3 text-center text-sm font-semibold text-white uppercase tracking-wider">
                Tình trạng
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {record.vaccinations.map((vaccine, vIndex) => (
              <React.Fragment key={vIndex}>
                {vaccine.doses.map((dose, dIndex) => (
                  <tr key={`${vIndex}-${dIndex}`}>
                    {dIndex === 0 && (
                      <td rowSpan={vaccine.doses.length} className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 align-top border-r border-gray-200">
                        {vaccine.name}
                      </td>
                    )}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 border-r border-gray-200 text-center">
                      {dose.doseName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {Object.values(VaccinationStatus).map(status => (
                          <button
                            key={status}
                            onClick={() => handleStatusChange(vIndex, dIndex, status)}
                            className={`px-3 py-1 text-xs rounded-full ${
                              dose.status === status
                                ? 'bg-teal-500 text-white font-semibold'
                                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                            }`}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default Vaccination;
