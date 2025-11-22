
import React, { useState } from 'react';
import ProcessModal from './ProcessModal';
import type { MainView } from '../App';

interface HeaderProps {
  selectedSchoolYear: string;
  availableSchoolYears: string[];
  onSchoolYearChange: (year: string) => void;
  onNavigate: (view: MainView) => void;
}

const Header: React.FC<HeaderProps> = ({ selectedSchoolYear, availableSchoolYears, onSchoolYearChange, onNavigate }) => {
  const [isProcessModalOpen, setProcessModalOpen] = useState(false);

  return (
    <>
      <header className="bg-teal-600 shadow-md">
        <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Left Section */}
          <div className="flex items-center gap-3 text-center md:text-left">
            <i className="fa-solid fa-book-medical text-white text-3xl"></i>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Sổ Theo Dõi Sức Khỏe Trẻ Em
            </h1>
          </div>
          
          {/* Right Section (Combined Center and Right) */}
          <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
              <button
                onClick={() => setProcessModalOpen(true)}
                className="bg-white text-teal-700 font-bold py-2 px-6 rounded-full shadow-lg hover:bg-gray-100 transition-transform transform hover:scale-105 duration-300 ease-in-out inline-flex items-center gap-2 w-full md:w-auto justify-center"
              >
                <i className="fa-solid fa-sitemap"></i>
                <span>Xem quy trình</span>
              </button>

              <div className="flex items-center gap-3 w-full md:w-auto justify-center">
                  <label htmlFor="school-year-select" className="text-white font-medium">Năm học:</label>
                  <div className="relative">
                      <select
                          id="school-year-select"
                          value={selectedSchoolYear}
                          onChange={(e) => onSchoolYearChange(e.target.value)}
                          className="appearance-none bg-teal-500 border border-teal-400 text-white font-semibold py-2 pl-4 pr-10 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-teal-600 focus:ring-white transition-colors"
                          aria-label="Chọn năm học"
                      >
                          <option value="all" className="text-gray-700 bg-white font-medium">Tất cả năm học</option>
                          {availableSchoolYears.map(year => <option key={year} value={year} className="text-gray-700 bg-white font-medium">{year}</option>)}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-white">
                          <i className="fa-solid fa-chevron-down text-xs"></i>
                      </div>
                  </div>
              </div>
          </div>
        </div>
      </header>
      <ProcessModal 
        isOpen={isProcessModalOpen}
        onClose={() => setProcessModalOpen(false)}
        onNavigate={onNavigate}
      />
    </>
  );
};

export default Header;
