const fs = require('fs');
const path = require('path');

const csvPath = path.join(__dirname, 'data', 'caleb_categorized_data.csv');
const content = fs.readFileSync(csvPath, 'utf8');

const lines = content.split('\n');

// Helper to separate CSV line respecting quotes
function parseCsvLine(text) {
    const result = [];
    let curValue = '';
    let inQuote = false;
    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        if (char === '"') {
            inQuote = !inQuote;
        } else if (char === ',' && !inQuote) {
            result.push(curValue);
            curValue = '';
        } else {
            curValue += char;
        }
    }
    result.push(curValue);
    return result;
}

console.log("Checking for broken links...");

// Header: ID,Category,SubCategory,Title,Content,VideoLink,wr_2,wr_4
// Indices: 0, 1,       2,          3,    4,      5,        6,   7

let brokenCount = 0;

for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const parts = parseCsvLine(line);

    // Safety check for column count (should be at least 6 to reach VideoLink)
    if (parts.length < 6) {
        // console.log(`Line ${i}: Malformed line (cols=${parts.length})`);
        continue;
    }

    const title = parts[3].replace(/^"|"$/g, ''); // Remove wrapping quotes if any
    const videoLink = parts[5].replace(/^"|"$/g, '').trim();

    if (!videoLink || videoLink === '') {
        console.log(`[NO_LINK] Line ${i}: ${title}`);
        brokenCount++;
    } else if (!videoLink.startsWith('http')) {
        console.log(`[INVALID_LINK] Line ${i}: ${title} -> ${videoLink}`);
        brokenCount++;
    }
}

console.log(`\nFound ${brokenCount} items with missing or invalid links.`);
