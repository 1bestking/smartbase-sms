import { CanvasElement, ReportCardKeyword, TableElementProps } from '../types/academics';
import { User } from '../types';

/**
 * Report Card Keyword Service
 * 
 * Centralized service for auto-detecting keywords in templates and replacing them
 * with actual student data. Supports both predefined and custom keywords.
 */

export interface DetectedKeyword {
  keyword: string;
  fieldName: string;
  locations: string[]; // Where the keyword was found (e.g., "text element 1", "table cell [2,3]")
  count: number;
}

export interface StudentDataMap {
  [fieldName: string]: string;
}

/**
 * Auto-detect all keywords present in template elements
 * Scans through text elements and table cells to find {{keyword}} patterns
 */
export const detectKeywordsInTemplate = (
  elements: CanvasElement[]
): DetectedKeyword[] => {
  const keywordMap = new Map<string, DetectedKeyword>();
  const keywordRegex = /\{\{(\w+)\}\}/g;

  elements.forEach((element, elementIndex) => {
    if (element.type === 'text') {
      // Scan text elements
      const content = element.content || '';
      let match;
      
      while ((match = keywordRegex.exec(content)) !== null) {
        const fullKeyword = match[0]; // {{keyword}}
        const fieldName = match[1]; // keyword
        
        if (!keywordMap.has(fullKeyword)) {
          keywordMap.set(fullKeyword, {
            keyword: fullKeyword,
            fieldName,
            locations: [],
            count: 0,
          });
        }
        
        const detected = keywordMap.get(fullKeyword)!;
        detected.locations.push(`Text Element #${elementIndex + 1}`);
        detected.count++;
      }
    } else if (element.type === 'table') {
      // Scan table cells
      const tableElement = element as TableElementProps;
      const tableData = getTableData(tableElement);
      
      tableData.forEach((row, rowIndex) => {
        row.forEach((cell, colIndex) => {
          const cellContent = typeof cell === 'object' ? (cell.content || '') : String(cell || '');
          let match;
          
          while ((match = keywordRegex.exec(cellContent)) !== null) {
            const fullKeyword = match[0];
            const fieldName = match[1];
            
            if (!keywordMap.has(fullKeyword)) {
              keywordMap.set(fullKeyword, {
                keyword: fullKeyword,
                fieldName,
                locations: [],
                count: 0,
              });
            }
            
            const detected = keywordMap.get(fullKeyword)!;
            detected.locations.push(`Table Element #${elementIndex + 1}, Cell [${rowIndex + 1}, ${colIndex + 1}]`);
            detected.count++;
          }
        });
      });
    }
  });

  return Array.from(keywordMap.values());
};

/**
 * Build a comprehensive student data map from various sources
 * Prioritizes publicId and handles multiple data formats
 */
export const buildStudentDataMap = (
  reportCardData: any,
  user: User
): StudentDataMap => {
  // Handle ID with priority: publicId > studentIdNumber > user.publicId > user.id
  const displayId = 
    reportCardData.publicId || 
    reportCardData.studentIdNumber || 
    (user as any).publicId || 
    user.id || 
    '';
  
  // Handle name from multiple sources
  const studentName = 
    reportCardData.studentName || 
    user.name || 
    ((user as any).firstName && (user as any).lastName 
      ? `${(user as any).firstName} ${(user as any).lastName}` 
      : 'Unknown Student');
  
  // Handle class information
  const className = 
    user.class || 
    user.className || 
    reportCardData.className || 
    'Unknown Class';
  
  // Handle grade level - try multiple sources
  const gradeLevel = 
    reportCardData.gradeLevel?.toString() ||
    (user as any).gradeLevel?.toString() ||
    user.grade?.toString() || 
    (user as any).grade?.toString() ||
    className.match(/\d+/)?.[0] || // Extract number from class name like "Grade 6"
    '';
  
  // Build comprehensive data map
  const dataMap: StudentDataMap = {
    // Primary identifiers
    studentName,
    studentId: displayId,
    studentIdNumber: displayId,
    idNumber: displayId,
    publicId: displayId,
    
    // Class information
    className,
    class: className,
    gradeLevel,
    grade: gradeLevel,
    
    // Contact information
    email: user.email || '',
    phoneNumber: user.phoneNumber || '',
    phone: user.phoneNumber || '',
    
    // Parent/Guardian information
    parentName: (user as any).parentName || (user as any).guardianName || '',
    guardianName: (user as any).guardianName || (user as any).parentName || '',
    parentPhone: (user as any).parentPhone || (user as any).guardianPhone || '',
    parentEmail: (user as any).parentEmail || (user as any).guardianEmail || '',
    
    // Personal information
    dateOfBirth: (user as any).dateOfBirth || (user as any).birthDate || '',
    birthDate: (user as any).birthDate || (user as any).dateOfBirth || '',
    age: (user as any).age?.toString() || '',
    gender: (user as any).gender || '',
    
    // Address information
    address: (user as any).address || (user as any).homeAddress || '',
    homeAddress: (user as any).homeAddress || (user as any).address || '',
    city: (user as any).city || '',
    state: (user as any).state || '',
    zipCode: (user as any).zipCode || '',
    country: (user as any).country || '',
    
    // School information
    schoolName: reportCardData.schoolName || 'School',
    academicYear: reportCardData.academicYear || `${new Date().getFullYear()}/${new Date().getFullYear() + 1}`,
    term: reportCardData.term || reportCardData.semester || '',
    semester: reportCardData.semester || reportCardData.term || '',
    
    // Additional metadata
    enrollmentDate: (user as any).enrollmentDate || '',
    admissionNumber: (user as any).admissionNumber || displayId,
    rollNumber: (user as any).rollNumber || '',
    section: (user as any).section || '',
    house: (user as any).house || '',
    
    // Date stamps
    currentDate: new Date().toLocaleDateString(),
    currentYear: new Date().getFullYear().toString(),
  };
  
  return dataMap;
};

/**
 * Replace all keywords in template elements with actual student data
 * Handles text elements, table cells, and maintains proper formatting
 * Also populates grade data into tables automatically
 */
export const replaceKeywordsInElements = (
  elements: CanvasElement[],
  studentDataMap: StudentDataMap,
  activeKeywords: ReportCardKeyword[] = [],
  grades: Record<string, any> = {}
): CanvasElement[] => {
  console.log('\n' + '='.repeat(80));
  console.log('🔄 KEYWORD REPLACEMENT SERVICE - STARTING');
  console.log('='.repeat(80));
  console.log('📊 Student data available:', Object.keys(studentDataMap).length, 'fields');
  console.log('🔑 Active keywords:', activeKeywords.length);
  console.log('📚 Grades object structure:', JSON.stringify(grades, null, 2));
  console.log('='.repeat(80));
  
  // Build keyword lookup map for faster access
  const keywordLookup = new Map<string, string>();
  activeKeywords.forEach(kw => {
    if (kw.isActive) {
      keywordLookup.set(kw.keyword.toLowerCase(), kw.fieldName);
    }
  });
  
  return elements.map((element, index) => {
    if (element.type === 'text') {
      let content = element.content || '';
      const originalContent = content;
      
      // Replace using regex to find all {{keyword}} patterns
      content = content.replace(/\{\{(\w+)\}\}/gi, (match, fieldName) => {
        // Try to get value from student data map
        const normalizedFieldName = fieldName.toLowerCase();
        
        // First try exact match (case-insensitive)
        const exactValue = studentDataMap[fieldName] || studentDataMap[normalizedFieldName];
        if (exactValue) {
          console.log(`  ✅ Replaced ${match} with "${exactValue}"`);
          return exactValue;
        }
        
        // Try matching via active keywords
        for (const [keyword, mappedFieldName] of keywordLookup.entries()) {
          if (keyword.includes(normalizedFieldName) || normalizedFieldName.includes(keyword.replace(/[{}]/g, ''))) {
            const value = studentDataMap[mappedFieldName];
            if (value) {
              console.log(`  ✅ Replaced ${match} with "${value}" (via keyword mapping)`);
              return value;
            }
          }
        }
        
        // No replacement found, keep original
        console.log(`  ⚠️ No data found for ${match}, keeping original`);
        return match;
      });
      
      if (originalContent !== content) {
        console.log(`📝 Text element #${index + 1} updated`);
      }
      
      return { ...element, content };
    }
    
    if (element.type === 'table') {
      const tableElement = element as TableElementProps;
      const tableData = getTableData(tableElement);
      const subjects = Object.keys(grades);
      
      console.log(`📊 Processing table #${index + 1}: ${tableData.length} rows, ${subjects.length} subjects available`);
      
      // Deep clone and replace keywords in each cell + populate grades
      const newData = tableData.map((row, rowIndex) => 
        row.map((cell, colIndex) => {
          const cellObj = typeof cell === 'object' ? { ...cell } : { content: String(cell || '') };
          let cellContent = cellObj.content || '';
          const originalContent = cellContent;
          
          // Replace keywords in cell content
          cellContent = cellContent.replace(/\{\{(\w+)\}\}/gi, (match, fieldName) => {
            const normalizedFieldName = fieldName.toLowerCase();
            const value = studentDataMap[fieldName] || studentDataMap[normalizedFieldName];
            
            if (value) {
              console.log(`  ✅ Table[${rowIndex + 1}, ${colIndex + 1}]: Replaced ${match} with "${value}"`);
              return value;
            }
            
            return match;
          });
          
          // Check if this cell contains a subject name for grade population
          const cellTextLower = cellContent.toLowerCase();
          for (const subject of subjects) {
            if (cellTextLower.includes(subject.toLowerCase())) {
              // Found a subject! Try to populate grade in next column
              const gradeColIndex = colIndex + 1;
              if (gradeColIndex < row.length) {
                const gradeData = grades[subject];
                const gradeValue = typeof gradeData === 'object' && gradeData !== null && 'finalGrade' in gradeData
                  ? gradeData.finalGrade
                  : gradeData;
                
                // Store this for the next cell (we'll update the row)
                if (gradeValue !== undefined && gradeValue !== null) {
                  console.log(`  🎯 Grade for ${subject}: ${gradeValue} will be placed in column ${gradeColIndex + 1}`);
                }
              }
              break;
            }
          }
          
          return { ...cellObj, content: cellContent };
        })
      );
      
      // Second pass: populate grades based on detected subjects
      // CRITICAL FIX: The grades object contains keyword-based grades per subject
      // Structure: grades[subject][keyword] = value
      // Example: grades["Mathematics"]["1st period"] = "85"
      // DEBUG: Log table structure
      console.log(`  📋 Table header row has ${newData[0].length} columns:`);
      newData[0].forEach((headerCell, idx) => {
        console.log(`    Column ${idx}: "${headerCell?.content || 'EMPTY'}"`);
      });
      
      const finalData = newData.map((row, rowIndex) => {
        // Skip header row
        if (rowIndex === 0) return row;
        
        // Get first cell content (should be subject name)
        const firstCell = row[0];
        const firstCellContent = (firstCell.content || '').toLowerCase().trim();
        console.log(`  🔍 Row ${rowIndex}: First cell = "${firstCellContent}"`);
        console.log(`  🔍 Row ${rowIndex}: Has ${row.length} columns total`);
        
        // Try to find matching subject in grades object
        let matchedSubject = null;
        for (const subject of subjects) {
          const subjectLower = subject.toLowerCase().trim();
          if (firstCellContent === subjectLower || 
              firstCellContent.includes(subjectLower) || 
              subjectLower.includes(firstCellContent)) {
            matchedSubject = subject;
            break;
          }
        }
        
        if (!matchedSubject) {
          // No matching subject found, return row as-is
          return row;
        }
        
        const subjectGrades = grades[matchedSubject];
        console.log(`  📚 Found subject "${matchedSubject}" in row ${rowIndex + 1}, grades:`, subjectGrades);
        
        // Check if this subject has any actual grade data (not just metadata)
        const hasGradeData = typeof subjectGrades === 'object' && subjectGrades !== null
          ? Object.keys(subjectGrades).some(k => !k.startsWith('_'))
          : subjectGrades !== undefined && subjectGrades !== null;
        
        if (!hasGradeData) {
          console.log(`  ⚠️ Subject "${matchedSubject}" found but has NO grade data (only metadata or empty)`);
          return row; // Return row unchanged if no actual grades
        }
        
        console.log(`  ✅ Subject "${matchedSubject}" has grade data, proceeding to populate...`);
        console.log(`  📊 Available grade keywords for ${matchedSubject}:`);
        if (typeof subjectGrades === 'object' && subjectGrades !== null) {
          Object.entries(subjectGrades)
            .filter(([k]) => !k.startsWith('_'))
            .forEach(([k, v]) => {
              console.log(`      "${k}" = "${v}"`);
            });
        }
        
        // Now map each column header to grades
        return row.map((cell, colIndex) => {
          // Skip first column (subject name)
          if (colIndex === 0) return cell;
          
          // Get header for this column
          const headerCell = newData[0][colIndex];
          const headerContent = (headerCell?.content || '').toLowerCase().trim();
          console.log(`    🔍 Column ${colIndex}: Header = "${headerContent}", Cell content = "${cell?.content || 'EMPTY'}"`);
          
          if (!headerContent) {
            console.log(`      ⚠️ No header content for column ${colIndex}, using fallback...`);
            // FALLBACK for columns without headers: auto-populate grades sequentially
            if (typeof subjectGrades === 'object' && subjectGrades !== null) {
              const gradeEntries = Object.entries(subjectGrades).filter(([k]) => !k.startsWith('_'));
              const gradeIndex = colIndex - 1; // Adjust for subject column
              
              if (gradeIndex >= 0 && gradeIndex < gradeEntries.length) {
                const [fallbackKey, fallbackValue] = gradeEntries[gradeIndex];
                console.log(`      ✅ FALLBACK (no header): Placing "${fallbackKey}" = "${fallbackValue}" in column ${colIndex}`);
                return { ...cell, content: String(fallbackValue) };
              }
            }
            return cell;
          }
          
          // Try to find matching keyword in subject grades
          if (typeof subjectGrades === 'object' && subjectGrades !== null) {
            console.log(`      🔑 Trying to match column "${headerContent}" with grade keywords...`);
            // Iterate through each keyword in subject grades
            for (const [keyword, value] of Object.entries(subjectGrades)) {
              // Skip internal metadata fields
              if (keyword.startsWith('_')) {
                console.log(`        ⏭️ Skipping internal field: ${keyword}`);
                continue;
              }
              
              const keywordLower = keyword.toLowerCase().trim();
              const normalizedHeader = headerContent.replace(/[^\w\s]/g, '').trim();
              const normalizedKeyword = keywordLower.replace(/[^\w\s]/g, '').trim();
              console.log(`        🔍 Checking keyword "${keyword}" (value: ${value})...`);
              
              // Enhanced matching logic for period-based columns
              // Match "1st" column with "1st period" keyword
              // Match "2nd" column with "2nd period" keyword, etc.
              let isMatch = false;
              
              // STRATEGY 1: Direct exact match
              if (normalizedHeader === normalizedKeyword || headerContent === keywordLower) {
                isMatch = true;
                console.log(`      🎯 DIRECT MATCH: "${headerContent}" === "${keywordLower}"`);
              }
              
              // STRATEGY 2: Bidirectional contains (with length check)
              if (!isMatch && normalizedHeader.length >= 2 && normalizedKeyword.length >= 2) {
                if (normalizedKeyword.includes(normalizedHeader)) {
                  isMatch = true;
                  console.log(`      🎯 KEYWORD CONTAINS HEADER: "${keywordLower}" ⊃ "${headerContent}"`);
                } else if (normalizedHeader.includes(normalizedKeyword)) {
                  isMatch = true;
                  console.log(`      🎯 HEADER CONTAINS KEYWORD: "${headerContent}" ⊃ "${keywordLower}"`);
                }
              }
              
              // STRATEGY 3: Number extraction and matching
              // Match "1st" with "1st period", "first period", "period 1", etc.
              if (!isMatch) {
                const headerNum = headerContent.match(/\d+/);
                const keywordNum = keywordLower.match(/\d+/);
                
                if (headerNum && keywordNum && headerNum[0] === keywordNum[0]) {
                  isMatch = true;
                  console.log(`      🎯 NUMBER MATCH: "${headerContent}" (${headerNum[0]}) === "${keywordLower}" (${keywordNum[0]})`);
                }
              }
              
              // STRATEGY 4: Ordinal matching (1st, 2nd, 3rd, etc.) - Supports all periods 1-12
              // Extract ordinals from both header and keyword
              if (!isMatch) {
                // Comprehensive pattern matching all ordinals
                const ordinalPattern = /(\d+(?:st|nd|rd|th)|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|1st|2nd|3rd|4th|5th|6th|7th|8th|9th|10th|11th|12th)/gi;
                const headerOrdinals = headerContent.match(ordinalPattern);
                const keywordOrdinals = keywordLower.match(ordinalPattern);
                
                if (headerOrdinals && keywordOrdinals) {
                  // Normalize ordinals ("first" → "1st", "1" → "1st", etc.)
                  const normalizeOrdinal = (ord: string): string => {
                    const lower = ord.toLowerCase();
                    const numMap: Record<string, string> = {
                      // Period 1
                      'first': '1st', '1': '1st', '1st': '1st', 'one': '1st',
                      // Period 2
                      'second': '2nd', '2': '2nd', '2nd': '2nd', 'two': '2nd',
                      // Period 3
                      'third': '3rd', '3': '3rd', '3rd': '3rd', 'three': '3rd',
                      // Period 4
                      'fourth': '4th', '4': '4th', '4th': '4th', 'four': '4th',
                      // Period 5
                      'fifth': '5th', '5': '5th', '5th': '5th', 'five': '5th',
                      // Period 6
                      'sixth': '6th', '6': '6th', '6th': '6th', 'six': '6th',
                      // Period 7
                      'seventh': '7th', '7': '7th', '7th': '7th', 'seven': '7th',
                      // Period 8
                      'eighth': '8th', '8': '8th', '8th': '8th', 'eight': '8th',
                      // Period 9
                      'ninth': '9th', '9': '9th', '9th': '9th', 'nine': '9th',
                      // Period 10
                      'tenth': '10th', '10': '10th', '10th': '10th', 'ten': '10th',
                      // Period 11
                      'eleventh': '11th', '11': '11th', '11th': '11th', 'eleven': '11th',
                      // Period 12
                      'twelfth': '12th', '12': '12th', '12th': '12th', 'twelve': '12th'
                    };
                    return numMap[lower] || lower;
                  };
                  
                  const normHeaderOrd = normalizeOrdinal(headerOrdinals[0]);
                  const normKeywordOrd = normalizeOrdinal(keywordOrdinals[0]);
                  
                  if (normHeaderOrd === normKeywordOrd) {
                    isMatch = true;
                    console.log(`      🎯 ORDINAL MATCH: "${headerContent}" (${normHeaderOrd}) === "${keywordLower}" (${normKeywordOrd})`);
                  }
                }
              }
              
              // STRATEGY 5: Special "period" keyword matching - Supports all 12 periods
              // Match any column that contains period-related text
              if (!isMatch && (keywordLower.includes('period') || headerContent.includes('period'))) {
                // Try to extract the period identifier from both
                const extractPeriodId = (text: string): string | null => {
                  // Try number first (handles 1-12)
                  const num = text.match(/\d+/);
                  if (num) return num[0];
                  
                  // Try all ordinals (English words)
                  const ordinalMap: Record<string, string> = {
                    'first': '1', '1st': '1',
                    'second': '2', '2nd': '2',
                    'third': '3', '3rd': '3',
                    'fourth': '4', '4th': '4',
                    'fifth': '5', '5th': '5',
                    'sixth': '6', '6th': '6',
                    'seventh': '7', '7th': '7',
                    'eighth': '8', '8th': '8',
                    'ninth': '9', '9th': '9',
                    'tenth': '10', '10th': '10',
                    'eleventh': '11', '11th': '11',
                    'twelfth': '12', '12th': '12'
                  };
                  
                  // Check for any ordinal word in the text
                  for (const [ordinal, number] of Object.entries(ordinalMap)) {
                    if (text.includes(ordinal)) return number;
                  }
                  
                  return null;
                };
                
                const headerId = extractPeriodId(headerContent);
                const keywordId = extractPeriodId(keywordLower);
                
                if (headerId && keywordId && headerId === keywordId) {
                  isMatch = true;
                  console.log(`      🎯 PERIOD ID MATCH: "${headerContent}" (period ${headerId}) === "${keywordLower}" (period ${keywordId})`);
                }
              }
              
              if (isMatch) {
                console.log(`    ✅✅✅ MATCH FOUND AND GRADE POPULATED ✅✅✅`);
                console.log(`        Column Header: "${headerContent}"`);
                console.log(`        Matched Keyword: "${keyword}"`);
                console.log(`        Grade Value: "${value}"`);
                console.log(`        Subject: "${matchedSubject}"`);
                console.log(`    ✅✅✅ ================== ✅✅✅`);
                return { ...cell, content: String(value) };
              }
            }
            console.log(`      ❌ No matching keyword found for column "${headerContent}"`);
            
            // FALLBACK STRATEGY: If no header match found, auto-populate grades sequentially
            // This ensures grades display even if table structure doesn't perfectly match
            console.log(`      🔄 FALLBACK: Attempting sequential grade population...`);
            const gradeEntries = Object.entries(subjectGrades).filter(([k]) => !k.startsWith('_'));
            console.log(`      📊 Grade entries available: ${gradeEntries.length}`);
            console.log(`      📊 Grade entries:`, gradeEntries.map(([k, v]) => `${k}=${v}`).join(', '));
            const gradeIndex = colIndex - 1; // Adjust for subject column
            console.log(`      📊 Trying to place at index ${gradeIndex} (column ${colIndex})`);
            
            if (gradeIndex >= 0 && gradeIndex < gradeEntries.length) {
              const [fallbackKey, fallbackValue] = gradeEntries[gradeIndex];
              console.log(`      ✅ FALLBACK SUCCESS: Placing "${fallbackKey}" = "${fallbackValue}" in column ${colIndex}`);
              return { ...cell, content: String(fallbackValue) };
            } else {
              console.log(`      ❌ FALLBACK FAILED: Index ${gradeIndex} out of range (0-${gradeEntries.length - 1})`);
            }
          } else if (typeof subjectGrades !== 'object') {
            // Legacy format: grades[subject] = single value
            // Put it in first available column after subject name
            if (colIndex === 1) {
              console.log(`    ✅ Legacy format: ${matchedSubject} = ${subjectGrades}`);
              return { ...cell, content: String(subjectGrades) };
            }
          }
          
          return cell;
        });
      });
      
      console.log(`📊 Table element #${index + 1} fully processed`);
      console.log(`📊 Final table data being returned:`, finalData.map((row, idx) => 
        `Row ${idx}: ${row.map((cell: any) => cell?.content || 'EMPTY').join(' | ')}`
      ));
      return { ...tableElement, data: finalData };
    }
    
    // Return unchanged for other element types
    return element;
  });
};

/**
 * Helper function to extract table data from TableElement
 * Handles both array format and Firestore flattened format
 */
const getTableData = (tableElement: TableElementProps): any[][] => {
  const tableData = tableElement.data;
  
  // If already in array format, return as-is
  if (Array.isArray(tableData) && tableData.length > 0 && Array.isArray(tableData[0])) {
    return tableData as any[][];
  }
  
  // If in Firestore flattened format, reconstruct
  if (tableData && !Array.isArray(tableData[0]) && (tableElement as any)._rowCount) {
    const rowCount = (tableElement as any)._rowCount;
    const colCount = (tableElement as any)._colCount;
    const rows: any[][] = Array.from({ length: rowCount }, () => []);
    
    (tableData as any[]).forEach((cell: any) => {
      const { _row, _col, ...cellData } = cell;
      if (_row !== undefined && _col !== undefined && rows[_row]) {
        rows[_row][_col] = cellData;
      }
    });
    
    return rows;
  }
  
  // Empty or invalid table
  return [[{ content: '' }]];
};

/**
 * Populate grade data into table cells
 * Matches subject names in table and fills corresponding grade cells
 */
export const populateGradesInTable = (
  tableData: any[][],
  grades: Record<string, any>
): any[][] => {
  const subjects = Object.keys(grades);
  
  return tableData.map((row, rowIndex) => 
    row.map((cell, colIndex) => {
      const cellText = (cell.content || '').toLowerCase();
      
      // Check if this cell contains a subject name
      for (const subject of subjects) {
        if (cellText.includes(subject.toLowerCase())) {
          // Found a subject row, populate grade in next column(s)
          const gradeColIndex = colIndex + 1;
          if (gradeColIndex < row.length) {
            const gradeData = grades[subject];
            const gradeValue = typeof gradeData === 'object' && gradeData !== null && 'finalGrade' in gradeData
              ? gradeData.finalGrade
              : gradeData;
            
            // Update the grade cell
            const updatedRow = [...row];
            updatedRow[gradeColIndex] = {
              ...updatedRow[gradeColIndex],
              content: gradeValue.toString()
            };
            return updatedRow[colIndex];
          }
        }
      }
      
      return cell;
    })
  );
};

/**
 * Generate a report of all detected keywords and their replacement status
 */
export const generateKeywordReport = (
  detectedKeywords: DetectedKeyword[],
  studentDataMap: StudentDataMap
): string => {
  let report = '📋 KEYWORD DETECTION REPORT\n';
  report += '═'.repeat(60) + '\n\n';
  
  report += `Total Keywords Detected: ${detectedKeywords.length}\n`;
  report += `Available Student Data Fields: ${Object.keys(studentDataMap).length}\n\n`;
  
  report += '─'.repeat(60) + '\n';
  
  detectedKeywords.forEach((detected, index) => {
    const hasData = !!studentDataMap[detected.fieldName];
    const value = studentDataMap[detected.fieldName] || '(no data)';
    const status = hasData ? '✅' : '⚠️';
    
    report += `\n${index + 1}. ${status} ${detected.keyword}\n`;
    report += `   Field: ${detected.fieldName}\n`;
    report += `   Value: ${value}\n`;
    report += `   Found: ${detected.count} time(s)\n`;
    report += `   Locations: ${detected.locations.join(', ')}\n`;
  });
  
  report += '\n' + '═'.repeat(60) + '\n';
  
  return report;
};
