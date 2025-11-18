/**
 * Academic Year Configuration
 * 
 * This file contains the current academic year configuration
 * for the school management system.
 */

export const CURRENT_ACADEMIC_YEAR = "2024/2025";

/**
 * Get a list of recent academic years for historical data
 */
export const getAcademicYears = (): string[] => {
  const currentYear = new Date().getFullYear();
  const years: string[] = [];
  
  for (let i = 0; i < 5; i++) {
    const startYear = currentYear - i;
    const endYear = startYear + 1;
    years.push(`${startYear}/${endYear}`);
  }
  
  return years;
};
