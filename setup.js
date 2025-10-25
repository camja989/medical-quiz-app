const fs = require('fs');
const path = require('path');

// Create public directory if it doesn't exist
const publicDir = path.join(__dirname, 'public');
if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir);
}

// Copy files to public directory
const filesToCopy = [
    'index.html',
    'questions.json'
];

// Copy image files
const imageFiles = [
    'march-rkt-img_q10-chemistry.png',
    'march-rkt-img_eczema.png',
    'march-rkt-img_q60.png',
    'march-rkt-img_q49.png',
    'march-rkt-img_rkt-q8-bone-xray.png',
    'march-rkt-img_q17.png',
    'march-rkt-img_q29.png',
    'march-rkt-img_q25.png',
    'march-rkt-img_q33.png',
    'march-rkt-img_q46.png',
    'march-rkt-img_q56.png',
    'march-rkt-img_q57.png'
];

console.log('Setting up Medical Quiz Application...\n');

// Copy HTML file
if (fs.existsSync('index.html')) {
    fs.copyFileSync('index.html', path.join(publicDir, 'index.html'));
    console.log('✓ Copied index.html to public directory');
} else {
    console.log('⚠ index.html not found');
}

// Process and fix questions.json
if (fs.existsSync('questions.json')) {
    let questions = JSON.parse(fs.readFileSync('questions.json', 'utf8'));
    
    // Manual mappings for questions with extended options (F+ answers)
    const extendedOptions = {
        1104: { F: "Lewy body dementia", G: "Parkinson's disease", H: "Vascular dementia" },
        1106: { F: "Pulmonary regurgitation", G: "Pulmonary stenosis", H: "Tricuspid regurgitation", I: "Tricuspid stenosis", J: "Ventricular septal defect", K: "None of the above options" },
        1107: { F: "Radial artery", G: "Subscapular artery", H: "Ulnar artery" },
        1109: { F: "PTH low, phosphate normal", G: "PTH normal, phosphate high", H: "PTH normal, phosphate low", I: "PTH normal, phosphate normal" },
        1111: { F: "Metastatic carcinoma", G: "Pyoderma gangrenosum", H: "Seborrheic keratosis", I: "Squamous cell carcinoma" },
        1119: { F: "Vitamin B6 deficiency", G: "Vitamin B7 deficiency", H: "Vitamin B9 deficiency", I: "Vitamin B12 deficiency", J: "Vitamin C deficiency", K: "Vitamin D deficiency", L: "Vitamin E deficiency" },
        1121: { F: "Pneumococcal", G: "Polio", H: "Rotavirus", I: "Rubella", J: "Tetanus", K: "Varicella" },
        1125: { F: "100%", G: "This cannot be calculated" },
        1130: { F: "Pulmonary regurgitation", G: "Pulmonary stenosis", H: "Tricuspid regurgitation", I: "Tricuspid stenosis", J: "Ventricular septal defect" },
        1146: { F: "Norethisterone", G: "Oxybutynin" },
        1152: { F: "Patent ductus arteriosus", G: "Pulmonary stenosis", H: "Tricuspid regurgitation", I: "Tricuspid stenosis", J: "Ventricular septal defect" },
        1153: { F: "Indapamide", G: "Spironolactone" },
        1156: { F: "Normal acid/base with normal gas exchange", G: "Respiratory acidosis with impaired gas exchange", H: "Respiratory acidosis with normal gas exchange", I: "Respiratory alkalosis with impaired gas exchange", J: "Respiratory alkalosis with normal gas exchange" },
        1161: { F: "Pulmonary regurgitation", G: "Pulmonary stenosis", H: "Tricuspid regurgitation", I: "Tricuspid stenosis", J: "Ventricular septal defect" }
    };
    
    // Fix questions with missing extended options
    let fixedCount = 0;
    questions.forEach(q => {
        if (extendedOptions[q['Q#']]) {
            const options = extendedOptions[q['Q#']];
            for (let [key, value] of Object.entries(options)) {
                if (!q[key] || q[key] === '' || q[key] === 'null' || q[key] === 'NaN') {
                    q[key] = value;
                    fixedCount++;
                }
            }
        }
        
        // Ensure category field exists
        if (!q.category && q.Category) {
            q.category = q.Category;
        }
    });
    
    // Save fixed questions
    fs.writeFileSync(path.join(publicDir, 'questions.json'), JSON.stringify(questions, null, 2));
    console.log(`✓ Fixed ${fixedCount} missing options in questions.json`);
    console.log(`✓ Total questions: ${questions.length}`);
} else {
    console.log('⚠ questions.json not found');
}

// Copy image files
imageFiles.forEach(img => {
    if (fs.existsSync(img)) {
        fs.copyFileSync(img, path.join(publicDir, img));
        console.log(`✓ Copied ${img}`);
    }
});

console.log('\n✅ Setup complete!');
console.log('\nTo start the application:');
console.log('1. Run: npm install');
console.log('2. Run: npm start');
console.log('3. Visit: http://localhost:3000');
