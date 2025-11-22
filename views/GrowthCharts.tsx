

import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { GrowthCheckup } from '../types';
import { wfaBoys, wfaGirls, hfaBoys, hfaGirls, wfhBoys, wfhGirls } from '../data/who-growth-standards';

interface GrowthChartsProps {
  checkups: GrowthCheckup[];
  gender: 'Nam' | 'Nữ' | '';
}

type WHORefData = { age: number; sd3neg: number; sd2neg: number; sd0: number; sd2: number; sd3: number };
type WFHRefData = { height: number; sd3neg: number; sd2neg: number; sd0: number; sd2: number; sd3: number };


const ChartWrapper: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
    <div className="mb-12">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">{title}</h3>
        <div className="w-full h-80">{children}</div>
    </div>
);

const ZScoreExplanation = () => {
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
    <div className="mb-8 p-4 bg-slate-100 border border-slate-200 rounded-lg">
      <h4 className="text-md font-bold text-teal-800 mb-4 flex items-center gap-2">
        <i className="fa-solid fa-book-open"></i>
        Hướng dẫn đọc biểu đồ Z-score
      </h4>
      <div className="text-sm text-gray-700 space-y-2 mb-6">
        <p>Các biểu đồ này sử dụng Z-score theo chuẩn tăng trưởng của Tổ chức Y tế Thế giới (WHO). Z-score cho biết sự phát triển của trẻ chênh lệch bao nhiêu so với mức trung bình (đường SD0) của những đứa trẻ khỏe mạnh cùng lứa tuổi.</p>
        <div>
            <p className="font-semibold mt-3">Công thức tính Z-score (ước tính):</p>
            <p className="font-mono bg-gray-200 p-2 rounded-md text-center mt-1 text-gray-800 tracking-wider">Z-score = (Chỉ số của trẻ - Chỉ số trung vị) / (Độ lệch chuẩn)</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Table 1: Cân nặng theo tuổi */}
        <div>
          <h5 className="font-semibold text-gray-800 mb-2">1. Biểu đồ Cân nặng / Tuổi (W/A)</h5>
          <p className="text-xs text-gray-500 mb-2 italic">Đường cong của trẻ so với các đường Z-score cho thấy tình trạng nhẹ cân.</p>
          <div className="overflow-x-auto rounded-md border border-gray-300">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className={tableHeaderClasses}>Vị trí đường cong của trẻ</th>
                  <th className={tableHeaderClasses}>Đánh giá</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr className={statusColors.severe}><td className={tableCellClasses}>Dưới đường -3 SD</td><td className={tableCellClasses}>Suy dinh dưỡng thể nhẹ cân mức độ nặng</td></tr>
                <tr className={statusColors.moderate}><td className={tableCellClasses}>Giữa đường -3 SD và -2 SD</td><td className={tableCellClasses}>Suy dinh dưỡng thể nhẹ cân</td></tr>
                <tr className={statusColors.normal}><td className={tableCellClasses}>Trên đường -2 SD</td><td className={tableCellClasses}>Bình thường</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Table 2: Chiều cao theo tuổi */}
        <div>
          <h5 className="font-semibold text-gray-800 mb-2">2. Biểu đồ Chiều cao / Tuổi (H/A)</h5>
          <p className="text-xs text-gray-500 mb-2 italic">Đường cong của trẻ so với các đường Z-score cho thấy tình trạng thấp còi.</p>
           <div className="overflow-x-auto rounded-md border border-gray-300">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className={tableHeaderClasses}>Vị trí đường cong của trẻ</th>
                  <th className={tableHeaderClasses}>Đánh giá</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr className={statusColors.severe}><td className={tableCellClasses}>Dưới đường -3 SD</td><td className={tableCellClasses}>Thấp còi mức độ nặng</td></tr>
                <tr className={statusColors.moderate}><td className={tableCellClasses}>Giữa đường -3 SD và -2 SD</td><td className={tableCellClasses}>Thấp còi</td></tr>
                <tr className={statusColors.normal}><td className={tableCellClasses}>Trên đường -2 SD</td><td className={tableCellClasses}>Bình thường</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Table 3: Cân nặng theo chiều cao */}
        <div>
          <h5 className="font-semibold text-gray-800 mb-2">3. Biểu đồ Cân nặng / Chiều cao (W/H)</h5>
          <p className="text-xs text-gray-500 mb-2 italic">Đường cong của trẻ so với các đường Z-score cho thấy tình trạng gầy còm, thừa cân, béo phì.</p>
           <div className="overflow-x-auto rounded-md border border-gray-300">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className={tableHeaderClasses}>Vị trí đường cong của trẻ</th>
                  <th className={tableHeaderClasses}>Đánh giá</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                 <tr className={statusColors.obese}><td className={tableCellClasses}>Trên đường +3 SD</td><td className={tableCellClasses}>Béo phì</td></tr>
                 <tr className={statusColors.overweight}><td className={tableCellClasses}>Giữa đường +2 SD và +3 SD</td><td className={tableCellClasses}>Thừa cân</td></tr>
                 <tr className={statusColors.normal}><td className={tableCellClasses}>Giữa đường -2 SD và +2 SD</td><td className={tableCellClasses}>Bình thường</td></tr>
                 <tr className={statusColors.moderate}><td className={tableCellClasses}>Giữa đường -3 SD và -2 SD</td><td className={tableCellClasses}>Suy dinh dưỡng thể gầy còm</td></tr>
                 <tr className={statusColors.severe}><td className={tableCellClasses}>Dưới đường -3 SD</td><td className={tableCellClasses}>Suy dinh dưỡng thể gầy còm mức độ nặng</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};


const GrowthCharts: React.FC<GrowthChartsProps> = ({ checkups, gender }) => {
  const isBoy = gender === 'Nam';
  const wfaRefData = isBoy ? wfaBoys : wfaGirls;
  const hfaRefData = isBoy ? hfaBoys : hfaGirls;
  const wfhRefData = isBoy ? wfhBoys : wfhGirls;
  const genderText = isBoy ? 'Bé trai' : 'Bé gái';

  const mergeChartData = (
    refData: WHORefData[],
    childData: GrowthCheckup[],
    childDataKey: 'weight' | 'height'
  ) => {
    const dataMap = new Map<number, any>();
    refData.forEach(d => {
      dataMap.set(d.age, { ...d });
    });

    childData.forEach(c => {
      const age = c.ageInMonths;
      const value = c[childDataKey];
      const entry = dataMap.get(age) || { age };
      entry[childDataKey] = value;
      dataMap.set(age, entry);
    });

    return Array.from(dataMap.values()).sort((a, b) => a.age - b.age);
  };
  
   const mergeWFHChartData = (
    refData: WFHRefData[],
    childData: GrowthCheckup[]
  ) => {
    const dataMap = new Map<number, any>();
    refData.forEach(d => {
      dataMap.set(d.height, { ...d });
    });

    childData.forEach(c => {
      // FIX: Ensure c.height is a number before performing arithmetic operation, as its type can be `number | ''`.
      const height = Math.round(Number(c.height) * 2) / 2; // Round to nearest 0.5
      const value = c.weight;
      const entry = dataMap.get(height) || { height };
      entry['weight'] = value;
      dataMap.set(height, entry);
    });

    return Array.from(dataMap.values()).sort((a, b) => a.height - b.height);
  };

  const combinedWeightData = mergeChartData(wfaRefData, checkups, 'weight');
  const combinedHeightData = mergeChartData(hfaRefData, checkups, 'height');
  const combinedWFHData = mergeWFHChartData(wfhRefData, checkups);

  const renderHeader = () => (
     <h2 className="text-xl font-semibold text-teal-700 border-b-2 border-teal-100 pb-2 mb-6 flex items-center gap-3">
        <i className="fa-solid fa-chart-line"></i>
        Biểu đồ tăng trưởng
    </h2>
  );

  if (!gender) {
    return (
        <section>
            {renderHeader()}
            <div className="text-center py-10 bg-gray-50 rounded-lg">
                <p className="text-gray-500">Chưa có thông tin giới tính để hiển thị biểu đồ. Vui lòng cập nhật trong mục "Thông tin chung".</p>
            </div>
        </section>
    );
  }

  return (
    <section>
        {renderHeader()}
        {checkups.length === 0 ? (
            <div className="text-center py-10 bg-gray-50 rounded-lg">
                <p className="text-gray-500">Chưa có dữ liệu khám. Vui lòng thêm trong mục "Theo dõi SK".</p>
            </div>
        ) : (
            <>
                <ZScoreExplanation />

                <ChartWrapper title={`Cân nặng theo tuổi (${genderText})`}>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={combinedWeightData} margin={{ top: 5, right: 30, left: 0, bottom: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis 
                                dataKey="age" 
                                type="number" 
                                domain={[0, 60]} 
                                ticks={[0, 6, 12, 18, 24, 30, 36, 48, 60]}
                                label={{ value: 'Tuổi (tháng)', position: 'insideBottom', offset: -10 }} 
                            />
                            <YAxis 
                                domain={['dataMin - 2', 'dataMax + 2']}
                                label={{ value: 'Cân nặng (kg)', angle: -90, position: 'insideLeft' }}
                            />
                            <Tooltip formatter={(value: number) => value.toFixed(1)} />
                            <Legend wrapperStyle={{ paddingTop: '30px' }}/>
                            <Line connectNulls type="monotone" dataKey="sd0" stroke="#34d399" strokeWidth={2} name="Median (WHO)" dot={false}/>
                            <Line connectNulls type="monotone" dataKey="sd2" stroke="#fbbf24" strokeWidth={1.5} name="+2SD (WHO)" dot={false}/>
                            <Line connectNulls type="monotone" dataKey="sd2neg" stroke="#fbbf24" strokeWidth={1.5} name="-2SD (WHO)" dot={false}/>
                            <Line connectNulls type="monotone" dataKey="sd3" stroke="#f87171" strokeDasharray="5 5" name="+3SD (WHO)" dot={false}/>
                            <Line connectNulls type="monotone" dataKey="sd3neg" stroke="#f87171" strokeDasharray="5 5" name="-3SD (WHO)" dot={false}/>
                            <Line connectNulls type="monotone" dataKey="weight" stroke="#be185d" strokeWidth={2.5} name="Cân nặng của trẻ" activeDot={{ r: 6 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </ChartWrapper>

                <ChartWrapper title={`Chiều cao theo tuổi (${genderText})`}>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={combinedHeightData} margin={{ top: 5, right: 30, left: 0, bottom: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis 
                                dataKey="age" 
                                type="number" 
                                domain={[0, 60]} 
                                ticks={[0, 6, 12, 18, 24, 30, 36, 48, 60]}
                                label={{ value: 'Tuổi (tháng)', position: 'insideBottom', offset: -10 }} 
                            />
                            <YAxis 
                                domain={['dataMin - 5', 'dataMax + 5']}
                                label={{ value: 'Chiều cao (cm)', angle: -90, position: 'insideLeft' }}
                            />
                            <Tooltip formatter={(value: number) => value.toFixed(1)} />
                            <Legend wrapperStyle={{ paddingTop: '30px' }}/>
                            <Line connectNulls type="monotone" dataKey="sd0" stroke="#34d399" strokeWidth={2} name="Median (WHO)" dot={false}/>
                            <Line connectNulls type="monotone" dataKey="sd2neg" stroke="#fbbf24" strokeWidth={1.5} name="-2SD (WHO)" dot={false}/>
                            <Line connectNulls type="monotone" dataKey="sd3neg" stroke="#f87171" strokeDasharray="5 5" name="-3SD (WHO)" dot={false}/>
                            <Line connectNulls type="monotone" dataKey="height" stroke="#3b82f6" strokeWidth={2.5} name="Chiều cao của trẻ" activeDot={{ r: 6 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </ChartWrapper>

                <ChartWrapper title={`Cân nặng theo chiều cao (${genderText})`}>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={combinedWFHData} margin={{ top: 5, right: 30, left: 0, bottom: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis 
                                dataKey="height" 
                                type="number" 
                                domain={['dataMin - 5', 'dataMax + 5']}
                                label={{ value: 'Chiều cao (cm)', position: 'insideBottom', offset: -10 }} 
                            />
                            <YAxis 
                                domain={['dataMin - 2', 'dataMax + 2']}
                                label={{ value: 'Cân nặng (kg)', angle: -90, position: 'insideLeft' }}
                            />
                            <Tooltip formatter={(value: number) => value.toFixed(1)} />
                            <Legend wrapperStyle={{ paddingTop: '30px' }}/>
                            <Line connectNulls type="monotone" dataKey="sd0" stroke="#34d399" strokeWidth={2} name="Median (WHO)" dot={false}/>
                            <Line connectNulls type="monotone" dataKey="sd2" stroke="#fbbf24" strokeWidth={1.5} name="+2SD (WHO)" dot={false}/>
                            <Line connectNulls type="monotone" dataKey="sd2neg" stroke="#fbbf24" strokeWidth={1.5} name="-2SD (WHO)" dot={false}/>
                            <Line connectNulls type="monotone" dataKey="sd3" stroke="#f87171" strokeDasharray="5 5" name="+3SD (WHO)" dot={false}/>
                            <Line connectNulls type="monotone" dataKey="sd3neg" stroke="#f87171" strokeDasharray="5 5" name="-3SD (WHO)" dot={false}/>
                            <Line connectNulls type="monotone" dataKey="weight" stroke="#8b5cf6" strokeWidth={2.5} name="Cân nặng của trẻ" activeDot={{ r: 6 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </ChartWrapper>
            </>
        )}
    </section>
  );
};

export default GrowthCharts;