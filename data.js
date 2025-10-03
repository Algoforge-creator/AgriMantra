// Mock Data for AgriMantra
const mockCrops = [
    {
        id: 'crop-1',
        name: 'Paddy (Rice)',
        type: 'grain',
        sowingDate: '2023-06-15',
        expectedHarvest: '2023-11-20',
        status: 'Growing',
        stage: 'Tillering',
        location: 'Field A',
        history: [
            { date: '2023-06-15', event: 'Sowing' },
            { date: '2023-07-01', event: 'First Irrigation' },
            { date: '2023-07-10', event: 'Fertilizer Application (Urea)' },
            { date: '2023-08-05', event: 'Pesticide Spray (Pest-X)' },
        ],
        pesticideRecommendations: [
            'For stem borer: Apply Cartap Hydrochloride 4G @ 25 kg/ha.',
            'For leaf folder: Use Chlorantraniliprole 0.4G @ 10 kg/ha.',
            'General fungicide: Propiconazole @ 1ml/liter for blast prevention.'
        ],
        notes: 'Good growth observed. Monitor for water levels.'
    },
    {
        id: 'crop-2',
        name: 'Tomato',
        type: 'vegetable',
        sowingDate: '2023-08-01',
        expectedHarvest: '2023-12-15',
        status: 'Flowering',
        stage: 'Early Flowering',
        location: 'Polyhouse 1',
        history: [
            { date: '2023-08-01', event: 'Seedling Transplant' },
            { date: '2023-08-15', event: 'First Watering' },
            { date: '2023-09-01', event: 'Fertilizer Application (NPK 19:19:19)' },
        ],
        pesticideRecommendations: [
            'For early blight: Mancozeb @ 2g/liter.',
            'For fruit borer: Emamectin Benzoate 5% SG @ 0.4g/liter.'
        ],
        notes: 'Some yellowing on lower leaves, check nutrient deficiency.'
    },
    {
        id: 'crop-3',
        name: 'Coconut',
        type: 'fruit',
        sowingDate: '2020-01-01',
        expectedHarvest: '2025-01-01', // Long-term crop
        status: 'Mature',
        stage: 'Bearing',
        location: 'Coconut Grove',
        history: [
            { date: '2020-01-01', event: 'Planting' },
            { date: '2022-03-01', event: 'First Harvest' },
        ],
        pesticideRecommendations: [
            'For red palm weevil: Inject Fipronil solution into trunk.',
            'For bud rot: Apply Bordeaux mixture.'
        ],
        notes: 'Regular harvesting. Good yield.'
    }
];

const mockTasks = [
    {
        id: 'task-1',
        cropId: 'crop-1',
        name: 'Irrigation',
        type: 'irrigation',
        dueDate: '2023-10-25',
        status: 'Pending',
        priority: 'High',
        notes: 'Ensure uniform water distribution for paddy.'
    },
    {
        id: 'task-2',
        cropId: 'crop-1',
        name: 'Fertilizer Application',
        type: 'fertilizing',
        dueDate: '2023-11-05',
        status: 'Pending',
        priority: 'Medium',
        notes: 'Top dressing with Potash for grain filling.'
    },
    {
        id: 'task-3',
        cropId: 'crop-2',
        name: 'Pesticide Spray',
        type: 'pesticides',
        dueDate: '2023-10-28',
        status: 'Pending',
        priority: 'High',
        notes: 'Spray for fruit borer on tomato plants.'
    },
    {
        id: 'task-4',
        cropId: 'crop-3',
        name: 'Harvest',
        type: 'harvest',
        dueDate: '2023-10-20',
        status: 'Completed',
        priority: 'High',
        notes: 'Harvested 50 coconuts.'
    },
    {
        id: 'task-5',
        cropId: 'crop-2',
        name: 'Sowing (New Batch)',
        type: 'sowing',
        dueDate: '2023-11-10',
        status: 'Pending',
        priority: 'Low',
        notes: 'Prepare nursery for next tomato batch.'
    }
];

const mockGovernmentSchemes = [
    {
        id: 'scheme-1',
        name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
        description: 'Crop insurance scheme for farmers.',
        cropType: ['paddy', 'wheat', 'maize', 'all'],
        location: ['india', 'national'],
        link: 'https://pmfby.gov.in/'
    },
    {
        id: 'scheme-2',
        name: 'Kisan Credit Card (KCC)',
        description: 'Provides timely and adequate credit support to farmers.',
        cropType: ['all'],
        location: ['india', 'national'],
        link: 'https://www.nabard.org/content.aspx?id=518'
    },
    {
        id: 'scheme-3',
        name: 'Sub-Mission on Agricultural Mechanization (SMAM)',
        description: 'Promoting agricultural mechanization.',
        cropType: ['all'],
        location: ['india', 'national'],
        link: 'https://farmech.dac.gov.in/'
    },
    {
        id: 'scheme-4',
        name: 'Kerala Karshaka Samrudhi Yojana',
        description: 'Scheme for overall agricultural development in Kerala.',
        cropType: ['all'],
        location: ['kerala'],
        link: '#'
    },
    {
        id: 'scheme-5',
        name: 'Telangana Rythu Bandhu Scheme',
        description: 'Investment support scheme for farmers in Telangana.',
        cropType: ['all'],
        location: ['telangana'],
        link: '#'
    },
    {
        id: 'scheme-6',
        name: 'Tamil Nadu Crop Loan Waiver Scheme',
        description: 'Loan waiver for farmers in Tamil Nadu.',
        cropType: ['all'],
        location: ['tamil nadu'],
        link: '#'
    },
    {
        id: 'scheme-7',
        name: 'Paddy Cultivation Subsidy (State Specific)',
        description: 'Subsidy for paddy cultivation.',
        cropType: ['paddy'],
        location: ['kerala', 'tamil nadu', 'telangana'],
        link: '#'
    },
    {
        id: 'scheme-8',
        name: 'Horticulture Development Scheme (Tomato)',
        description: 'Support for horticulture crops like tomato.',
        cropType: ['tomato'],
        location: ['national', 'state'],
        link: '#'
    },
    {
        id: 'scheme-9',
        name: 'Coconut Development Board Schemes',
        description: 'Various schemes for coconut farmers.',
        cropType: ['coconut'],
        location: ['national', 'kerala', 'tamil nadu'],
        link: 'https://coconutboard.gov.in/'
    }
];

const mockWeather = {
    current: {
        location: 'Kerala, India',
        temperature: '28°C',
        condition: 'Partly Cloudy',
        icon: 'fas fa-cloud-sun'
    },
    forecast: [
        { day: 'Today', temp: '28°C', condition: 'Partly Cloudy', icon: 'fas fa-cloud-sun' },
        { day: 'Tomorrow', temp: '29°C', condition: 'Sunny', icon: 'fas fa-sun' },
        { day: 'Day 3', temp: '27°C', condition: 'Light Rain', icon: 'fas fa-cloud-showers-heavy' },
        { day: 'Day 4', temp: '26°C', condition: 'Cloudy', icon: 'fas fa-cloud' }
    ]
};

// Mock API functions
const api = {
    getCrops: () => new Promise(resolve => setTimeout(() => resolve(mockCrops), 300)),
    getTasks: () => new Promise(resolve => setTimeout(() => resolve(mockTasks), 200)),
    getCropById: (id) => new Promise(resolve => setTimeout(() => resolve(mockCrops.find(c => c.id === id)), 200)),
    addTask: (task) => new Promise(resolve => {
        task.id = `task-${Date.now()}`;
        mockTasks.push(task);
        setTimeout(() => resolve(task), 200);
    }),
    addCrop: (crop) => new Promise(resolve => {
        crop.id = `crop-${Date.now()}`;
        crop.status = 'New'; // Default status
        crop.stage = 'Sowing'; // Default stage
        crop.history = [{ date: crop.sowingDate, event: 'Sowing' }];
        crop.pesticideRecommendations = []; // Initially empty
        mockCrops.push(crop);
        setTimeout(() => resolve(crop), 200);
    }),
    updateTaskStatus: (taskId, newStatus) => new Promise(resolve => {
        const task = mockTasks.find(t => t.id === taskId);
        if (task) {
            task.status = newStatus;
            setTimeout(() => resolve(task), 100);
        } else {
            resolve(null);
        }
    }),
    getGovernmentScheemes: (cropType = '', location = '') => new Promise(resolve => {
        let filteredSchemes = mockGovernmentSchemes;
        if (cropType) {
            filteredSchemes = filteredSchemes.filter(scheme =>
                scheme.cropType.includes(cropType.toLowerCase()) || scheme.cropType.includes('all')
            );
        }
        if (location) {
            filteredSchemes = filteredSchemes.filter(scheme =>
                scheme.location.includes(location.toLowerCase()) || scheme.location.includes('national')
            );
        }
        setTimeout(() => resolve(filteredSchemes), 400);
    }),
    getWeatherForecast: () => new Promise(resolve => setTimeout(() => resolve(mockWeather), 500)),
};
