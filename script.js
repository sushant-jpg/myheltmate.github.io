// DOM Elements
const scanBtn = document.querySelector('.scan-btn');
const startScanBtn = document.querySelector('.start-scan-btn');
const scannerPlaceholder = document.querySelector('.scanner-placeholder');
const reportsContainer = document.querySelector('.reports-container');
const scanOptions = document.querySelectorAll('.scan-option');
const reportType = document.getElementById('reportType');
const reportDate = document.getElementById('reportDate');
const filterBtn = document.querySelector('.filter-btn');

// Sample data
const sampleReports = [
    {
        id: 1,
        foodItem: 'Chicken Breast',
        date: '2024-03-15',
        status: 'Safe',
        temperature: '4°C',
        expiryDate: '2024-03-20',
        type: 'temperature',
        supplier: 'ABC Foods',
        batchNumber: 'CHK-2024-001'
    },
    {
        id: 2,
        foodItem: 'Milk',
        date: '2024-03-14',
        status: 'Safe',
        temperature: '3°C',
        expiryDate: '2024-03-21',
        type: 'temperature',
        supplier: 'Dairy Fresh',
        batchNumber: 'MLK-2024-002'
    },
    {
        id: 3,
        foodItem: 'Ground Beef',
        date: '2024-03-13',
        status: 'Warning',
        temperature: '6°C',
        expiryDate: '2024-03-18',
        type: 'temperature',
        supplier: 'Meat Masters',
        batchNumber: 'BEEF-2024-003'
    }
];

const suppliers = [
    {
        id: 1,
        name: 'ABC Foods',
        compliance: 98,
        lastAudit: '2024-02-15',
        status: 'Compliant'
    },
    {
        id: 2,
        name: 'Dairy Fresh',
        compliance: 95,
        lastAudit: '2024-02-20',
        status: 'Compliant'
    },
    {
        id: 3,
        name: 'Meat Masters',
        compliance: 92,
        lastAudit: '2024-02-10',
        status: 'Warning'
    }
];

// Scanner functionality
let scannerActive = false;
let videoStream = null;

// Enhanced product database with features from popular food apps
const productDatabase = {
    '123456789': {
        name: 'Organic Chicken Breast',
        brand: 'ABC Foods',
        image: 'https://example.com/chicken.jpg',
        status: 'Safe',
        temperature: '4°C',
        expiryDate: '2024-03-20',
        supplier: 'ABC Foods',
        batchNumber: 'CHK-2024-001',
        healthScore: 85,
        scoreBreakdown: {
            nutrition: 90,
            safety: 85,
            processing: 80
        },
        nutrition: {
            calories: '165',
            protein: '31g',
            fat: '3.6g',
            carbohydrates: '0g',
            sodium: '74mg',
            vitamins: {
                'Vitamin B6': '25%',
                'Vitamin B12': '15%',
                'Iron': '6%'
            }
        },
        allergens: ['None'],
        ingredients: [
            { name: 'Organic Chicken Breast', safety: 'safe' },
            { name: 'Water', safety: 'safe' },
            { name: 'Sea Salt', safety: 'safe' }
        ],
        additives: [],
        safetyInfo: [
            'Properly cooked to 165°F',
            'Stored at safe temperature',
            'No cross-contamination'
        ],
        certifications: [
            { name: 'USDA Organic', icon: 'fas fa-leaf' },
            { name: 'Non-GMO Project', icon: 'fas fa-seedling' },
            { name: 'Animal Welfare Approved', icon: 'fas fa-paw' }
        ],
        storage: [
            'Keep refrigerated at 4°C or below',
            'Consume within 2 days of opening',
            'Freeze for longer storage'
        ],
        environmentalImpact: {
            carbonFootprint: 'Low',
            packaging: 'Recyclable',
            waterUsage: 'Moderate',
            animalWelfare: 'High'
        }
    },
    '987654321': {
        name: 'Fresh Whole Milk',
        brand: 'Dairy Fresh',
        image: 'https://example.com/milk.jpg',
        status: 'Safe',
        temperature: '3°C',
        expiryDate: '2024-03-21',
        supplier: 'Dairy Fresh',
        batchNumber: 'MLK-2024-002',
        healthScore: 75,
        scoreBreakdown: {
            nutrition: 80,
            safety: 75,
            processing: 70
        },
        nutrition: {
            calories: '150',
            protein: '8g',
            fat: '8g',
            carbohydrates: '12g',
            sodium: '120mg',
            vitamins: {
                'Vitamin D': '25%',
                'Calcium': '30%',
                'Vitamin B12': '20%'
            }
        },
        allergens: ['Milk'],
        ingredients: [
            { name: 'Whole Milk', safety: 'safe' },
            { name: 'Vitamin D3', safety: 'safe' }
        ],
        additives: [],
        safetyInfo: [
            'Pasteurized',
            'Properly refrigerated',
            'No signs of spoilage'
        ],
        certifications: [
            { name: 'USDA Grade A', icon: 'fas fa-award' },
            { name: 'rBGH Free', icon: 'fas fa-check-circle' }
        ],
        storage: [
            'Keep refrigerated at 4°C or below',
            'Consume within 7 days of opening',
            'Do not freeze'
        ],
        environmentalImpact: {
            carbonFootprint: 'Moderate',
            packaging: 'Recyclable',
            waterUsage: 'High',
            animalWelfare: 'Moderate'
        }
    },
    '456789123': {
        name: 'Ground Beef',
        brand: 'Meat Masters',
        image: 'https://example.com/beef.jpg',
        status: 'Warning',
        temperature: '6°C',
        expiryDate: '2024-03-18',
        supplier: 'Meat Masters',
        batchNumber: 'BEEF-2024-003',
        nutrition: {
            calories: '250',
            protein: '26g',
            fat: '17g',
            carbohydrates: '0g',
            sodium: '75mg'
        },
        allergens: ['None'],
        safetyInfo: [
            'Temperature slightly elevated',
            'Check for proper cooking',
            'Monitor storage conditions'
        ],
        storage: [
            'Keep refrigerated at 4°C or below',
            'Consume within 1-2 days',
            'Freeze for longer storage'
        ]
    }
};

// Temperature Monitoring Scanner Logic
const tempProductDB = {
    "FARM123": { name: "Organic Tomatoes", batch: "FARM123", safeRange: [2, 8] },
    "TRUCK456": { name: "Chilled Milk", batch: "TRUCK456", safeRange: [1, 4] }
};

// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';
let authToken = localStorage.getItem('authToken');

// API Functions
async function scanBarcode(imageBlob) {
  try {
    const formData = new FormData();
    formData.append('image', imageBlob);

    const response = await fetch(`${API_BASE_URL}/scan/barcode`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`
      },
      body: formData
    });

    const data = await response.json();
    if (!data.success) {
      throw new Error(data.message);
    }

    return data.food;
  } catch (error) {
    console.error('Barcode scan error:', error);
    throw error;
  }
}

async function scanFood(imageBlob) {
  try {
    const formData = new FormData();
    formData.append('image', imageBlob);

    const response = await fetch(`${API_BASE_URL}/scan/food`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`
      },
      body: formData
    });

    const data = await response.json();
    if (!data.success) {
      throw new Error(data.message);
    }

    return data.food;
  } catch (error) {
    console.error('Food scan error:', error);
    throw error;
  }
}

// Update scan handlers
async function handleBarcodeScan(imageBlob) {
  try {
    const food = await scanBarcode(imageBlob);
    displayFoodInfo(food);
  } catch (error) {
    showError('Failed to scan barcode: ' + error.message);
  }
}

async function handleFoodScan(imageBlob) {
  try {
    const food = await scanFood(imageBlob);
    displayFoodInfo(food);
  } catch (error) {
    showError('Failed to recognize food: ' + error.message);
  }
}

function displayFoodInfo(food) {
  const resultContainer = document.createElement('div');
  resultContainer.className = 'scan-result';
  
  resultContainer.innerHTML = `
    <h3>${food.name}</h3>
    ${food.brand ? `<p>Brand: ${food.brand}</p>` : ''}
    ${food.nutrition ? `
      <div class="nutrition-info">
        <h4>Nutrition Facts</h4>
        <ul>
          ${Object.entries(food.nutrition).map(([key, value]) => 
            `<li>${key}: ${value}</li>`
          ).join('')}
        </ul>
      </div>
    ` : ''}
    ${food.ingredients ? `<p>Ingredients: ${food.ingredients}</p>` : ''}
    ${food.allergens ? `
      <div class="allergens">
        <h4>Allergens</h4>
        <ul>
          ${food.allergens.map(allergen => `<li>${allergen}</li>`).join('')}
        </ul>
      </div>
    ` : ''}
    ${food.healthScore ? `
      <div class="health-score">
        <h4>Health Score</h4>
        <div class="score">${food.healthScore}/100</div>
      </div>
    ` : ''}
    ${food.storage ? `<p>Storage: ${food.storage}</p>` : ''}
    ${food.shelfLife ? `<p>Shelf Life: ${food.shelfLife}</p>` : ''}
  `;

  // Clear previous results and show new one
  const scanSection = document.querySelector('.scan-section');
  const oldResult = scanSection.querySelector('.scan-result');
  if (oldResult) {
    oldResult.remove();
  }
  scanSection.appendChild(resultContainer);
}

function showError(message) {
  const errorDiv = document.createElement('div');
  errorDiv.className = 'error-message';
  errorDiv.textContent = message;
  
  const scanSection = document.querySelector('.scan-section');
  const oldError = scanSection.querySelector('.error-message');
  if (oldError) {
    oldError.remove();
  }
  scanSection.appendChild(errorDiv);
  
  setTimeout(() => {
    errorDiv.remove();
  }, 5000);
}

// Display food info in the scan modal
function displayModalFoodInfo(food) {
    // Show the modal food info card
    const modalCard = document.getElementById('modal-food-product-info');
    if (!modalCard) return;
    modalCard.style.display = 'block';

    // Food image
    const img = document.getElementById('modal-food-image');
    img.src = food.image || '';
    img.style.display = food.image ? 'block' : 'none';

    // Name
    document.getElementById('modal-food-product-name').textContent = food.name || '';

    // Calories (prominent)
    let calories = '';
    if (food.nutrition && (food.nutrition.calories || food.nutrition.Calories)) {
        calories = food.nutrition.calories || food.nutrition.Calories;
    }
    document.getElementById('modal-food-calories').textContent = calories ? `${calories} kcal` : '';

    // Health score
    const healthScoreDiv = document.getElementById('modal-food-health-score');
    if (food.healthScore !== undefined) {
        healthScoreDiv.textContent = `Health Score: ${food.healthScore}/100`;
        healthScoreDiv.style.display = 'block';
    } else {
        healthScoreDiv.style.display = 'none';
    }

    // Safety status
    const statusSpan = document.getElementById('modal-food-safety-status');
    statusSpan.textContent = food.status || '';
    statusSpan.className = 'safety-badge ' + (food.status ? food.status.toLowerCase() : '');

    // Macronutrients
    const macroList = document.getElementById('modal-macronutrients-list');
    macroList.innerHTML = '';
    if (food.nutrition && typeof food.nutrition === 'object') {
        const macroKeys = ['calories', 'protein', 'fat', 'carbohydrates', 'sodium'];
        macroKeys.forEach(key => {
            if (food.nutrition[key]) {
                const li = document.createElement('li');
                li.textContent = `${key.charAt(0).toUpperCase() + key.slice(1)}: ${food.nutrition[key]}`;
                macroList.appendChild(li);
            }
        });
    }

    // Micronutrients
    const microList = document.getElementById('modal-micronutrients-list');
    microList.innerHTML = '';
    if (food.nutrition && food.nutrition.vitamins && typeof food.nutrition.vitamins === 'object') {
        Object.entries(food.nutrition.vitamins).forEach(([vit, val]) => {
            const li = document.createElement('li');
            li.textContent = `${vit}: ${val}`;
            microList.appendChild(li);
        });
    }
    // Add minerals if present
    if (food.nutrition && food.nutrition.minerals && typeof food.nutrition.minerals === 'object') {
        Object.entries(food.nutrition.minerals).forEach(([min, val]) => {
            const li = document.createElement('li');
            li.textContent = `${min}: ${val}`;
            microList.appendChild(li);
        });
    }

    // Safety info
    const safetyList = document.getElementById('modal-safety-info-list');
    safetyList.innerHTML = '';
    if (food.safetyInfo && Array.isArray(food.safetyInfo)) {
        food.safetyInfo.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            safetyList.appendChild(li);
        });
    }

    // Allergen info
    const allergenDiv = document.getElementById('modal-allergen-warnings');
    allergenDiv.innerHTML = '';
    if (food.allergens && Array.isArray(food.allergens)) {
        food.allergens.forEach(allergen => {
            const span = document.createElement('span');
            span.className = 'allergen-tag';
            span.textContent = allergen;
            allergenDiv.appendChild(span);
        });
    }

    // Storage info
    document.getElementById('modal-storage-temp').textContent = food.temperature || '';
    document.getElementById('modal-shelf-life').textContent = food.expiryDate || '';
}

// Advanced QR Scanner Program
document.addEventListener('DOMContentLoaded', function() {
    // Get all scan buttons
    const scanButtons = document.querySelectorAll('.nav-scan-btn, .scan-btn, #qr-scan-btn');
    const qrModal = document.getElementById('qr-scanner-modal');
    const qrVideo = document.getElementById('qr-modal-video');
    const closeBtn = document.getElementById('close-qr-modal');
    const switchBtn = document.getElementById('switch-camera-btn');
    const errorDiv = document.getElementById('qr-modal-error');
    const qualityIndicator = document.createElement('div');
    qualityIndicator.className = 'quality-indicator';
    qrModal.appendChild(qualityIndicator);

    let stream = null;
    let scanMode = 'auto'; // auto, continuous, single
    let lastScanTime = 0;
    let scanCount = 0;
    let qualityScore = 0;

    // Add click event to all scan buttons
    scanButtons.forEach(button => {
        button.addEventListener('click', startScanner);
    });

    // Close button event
    if (closeBtn) {
        closeBtn.addEventListener('click', stopScanner);
    }

    // Switch camera button event
    if (switchBtn) {
        switchBtn.addEventListener('click', switchCamera);
    }

    // Start scanner function
    async function startScanner() {
        try {
            // Show modal
            qrModal.style.display = 'flex';
            errorDiv.style.display = 'none';
            qualityIndicator.style.display = 'block';

            // Get camera stream with high quality
            stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'environment',
                    width: { ideal: 1920 },
                    height: { ideal: 1080 },
                    frameRate: { ideal: 30 }
                }
            });

            // Set video source
            qrVideo.srcObject = stream;
            await qrVideo.play();

            // Start scanning
            scanQRCode();
        } catch (err) {
            console.error('Camera error:', err);
            errorDiv.textContent = 'Camera error: ' + err.message;
            errorDiv.style.display = 'block';
            qualityIndicator.style.display = 'none';
        }
    }

    // Stop scanner function
    function stopScanner() {
        // Hide modal
        qrModal.style.display = 'none';
        qualityIndicator.style.display = 'none';

        // Stop camera
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            stream = null;
        }

        // Clear video
        if (qrVideo) {
            qrVideo.pause();
            qrVideo.srcObject = null;
        }

        // Reset scan stats
        scanCount = 0;
        qualityScore = 0;
    }

    // Switch camera function
    async function switchCamera() {
        // Stop current stream
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }

        try {
            // Get new stream with opposite facing mode
            const currentFacingMode = stream.getVideoTracks()[0].getSettings().facingMode;
            const newFacingMode = currentFacingMode === 'environment' ? 'user' : 'environment';

            stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: newFacingMode,
                    width: { ideal: 1920 },
                    height: { ideal: 1080 },
                    frameRate: { ideal: 30 }
                }
            });

            // Update video source
            qrVideo.srcObject = stream;
        } catch (err) {
            console.error('Camera switch error:', err);
            errorDiv.textContent = 'Failed to switch camera: ' + err.message;
            errorDiv.style.display = 'block';
        }
    }

    // Calculate image quality
    function calculateImageQuality(imageData) {
        const { data, width, height } = imageData;
        let contrast = 0;
        let brightness = 0;
        let sharpness = 0;

        // Calculate brightness and contrast
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            brightness += (r + g + b) / 3;
        }
        brightness /= (width * height);

        // Calculate sharpness using Laplacian
        for (let y = 1; y < height - 1; y++) {
            for (let x = 1; x < width - 1; x++) {
                const idx = (y * width + x) * 4;
                const center = data[idx];
                const top = data[idx - width * 4];
                const bottom = data[idx + width * 4];
                const left = data[idx - 4];
                const right = data[idx + 4];
                sharpness += Math.abs(4 * center - top - bottom - left - right);
            }
        }
        sharpness /= (width * height);

        // Normalize scores
        contrast = Math.min(100, (sharpness / 50) * 100);
        brightness = Math.min(100, (brightness / 128) * 100);
        sharpness = Math.min(100, (sharpness / 100) * 100);

        // Calculate overall quality score
        return Math.round((contrast + brightness + sharpness) / 3);
    }

    // Update quality indicator
    function updateQualityIndicator(score) {
        qualityScore = score;
        qualityIndicator.innerHTML = `
            <div class="quality-score">Quality: ${score}%</div>
            <div class="quality-bar">
                <div class="quality-fill" style="width: ${score}%"></div>
            </div>
        `;

        // Update color based on quality
        const qualityFill = qualityIndicator.querySelector('.quality-fill');
        if (score >= 80) {
            qualityFill.style.backgroundColor = '#4CAF50';
        } else if (score >= 60) {
            qualityFill.style.backgroundColor = '#FFC107';
        } else {
            qualityFill.style.backgroundColor = '#F44336';
        }
    }

    // Scan QR code function
    function scanQRCode() {
        if (!qrVideo || !qrVideo.srcObject) return;

        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');

        function scan() {
            if (qrVideo.readyState === qrVideo.HAVE_ENOUGH_DATA) {
                // Draw video frame to canvas
                canvas.height = qrVideo.videoHeight;
                canvas.width = qrVideo.videoWidth;
                context.drawImage(qrVideo, 0, 0, canvas.width, canvas.height);

                // Get image data
                const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
                
                // Calculate image quality
                const quality = calculateImageQuality(imageData);
                updateQualityIndicator(quality);

                // Try to detect QR code
                const code = jsQR(imageData.data, imageData.width, imageData.height);

                if (code) {
                    scanCount++;
                    const currentTime = Date.now();
                    const timeSinceLastScan = currentTime - lastScanTime;
                    lastScanTime = currentTime;

                    // Process scan based on mode
                    if (scanMode === 'single') {
                        stopScanner();
                        processScanResult(code.data, quality);
                    } else if (scanMode === 'continuous') {
                        processScanResult(code.data, quality);
                    } else { // auto mode
                        if (quality >= 80 || timeSinceLastScan > 2000) {
                            stopScanner();
                            processScanResult(code.data, quality);
                        }
                    }
                    return;
                }
            }
            // Continue scanning
            requestAnimationFrame(scan);
        }

        scan();
    }

    // Process scan result
    function processScanResult(code, quality) {
        // Create result object
        const result = {
            code: code,
            quality: quality,
            timestamp: new Date().toISOString(),
            scanCount: scanCount,
            camera: stream.getVideoTracks()[0].getSettings().facingMode
        };

        // Log scan result
        console.log('Scan Result:', result);
        updateLiveScanTable({
            scanCount: scanCount,
            code: code,
            quality: quality,
            time: new Date(result.timestamp).toLocaleTimeString(),
            camera: result.camera
        });

        // Show result in UI
        const resultDiv = document.createElement('div');
        resultDiv.className = 'scan-result';
        resultDiv.innerHTML = `
            <h3>QR Code Detected</h3>
            <p>Code: ${code}</p>
            <p>Quality: ${quality}%</p>
            <p>Scan Count: ${scanCount}</p>
            <p>Camera: ${result.camera}</p>
            <p>Time: ${new Date(result.timestamp).toLocaleTimeString()}</p>
        `;

        // Add result to modal
        qrModal.appendChild(resultDiv);

        // Process the code (you can add your own processing logic here)
        if (quality >= 60) {
            // High quality scan - process immediately
            handleHighQualityScan(code);
        } else {
            // Low quality scan - show warning
            showLowQualityWarning(code);
        }
    }

    // Handle high quality scan
    function handleHighQualityScan(code) {
        // Add your processing logic here
        console.log('Processing high quality scan:', code);
        // Example: Look up product information
        const product = productDatabase[code];
        if (product) {
            displayFoodInfo(product);
            displayModalFoodInfo(product);
            // Save to localStorage and redirect to food-detail.html
            localStorage.setItem('lastScannedFood', JSON.stringify(product));
            window.location.href = 'food-detail.html';
        } else {
            showError('Product not found in database');
        }
    }

    // Show low quality warning
    function showLowQualityWarning(code) {
        const warningDiv = document.createElement('div');
        warningDiv.className = 'quality-warning';
        warningDiv.innerHTML = `
            <p>Low quality scan detected. Please try again with better lighting.</p>
            <p>Code: ${code}</p>
        `;
        qrModal.appendChild(warningDiv);
        setTimeout(() => warningDiv.remove(), 3000);
    }

    // Doctor specialization autofill for appointment form
    const appointDoctor = document.getElementById('appoint-doctor');
    const appointSpecialization = document.getElementById('appoint-specialization');
    if (appointDoctor && appointSpecialization) {
        appointDoctor.addEventListener('change', function() {
            const value = this.value;
            if (value && value.includes('|')) {
                appointSpecialization.value = value.split('|')[1];
            } else {
                appointSpecialization.value = '';
            }
        });
    }
});

// Initialize the application
function init() {
    // Check if reportsContainer exists before loading reports
    const reportsContainer = document.getElementById('reportsContainer');
    if (reportsContainer) {
        loadReports();
    }
    // Check if supplierList exists before loading suppliers
    const supplierList = document.querySelector('.supplier-list');
    if (supplierList) {
        loadSuppliers();
    }
    // Check if dashboard elements exist before setting up the dashboard
    const dashboardSection = document.getElementById('dashboard');
    if (dashboardSection) {
        setupDashboard();
    }
    // Check if diet plan elements exist before setting up diet plans
    const dietPlanBtn = document.getElementById('show-diet-plan-btn');
    if (dietPlanBtn) {
        setupDietPlans();
    }
    // Check if scanner elements exist before setting up scanner
    const foodScannerModal = document.getElementById('food-scanner-modal');
    if (foodScannerModal) {
         setupScanner();
    }

    setupEventListeners(); // This should contain general event listeners
}

// Setup dashboard
function setupDashboard() {
    // Update critical alerts count
    const criticalAlerts = sampleReports.filter(report => report.status === 'Warning').length;
    document.querySelector('.dashboard-card:nth-child(1) .count').textContent = criticalAlerts;

    // Update compliance score
    const avgCompliance = suppliers.reduce((acc, curr) => acc + curr.compliance, 0) / suppliers.length;
    document.querySelector('.dashboard-card:nth-child(2) .score').textContent = `${Math.round(avgCompliance)}%`;

    // Update temperature violations
    const tempViolations = sampleReports.filter(report => 
        parseFloat(report.temperature) > 5 || parseFloat(report.temperature) < 2
    ).length;
    document.querySelector('.dashboard-card:nth-child(3) .count').textContent = tempViolations;
}

// Load sample reports
function loadReports(filteredReports = sampleReports) {
    reportsContainer.innerHTML = filteredReports.map(report => `
        <div class="report-card">
            <div class="report-header">
                <h3>${report.foodItem}</h3>
                <span class="status ${report.status.toLowerCase()}">${report.status}</span>
            </div>
            <div class="report-details">
                <p><i class="fas fa-thermometer-half"></i> Temperature: ${report.temperature}</p>
                <p><i class="fas fa-calendar"></i> Expiry Date: ${report.expiryDate}</p>
                <p><i class="fas fa-truck"></i> Supplier: ${report.supplier}</p>
                <p><i class="fas fa-barcode"></i> Batch: ${report.batchNumber}</p>
                <p><i class="fas fa-clock"></i> Scanned on: ${report.date}</p>
            </div>
        </div>
    `).join('');
}

// Load suppliers
function loadSuppliers() {
    const supplierList = document.querySelector('.supplier-list');
    if (supplierList) {
        supplierList.innerHTML = suppliers.map(supplier => `
            <div class="supplier-item">
                <h4>${supplier.name}</h4>
                <div class="supplier-details">
                    <p>Compliance: ${supplier.compliance}%</p>
                    <p>Last Audit: ${supplier.lastAudit}</p>
                    <p>Status: <span class="status ${supplier.status.toLowerCase()}">${supplier.status}</span></p>
                </div>
            </div>
        `).join('');
    }
}

// Setup event listeners
function setupEventListeners() {
    // Scanner options
    scanOptions.forEach(option => {
        option.addEventListener('click', () => {
            scanOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');
        });
    });

    // Report filters
    filterBtn.addEventListener('click', () => {
        const type = reportType.value;
        const date = reportDate.value;
        
        let filteredReports = sampleReports;
        
        if (type !== 'all') {
            filteredReports = filteredReports.filter(report => report.type === type);
        }
        
        if (date) {
            filteredReports = filteredReports.filter(report => report.date === date);
        }
        
        loadReports(filteredReports);
    });

    // Scanner functionality
    startScanBtn.addEventListener('click', () => {
        const activeScanType = document.querySelector('.scan-option.active').dataset.type;
        
        if (activeScanType === 'manual') {
            scannerPlaceholder.style.display = 'none';
            scannerPlaceholder.innerHTML = '<p>Manual entry mode</p>';
        } else {
            startCamera();
        }
    });

    scannerPlaceholder.addEventListener('click', () => {
        const activeScanType = document.querySelector('.scan-option.active').dataset.type;
        
        if (activeScanType === 'manual') {
            scannerPlaceholder.style.display = 'none';
            scannerPlaceholder.innerHTML = '<p>Manual entry mode</p>';
        } else {
            startCamera();
        }
    });
}

function setupScanner() {
    const video = document.getElementById('scanner-video');
    const canvas = document.getElementById('scanner-canvas');
    const manualEntry = document.getElementById('manual-entry');
    const manualInput = document.getElementById('manual-input');
    const manualSubmit = document.getElementById('manual-submit');
    const scannerMessage = document.getElementById('scanner-message');
    const scanResult = document.getElementById('scan-result');
    const startScanBtn = document.querySelector('.start-scan-btn');
    const scannerPlaceholder = document.querySelector('.scanner-placeholder');

    // Scanner options
    const scanOptions = document.querySelectorAll('.scan-option');
    scanOptions.forEach(option => {
        option.addEventListener('click', () => {
            scanOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');
            resetScanner();
        });
    });

    // Start scan button
    startScanBtn.addEventListener('click', () => {
        const activeScanType = document.querySelector('.scan-option.active').dataset.type;
        
        if (activeScanType === 'manual') {
            video.style.display = 'none';
            canvas.style.display = 'none';
            manualEntry.style.display = 'block';
            scannerMessage.style.display = 'none';
            scannerPlaceholder.style.display = 'none';
        } else {
            startCamera();
        }
    });

    // Manual entry submit
    manualSubmit.addEventListener('click', () => {
        const code = manualInput.value.trim();
        if (code) {
            processScanResult(code);
        }
    });

    // Manual entry enter key
    manualInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const code = manualInput.value.trim();
            if (code) {
                processScanResult(code);
            }
        }
    });

    function startCamera() {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            // Request camera access with specific constraints
            const constraints = {
                video: {
                    facingMode: 'environment',
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            };

            navigator.mediaDevices.getUserMedia(constraints)
                .then(stream => {
                    videoStream = stream;
                    video.srcObject = stream;
                    video.style.display = 'block';
                    canvas.style.display = 'block';
                    manualEntry.style.display = 'none';
                    scannerMessage.style.display = 'none';
                    scannerPlaceholder.style.display = 'none';
                    scannerActive = true;

                    // Start playing the video
                    video.play()
                        .then(() => {
                            // Start scanning once video is playing
                            scanCode();
                        })
                        .catch(err => {
                            console.error('Error playing video:', err);
                            scannerMessage.innerHTML = '<p>Error starting camera. Please try again.</p>';
                        });
                })
                .catch(err => {
                    console.error('Error accessing camera:', err);
                    scannerMessage.innerHTML = '<p>Error accessing camera. Please check permissions and try again.</p>';
                    scannerMessage.style.display = 'block';
                });
        } else {
            scannerMessage.innerHTML = '<p>Camera access not supported by your browser.</p>';
            scannerMessage.style.display = 'block';
        }
    }

    function scanCode() {
        if (!scannerActive) return;

        try {
            const context = canvas.getContext('2d');
            if (video.readyState === video.HAVE_ENOUGH_DATA) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
                
                const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
                const code = jsQR(imageData.data, imageData.width, imageData.height);

                if (code) {
                    processScanResult(code.data);
                } else {
                    requestAnimationFrame(scanCode);
                }
            } else {
                requestAnimationFrame(scanCode);
            }
        } catch (err) {
            console.error('Error during scanning:', err);
            scannerMessage.innerHTML = '<p>Error during scanning. Please try again.</p>';
            scannerMessage.style.display = 'block';
            resetScanner();
        }
    }

    function processScanResult(code) {
        const product = productDatabase[code] || {
            name: 'Unknown Product',
            brand: 'Unknown Brand',
            image: 'https://example.com/placeholder.jpg',
            status: 'Warning',
            healthScore: 0,
            scoreBreakdown: {
                nutrition: 0,
                safety: 0,
                processing: 0
            },
            nutrition: {
                calories: 'N/A',
                protein: 'N/A',
                fat: 'N/A',
                carbohydrates: 'N/A',
                sodium: 'N/A'
            },
            allergens: ['Unknown'],
            safetyInfo: ['Product not found in database'],
            storage: ['Information not available']
        };

        // Update basic info
        document.getElementById('product-name').textContent = product.name;
        document.getElementById('product-brand').textContent = product.brand;
        document.getElementById('product-image').src = product.image;
        
        // Update health score
        const healthScoreValue = document.getElementById('health-score-value');
        healthScoreValue.textContent = product.healthScore;
        healthScoreValue.parentElement.style.background = getScoreColor(product.healthScore);

        // Update score breakdown
        Object.entries(product.scoreBreakdown).forEach(([category, score]) => {
            const element = document.querySelector(`.score-item[data-category="${category}"]`);
            element.textContent = `${category}: ${score}`;
        });

        // Update nutritional information
        updateNutritionInfo(product.nutrition);
        
        // Update safety information
        updateSafetyInfo(product);
        
        // Update allergens and ingredients
        updateAllergensAndIngredients(product);
        
        // Update storage information
        updateStorageInfo(product);
        
        // Update environmental impact
        updateEnvironmentalInfo(product);

        // Show the result
        document.getElementById('scan-result').style.display = 'block';

        // Stop the camera
        if (videoStream) {
            videoStream.getTracks().forEach(track => track.stop());
            videoStream = null;
        }
        scannerActive = false;

        // Add event listeners for action buttons
        document.getElementById('save-product').onclick = () => saveProduct(product);
        document.getElementById('report-issue').onclick = () => reportIssue(product);

        updateLiveScanTable({
            scanCount: window._liveScanRows ? window._liveScanRows.length + 1 : 1,
            code: code,
            quality: '-',
            time: new Date().toLocaleTimeString(),
            camera: '-'
        });
    }
}

function resetScanner() {
    const video = document.getElementById('scanner-video');
    const canvas = document.getElementById('scanner-canvas');
    const manualEntry = document.getElementById('manual-entry');
    const manualInput = document.getElementById('manual-input');
    const scannerMessage = document.getElementById('scanner-message');
    const scanResult = document.getElementById('scan-result');
    const scannerPlaceholder = document.querySelector('.scanner-placeholder');

    if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
        videoStream = null;
    }

    video.style.display = 'none';
    canvas.style.display = 'none';
    manualEntry.style.display = 'none';
    scannerMessage.style.display = 'block';
    scanResult.style.display = 'none';
    scannerPlaceholder.style.display = 'flex';
    manualInput.value = '';
    scannerActive = false;
}

function saveProduct(product) {
    // Implement save functionality
    const savedProducts = JSON.parse(localStorage.getItem('savedProducts') || '[]');
    if (!savedProducts.find(p => p.batchNumber === product.batchNumber)) {
        savedProducts.push(product);
        localStorage.setItem('savedProducts', JSON.stringify(savedProducts));
        alert('Product saved successfully!');
    } else {
        alert('Product already saved!');
    }
}

function reportIssue(product) {
    // Implement issue reporting
    const issue = prompt('Please describe the issue with this product:');
    if (issue) {
        const reports = JSON.parse(localStorage.getItem('productReports') || '[]');
        reports.push({
            product: product,
            issue: issue,
            date: new Date().toISOString()
        });
        localStorage.setItem('productReports', JSON.stringify(reports));
        alert('Thank you for your report. We will investigate this issue.');
    }
}

// Add smooth scrolling for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        document.querySelector(this.getAttribute('href')).scrollIntoView({
            behavior: 'smooth'
        });
    });
});

// Diet Plan Functionality
function setupDietPlans() {
    const dietPlans = document.querySelectorAll('.diet-plan');
    const ageInput = document.getElementById('user-age');

    if (ageInput) {
        ageInput.addEventListener('input', () => {
            const age = parseInt(ageInput.value, 10);
            let group = null;
            if (!isNaN(age)) {
                if (age >= 2 && age <= 12) group = 'children';
                else if (age >= 13 && age <= 19) group = 'teens';
                else if (age >= 20 && age <= 59) group = 'adults';
                else if (age >= 60) group = 'seniors';
            }
            // Remove active class from all plans
            dietPlans.forEach(plan => plan.classList.remove('active'));
            // Activate the correct plan
            if (group) {
                const selectedPlan = document.getElementById(`${group}-plan`);
                if (selectedPlan) selectedPlan.classList.add('active');
            }
        });
    }
}

function getScoreColor(score) {
    if (score >= 80) return '#4caf50';
    if (score >= 60) return '#ff9800';
    return '#f44336';
}

function updateNutritionInfo(nutrition) {
    const nutritionInfo = document.getElementById('nutrition-info');
    nutritionInfo.innerHTML = Object.entries(nutrition)
        .filter(([key]) => !key.includes('vitamins'))
        .map(([key, value]) => `
            <div class="nutrition-item">
                <div class="value">${value}</div>
                <div class="label">${key.charAt(0).toUpperCase() + key.slice(1)}</div>
            </div>
        `).join('');

    // Update vitamins
    const microNutrients = document.getElementById('micro-nutrients-list');
    microNutrients.innerHTML = Object.entries(nutrition.vitamins || {})
        .map(([vitamin, value]) => `
            <div class="ingredient-item">
                <span>${vitamin}</span>
                <span>${value}</span>
            </div>
        `).join('');
}

function updateSafetyInfo(product) {
    const safetyInfo = document.getElementById('safety-info');
    safetyInfo.innerHTML = product.safetyInfo
        .map(info => `<p><i class="fas fa-check-circle"></i> ${info}</p>`)
        .join('');

    // Update certifications
    const certificationsList = document.getElementById('certifications-list');
    certificationsList.innerHTML = product.certifications
        .map(cert => `
            <span class="certification-tag">
                <i class="${cert.icon}"></i>
                ${cert.name}
            </span>
        `).join('');
}

function updateAllergensAndIngredients(product) {
    // Update allergens
    const allergensList = document.getElementById('allergens-list');
    allergensList.innerHTML = product.allergens
        .map(allergen => `<span class="allergen-tag">${allergen}</span>`)
        .join('');

    // Update ingredients
    const ingredientsList = document.getElementById('ingredients-list');
    ingredientsList.innerHTML = product.ingredients
        .map(ingredient => `
            <div class="ingredient-item">
                <span>${ingredient.name}</span>
                <span class="safety-${ingredient.safety}">
                    <i class="fas fa-${ingredient.safety === 'safe' ? 'check' : 'exclamation'}-circle"></i>
                </span>
            </div>
        `).join('');

    // Update additives info
    const additivesInfo = document.getElementById('additives-info');
    if (product.additives.length > 0) {
        additivesInfo.innerHTML = `
            <h6>Additives Present:</h6>
            <ul>
                ${product.additives.map(additive => `<li>${additive}</li>`).join('')}
            </ul>
        `;
    } else {
        additivesInfo.innerHTML = '<p>No artificial additives</p>';
    }
}

function updateStorageInfo(product) {
    const storageInfo = document.getElementById('storage-info');
    storageInfo.innerHTML = product.storage
        .map(info => `<p><i class="fas fa-info-circle"></i> ${info}</p>`)
        .join('');

    // Update shelf life
    const shelfLifeInfo = document.getElementById('shelf-life-info');
    const daysUntilExpiry = Math.ceil((new Date(product.expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
    shelfLifeInfo.innerHTML = `
        <p>Days until expiry: ${daysUntilExpiry}</p>
        <p>Storage temperature: ${product.temperature}</p>
    `;
}

function updateEnvironmentalInfo(product) {
    const environmentalInfo = document.getElementById('environmental-info');
    environmentalInfo.innerHTML = Object.entries(product.environmentalImpact)
        .map(([key, value]) => `
            <div class="environmental-impact-item">
                <i class="fas fa-${getEnvironmentalIcon(key)}"></i>
                <div>
                    <strong>${formatEnvironmentalKey(key)}</strong>
                    <p>${value}</p>
                </div>
            </div>
        `).join('');
}

function getEnvironmentalIcon(key) {
    const icons = {
        carbonFootprint: 'cloud',
        packaging: 'recycle',
        waterUsage: 'tint',
        animalWelfare: 'paw'
    };
    return icons[key] || 'leaf';
}

function formatEnvironmentalKey(key) {
    return key
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, str => str.toUpperCase());
}

function getTempLogs(code) {
    return JSON.parse(localStorage.getItem('tempLogs_' + code) || '[]');
}

function saveTempLogs(code, logs) {
    localStorage.setItem('tempLogs_' + code, JSON.stringify(logs));
}

// Utility to update the live scan table
function updateLiveScanTable(result) {
    const table = document.getElementById('live-scan-table');
    if (!table) return;
    const tbody = table.querySelector('tbody');
    if (!tbody) return;
    // Store last 10 scans in a global array
    window._liveScanRows = window._liveScanRows || [];
    window._liveScanRows.push(result);
    if (window._liveScanRows.length > 10) window._liveScanRows.shift();
    tbody.innerHTML = window._liveScanRows.map((row, idx) => `
        <tr>
            <td>${row.scanCount}</td>
            <td>${row.code}</td>
            <td>${row.quality !== undefined ? row.quality + '%' : '-'}</td>
            <td>${row.time || (row.timestamp ? new Date(row.timestamp).toLocaleTimeString() : '')}</td>
            <td>${row.camera || '-'}</td>
        </tr>
    `).join('');
}

// Initialize the app
init(); 