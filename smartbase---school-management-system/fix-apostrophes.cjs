const fs = require('fs');

const file = 'C:/Users/DELL/Downloads/smartbase---school-management-system/components/dashboard/academics/OnboardingTour.tsx';
let content = fs.readFileSync(file, 'utf-8');

// Replace single-quoted strings that contain apostrophes with double-quoted strings
content = content.replace(/'(Let's[^']+)'/g, '"$1"');
content = content.replace(/'(You're[^']+)'/g, '"$1"');
content = content.replace(/'([^']*we've[^']+)'/g, '"$1"');
content = content.replace(/toast\('([^']+)'/g, 'toast("$1"');

fs.writeFileSync(file, content, 'utf-8');
console.log('Fixed apostrophes in OnboardingTour.tsx');
