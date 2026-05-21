import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const csvPath = path.join(__dirname, 'data', 'caleb_categorized_data.csv');
const outputPath = path.join(__dirname, '..', 'public', 'caleb_data_2.js');

function parseCSV(content) {
    const rows = [];
    let currentCell = '';
    let inQuotes = false;
    let currentRow = [];

    for (let i = 0; i < content.length; i++) {
        const char = content[i];
        const nextChar = content[i + 1];

        if (char === '"') {
            if (inQuotes && nextChar === '"') {
                currentCell += '"';
                i++; // Skip next quote
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            currentRow.push(currentCell.trim());
            currentCell = '';
        } else if ((char === '\n' || char === '\r') && !inQuotes) {
            if (currentCell || currentRow.length > 0) {
                currentRow.push(currentCell.trim());
                rows.push(currentRow);
            }
            currentRow = [];
            currentCell = '';
            if (char === '\r' && nextChar === '\n') i++; // Skip \n in \r\n
        } else {
            currentCell += char;
        }
    }

    if (currentRow.length > 0 || currentCell) {
        currentRow.push(currentCell.trim());
        rows.push(currentRow);
    }

    return rows;
}

console.log('Reading CSV...');
let csvData = fs.readFileSync(csvPath, 'utf8');

// Strip UTF-8 BOM if present
if (csvData.charCodeAt(0) === 0xFEFF) {
    csvData = csvData.slice(1);
}

console.log('Parsing CSV...');
const parsed = parseCSV(csvData);

const headers = parsed[0].map(h => h.trim());
const data = parsed.slice(1).map(row => {
    const obj = {};
    headers.forEach((header, index) => {
        const val = row[index] || '';
        obj[header] = typeof val === 'string' ? val.trim() : val;
    });
    return obj;
});

console.log(`Successfully parsed ${data.length} rows.`);

const jsContent = `window.CALEB_LIBRARY_2_DATA = ${JSON.stringify(data)};`;

console.log('Writing JS file...');
fs.writeFileSync(outputPath, jsContent);

console.log('Done!');
