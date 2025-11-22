
import { wfaBoys, wfaGirls, hfaBoys, hfaGirls, wfhBoys, wfhGirls } from '../data/who-growth-standards';

type Gender = 'Nam' | 'Nữ' | '';
type WHORefData = { age: number; sd3neg: number; sd2neg: number; sd0: number; sd2: number; sd3: number };
type WFHRefData = { height: number; sd3neg: number; sd2neg: number; sd0: number; sd2: number; sd3: number };

// Linear interpolation to find value at a specific point between two data points
const interpolate = (point: number, p1: number, v1: number, p2: number, v2: number): number => {
  if (p1 === p2) return v1;
  return v1 + ((v2 - v1) * (point - p1)) / (p2 - p1);
};

// Finds the SD values for a given age or height by interpolating from the reference data
const getInterpolatedSDs = (table: any[], key: 'age' | 'height', value: number): any => {
    if (table.length === 0) return null;

    // Find the two surrounding data points
    let lowerBound = null;
    let upperBound = null;
    for (const entry of table) {
        if (entry[key] <= value) {
            lowerBound = entry;
        }
        if (entry[key] >= value && !upperBound) {
            upperBound = entry;
        }
    }

    if (!lowerBound && !upperBound) return null;
    if (!lowerBound) return upperBound;
    if (!upperBound) return lowerBound;

    if (lowerBound[key] === upperBound[key]) return lowerBound;

    // Interpolate each SD value
    const interpolated = { [key]: value } as any;
    const sdKeys = ['sd3neg', 'sd2neg', 'sd0', 'sd2', 'sd3'];
    for (const sdKey of sdKeys) {
        interpolated[sdKey] = interpolate(value, lowerBound[key], lowerBound[sdKey], upperBound[key], upperBound[sdKey]);
    }
    return interpolated;
};


// Simplified Z-score calculation based on interpolated SD values
const calculateZScore = (measurement: number, sds: any): number | null => {
    if (!sds) return null;

    const { sd0, sd2neg, sd2 } = sds;
    
    // Determine the standard deviation for the upper or lower half
    const sd_pos = (sd2 - sd0) / 2;
    const sd_neg = (sd0 - sd2neg) / 2;
    
    if (measurement >= sd0 && sd_pos > 0) {
        return (measurement - sd0) / sd_pos;
    } else if (measurement < sd0 && sd_neg > 0) {
        return (measurement - sd0) / sd_neg;
    }
    return 0; // If median is the same as measurement or SD is zero
};


export const evaluateNutritionStatus = (gender: Gender, ageInMonths: number, weight: number, height: number): string[] => {
    if (!gender || ageInMonths <= 0 || weight <= 0 || height <= 0) {
        return [];
    }
    
    const results: string[] = [];
    const isBoy = gender === 'Nam';

    // 1. Weight-for-Age (Underweight)
    const wfaTable = isBoy ? wfaBoys : wfaGirls;
    const wfaSDs = getInterpolatedSDs(wfaTable, 'age', ageInMonths);
    const wfaZScore = calculateZScore(weight, wfaSDs);
    if (wfaZScore !== null) {
        if (wfaZScore < -3) {
            results.push('Suy dinh dưỡng thể nhẹ cân mức độ nặng');
        } else if (wfaZScore < -2) {
            results.push('Suy dinh dưỡng thể nhẹ cân');
        } else {
             // results.push('Cân nặng bình thường');
        }
    }

    // 2. Height-for-Age (Stunting)
    const hfaTable = isBoy ? hfaBoys : hfaGirls;
    const hfaSDs = getInterpolatedSDs(hfaTable, 'age', ageInMonths);
    const hfaZScore = calculateZScore(height, hfaSDs);
    if (hfaZScore !== null) {
        if (hfaZScore < -3) {
            results.push('Thấp còi mức độ nặng');
        } else if (hfaZScore < -2) {
            results.push('Thấp còi');
        } else {
            // results.push('Chiều cao bình thường');
        }
    }
    
    // 3. Weight-for-Height (Wasting/Overweight)
    const wfhTable = isBoy ? wfhBoys : wfhGirls;
    const roundedHeight = Math.round(height * 2) / 2; // Data is in 0.5cm increments
    const wfhSDs = getInterpolatedSDs(wfhTable, 'height', roundedHeight);
    const wfhZScore = calculateZScore(weight, wfhSDs);

    if (wfhZScore !== null) {
        if (wfhZScore < -3) {
            results.push('Suy dinh dưỡng thể gầy còm mức độ nặng');
        } else if (wfhZScore < -2) {
            results.push('Suy dinh dưỡng thể gầy còm');
        } else if (wfhZScore > 3) {
            results.push('Béo phì');
        } else if (wfhZScore > 2) {
            results.push('Thừa cân');
        }
    }

    if (results.length === 0) {
        results.push('Bình thường');
    }

    return results;
};
