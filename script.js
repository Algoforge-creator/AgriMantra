document.addEventListener('DOMContentLoaded', () => {
    const appContainer = document.getElementById('app-container');
    const navLinks = document.querySelectorAll('.nav-link');
    const pageSections = document.querySelectorAll('.page-section');
    const languageSwitcher = document.getElementById('language-switcher');
    const addCropBtn = document.getElementById('add-crop-btn');
    const addCropModal = document.getElementById('add-crop-modal');
    const addCropForm = document.getElementById('add-crop-form');
    const cropDetailModal = document.getElementById('crop-detail-modal');
    const closeModalBtns = document.querySelectorAll('.close-modal-btn');
    const menuToggle = document.getElementById('menu-toggle');
    const mainNavList = document.getElementById('main-nav-list');

    let currentLanguage = localStorage.getItem('agrimantra_language') || 'en';

    // --- Navigation ---
    function navigateTo(sectionId) {
        pageSections.forEach(section => section.classList.remove('active'));
        document.getElementById(sectionId).classList.add('active');

        navLinks.forEach(link => link.removeAttribute('aria-current'));
        const activeLink = document.querySelector(`nav a[href="#${sectionId}"]`);
        if (activeLink) {
            activeLink.setAttribute('aria-current', 'page');
        }

        // Close mobile menu if open
        if (mainNavList.classList.contains('active')) {
            mainNavList.classList.remove('active');
            menuToggle.setAttribute('aria-expanded', 'false');
        }

        // Load content for the active section
        if (sectionId === 'dashboard') {
            loadDashboardContent();
        } else if (sectionId === 'crops') {
            loadMyCropsContent();
        } else if (sectionId === 'tasks') {
            loadAllTasksContent();
        }
        // Chat section is now a pop-up, so no direct navigation needed
    }

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const sectionId = link.getAttribute('href').substring(1);
            if (sectionId === 'chat') {
                // Open chat pop-up instead of navigating to a section
                const chatPopup = document.getElementById('chat-popup');
                chatPopup.classList.remove('minimized');
                chatPopup.style.display = 'flex';
            } else {
                navigateTo(sectionId);
            }
        });
    });

    menuToggle.addEventListener('click', () => {
        const expanded = menuToggle.getAttribute('aria-expanded') === 'true' || false;
        menuToggle.setAttribute('aria-expanded', !expanded);
        mainNavList.classList.toggle('active');
    });

    // --- Language Switcher ---
    function applyTranslations() {
        const elementsToTranslate = document.querySelectorAll('[data-translate]');
        elementsToTranslate.forEach(el => {
            const key = el.dataset.translate;
            if (translations[currentLanguage] && translations[currentLanguage][key]) {
                el.textContent = translations[currentLanguage][key];
            }
        });

        // Update placeholders
        const chatInput = document.getElementById('chat-input');
        if (chatInput) chatInput.placeholder = translations[currentLanguage]['ask_agrimantra'];
        const schemesLocationFilter = document.getElementById('schemes-location-filter');
        if (schemesLocationFilter) schemesLocationFilter.placeholder = translations[currentLanguage]['enter_location'];


        // Update dynamic content if needed (e.g., crop/task statuses)
        loadDashboardContent();
        loadMyCropsContent();
        loadAllTasksContent();
    }

    languageSwitcher.value = currentLanguage; // Set initial value
    languageSwitcher.addEventListener('change', (e) => {
        currentLanguage = e.target.value;
        localStorage.setItem('agrimantra_language', currentLanguage);
        applyTranslations();
    });

    // --- Modals ---
    function openModal(modalElement) {
        modalElement.classList.add('active');
        modalElement.setAttribute('aria-hidden', 'false');
        // Trap focus inside modal (basic implementation)
        const focusableElements = modalElement.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        const firstFocusableElement = focusableElements[0];
        const lastFocusableElement = focusableElements[focusableElements.length - 1];

        if (firstFocusableElement) {
            firstFocusableElement.focus();
        }

        modalElement.addEventListener('keydown', function trapFocus(e) {
            if (e.key === 'Tab') {
                if (e.shiftKey) { // Shift + Tab
                    if (document.activeElement === firstFocusableElement) {
                        lastFocusableElement.focus();
                        e.preventDefault();
                    }
                } else { // Tab
                    if (document.activeElement === lastFocusableElement) {
                        firstFocusableElement.focus();
                        e.preventDefault();
                    }
                }
            }
            if (e.key === 'Escape') {
                closeModal(modalElement);
            }
        });
    }

    function closeModal(modalElement) {
        modalElement.classList.remove('active');
        modalElement.setAttribute('aria-hidden', 'true');
        // Return focus to the element that opened the modal (more complex, but good practice)
    }

    closeModalBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            closeModal(e.target.closest('.modal'));
        });
    });

    // Close modal when clicking outside content
    [addCropModal, cropDetailModal].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal);
            }
        });
    });

    // --- Add Crop Feature ---
    addCropBtn.addEventListener('click', () => {
        openModal(addCropModal);
    });

    addCropForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const newCrop = {
            name: document.getElementById('crop-name').value,
            sowingDate: document.getElementById('sowing-date').value,
            expectedHarvest: document.getElementById('expected-harvest').value,
            type: document.getElementById('crop-type').value,
        };

        await api.addCrop(newCrop);
        closeModal(addCropModal);
        addCropForm.reset();
        loadDashboardContent();
        loadMyCropsContent();
    });

    // --- Dashboard Content Loading ---
    async function loadDashboardContent() {
        const activeCropsList = document.getElementById('active-crops-list');
        const upcomingTasksList = document.getElementById('upcoming-tasks-list');
        const taskRemindersContainer = document.getElementById('task-reminders-container');

        activeCropsList.innerHTML = '';
        upcomingTasksList.innerHTML = '';
        taskRemindersContainer.innerHTML = '';

        const crops = await api.getCrops();
        const tasks = await api.getTasks();
        const today = new Date();
        const sevenDaysFromNow = new Date();
        sevenDaysFromNow.setDate(today.getDate() + 7);

        // Active Crops
        crops.filter(crop => crop.status !== 'Harvested' && crop.status !== 'Completed').forEach(crop => {
            const li = document.createElement('li');
            li.innerHTML = `<span>${translations[currentLanguage][crop.name.toLowerCase().replace(/\s/g, '_')] || crop.name}</span> <span>${translations[currentLanguage][crop.status.toLowerCase()] || crop.status}</span>`;
            activeCropsList.appendChild(li);
        });

        // Upcoming Tasks (within next 7 days)
        tasks.filter(task => task.status === 'Pending' && new Date(task.dueDate) >= today && new Date(task.dueDate) <= sevenDaysFromNow)
            .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
            .forEach(task => {
                const crop = crops.find(c => c.id === task.cropId);
                const li = document.createElement('li');
                li.innerHTML = `<span>${translations[currentLanguage][task.name.toLowerCase()] || task.name} (${translations[currentLanguage][crop.name.toLowerCase().replace(/\s/g, '_')] || crop.name})</span> <span>${task.dueDate}</span>`;
                upcomingTasksList.appendChild(li);
            });

        // Task Reminders (urgent tasks due soon)
        tasks.filter(task => task.status === 'Pending' && new Date(task.dueDate) <= sevenDaysFromNow)
            .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
            .forEach(task => {
                const crop = crops.find(c => c.id === task.cropId);
                const reminderCard = document.createElement('div');
                let priorityClass = '';
                if (task.priority === 'High') {
                    priorityClass = 'priority-high';
                } else if (task.priority === 'Medium') {
                    priorityClass = 'priority-medium';
                } else if (task.priority === 'Low') {
                    priorityClass = 'priority-low';
                }
                reminderCard.className = `task-reminder-card ${priorityClass}`;
                let iconClass = '';
                switch (task.type) {
                    case 'sowing': iconClass = 'fas fa-seedling'; break;
                    case 'irrigation': iconClass = 'fas fa-water'; break;
                    case 'fertilizing': iconClass = 'fas fa-flask'; break;
                    case 'pesticides': iconClass = 'fas fa-bug'; break;
                    case 'harvest': iconClass = 'fas fa-tractor'; break;
                    default: iconClass = 'fas fa-clipboard-list';
                }
                reminderCard.innerHTML = `
                    <i class="${iconClass}" aria-hidden="true"></i>
                    <div>
                        <strong>${translations[currentLanguage][task.name.toLowerCase()] || task.name}</strong> for ${translations[currentLanguage][crop.name.toLowerCase().replace(/\s/g, '_')] || crop.name}
                        <p>Due: ${task.dueDate} (Priority: ${translations[currentLanguage][task.priority.toLowerCase()] || task.priority})</p>
                    </div>
                `;
                taskRemindersContainer.appendChild(reminderCard);
            });

        // Load Government Schemes
        loadGovernmentSchemes();

        // Load Weather Panel
        loadWeatherPanel();
    }

    // --- My Crops Content Loading ---
    async function loadMyCropsContent() {
        const cropCardsContainer = document.getElementById('crop-cards-container');
        cropCardsContainer.innerHTML = '';

        const crops = await api.getCrops();
        crops.forEach(crop => {
            const cropCard = document.createElement('div');
            cropCard.className = 'crop-card';
            cropCard.setAttribute('tabindex', '0'); // Make card focusable
            cropCard.setAttribute('role', 'button'); // Indicate it's interactive
            cropCard.setAttribute('aria-label', `View details for ${crop.name}`);
            cropCard.innerHTML = `
                <h3>${translations[currentLanguage][crop.name.toLowerCase().replace(/\s/g, '_')] || crop.name}</h3>
                <p data-translate="status">Status</p>: <span class="status">${translations[currentLanguage][crop.status.toLowerCase()] || crop.status}</span></p>
                <p data-translate="stage">Stage</p>: <span>${translations[currentLanguage][crop.stage.toLowerCase().replace(/\s/g, '_')] || crop.stage}</span></p>
                <p data-translate="sowing_date">Sowing Date</p>: <span>${crop.sowingDate}</span></p>
                <p data-translate="expected_harvest">Expected Harvest</p>: <span>${crop.expectedHarvest}</span></p>
            `;
            cropCard.addEventListener('click', () => showCropDetails(crop.id));
            cropCardsContainer.appendChild(cropCard);
        });
    }

    // --- Show Crop Details Modal ---
    async function showCropDetails(cropId) {
        const crop = await api.getCropById(cropId);
        if (!crop) return;

        const cropDetailContent = document.getElementById('crop-detail-content');
        cropDetailContent.innerHTML = `
            <p><strong>${translations[currentLanguage]['crop_name']}:</strong> ${translations[currentLanguage][crop.name.toLowerCase().replace(/\s/g, '_')] || crop.name}</p>
            <p><strong>${translations[currentLanguage]['crop_type']}:</strong> ${translations[currentLanguage][crop.type.toLowerCase()] || crop.type}</p>
            <p><strong>${translations[currentLanguage]['sowing_date']}:</strong> ${crop.sowingDate}</p>
            <p><strong>${translations[currentLanguage]['expected_harvest']}:</strong> ${crop.expectedHarvest}</p>
            <p><strong>${translations[currentLanguage]['status']}:</strong> ${translations[currentLanguage][crop.status.toLowerCase()] || crop.status}</p>
            <p><strong>${translations[currentLanguage]['stage']}:</strong> ${translations[currentLanguage][crop.stage.toLowerCase().replace(/\s/g, '_')] || crop.stage}</p>
            <p><strong>${translations[currentLanguage]['location']}:</strong> ${crop.location}</p>

            <h4>${translations[currentLanguage]['history']}</h4>
            <ul>
                ${crop.history.map(item => `<li>${item.date}: ${translations[currentLanguage][item.event.toLowerCase().replace(/\s/g, '_')] || item.event}</li>`).join('')}
            </ul>

            <h4>${translations[currentLanguage]['pesticide_recommendations']}</h4>
            <ul>
                ${crop.pesticideRecommendations.length > 0 ?
                    crop.pesticideRecommendations.map(rec => `<li>${translations[currentLanguage][rec.toLowerCase().replace(/[^a-z0-9_]/g, '')] || rec}</li>`).join('') :
                    `<li>${translations[currentLanguage]['no_recommendations_yet'] || 'No specific recommendations yet.'}</li>`
                }
            </ul>

            <h4>${translations[currentLanguage]['notes']}</h4>
            <p>${translations[currentLanguage][crop.notes.toLowerCase().replace(/[^a-z0-9_]/g, '')] || crop.notes}</p>
        `;
        openModal(cropDetailModal);
    }

    // --- All Tasks Content Loading ---
    async function loadAllTasksContent() {
        const allTasksContainer = document.getElementById('all-tasks-container');
        allTasksContainer.innerHTML = '';

        const tasks = await api.getTasks();
        const crops = await api.getCrops();

        if (tasks.length === 0) {
            allTasksContainer.innerHTML = `<p>${translations[currentLanguage]['no_tasks_yet'] || 'No tasks added yet.'}</p>`;
            return;
        }

        const taskList = document.createElement('ul');
        taskList.className = 'task-list';
        taskList.setAttribute('role', 'list');

        tasks.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)).forEach(task => {
            const crop = crops.find(c => c.id === task.cropId);
            const li = document.createElement('li');
            li.className = `task-item ${task.status.toLowerCase()}`;
            li.setAttribute('role', 'listitem');
            li.innerHTML = `
                <div class="task-info">
                    <strong>${translations[currentLanguage][task.name.toLowerCase()] || task.name}</strong> for ${translations[currentLanguage][crop.name.toLowerCase().replace(/\s/g, '_')] || crop.name}
                    <p>Due: ${task.dueDate} | Priority: ${translations[currentLanguage][task.priority.toLowerCase()] || task.priority}</p>
                    <p class="task-notes">${translations[currentLanguage]['notes']}: ${translations[currentLanguage][task.notes.toLowerCase().replace(/[^a-z0-9_]/g, '')] || task.notes}</p>
                </div>
                <div class="task-actions">
                    <span class="task-status-badge ${task.status.toLowerCase()}">${translations[currentLanguage][task.status.toLowerCase()] || task.status}</span>
                    ${task.status === 'Pending' ? `<button class="mark-complete-btn" data-task-id="${task.id}" aria-label="Mark task ${task.name} as complete">${translations[currentLanguage]['mark_complete'] || 'Mark Complete'}</button>` : ''}
                </div>
            `;
            taskList.appendChild(li);
        });
        allTasksContainer.appendChild(taskList);

        // Add event listeners for mark complete buttons
        document.querySelectorAll('.mark-complete-btn').forEach(button => {
            button.addEventListener('click', async (e) => {
                const taskId = e.target.dataset.taskId;
                await api.updateTaskStatus(taskId, 'Completed');
                loadAllTasksContent(); // Reload tasks to reflect change
                loadDashboardContent(); // Update dashboard widgets
            });
        });
    }

    // --- Government Schemes Content Loading ---
    async function loadGovernmentSchemes() {
        const schemesGrid = document.getElementById('government-schemes-cards');
        const cropFilter = document.getElementById('schemes-crop-filter');
        const locationFilter = document.getElementById('schemes-location-filter');

        schemesGrid.innerHTML = '';

        const selectedCrop = cropFilter.value;
        const selectedLocation = locationFilter.value;

        const schemes = await api.getGovernmentScheemes(selectedCrop, selectedLocation);

        if (schemes.length === 0) {
            schemesGrid.innerHTML = `<p>${translations[currentLanguage]['no_schemes_found'] || 'No schemes found for your criteria.'}</p>`;
            return;
        }

        schemes.forEach(scheme => {
            const schemeCard = document.createElement('div');
            schemeCard.className = 'scheme-card';
            schemeCard.innerHTML = `
                <h4>${scheme.name}</h4>
                <p>${scheme.description}</p>
                ${scheme.link && scheme.link !== '#' ? `<a href="${scheme.link}" target="_blank" rel="noopener noreferrer">${translations[currentLanguage]['learn_more'] || 'Learn More'}</a>` : ''}
            `;
            schemesGrid.appendChild(schemeCard);
        });
    }

    // --- Weather Panel Content Loading ---
    async function loadWeatherPanel() {
        const currentWeatherEl = document.getElementById('current-weather');
        const weatherForecastEl = document.getElementById('weather-forecast');

        currentWeatherEl.textContent = translations[currentLanguage]['loading_weather'] || 'Loading current weather...';
        weatherForecastEl.innerHTML = '';

        const weatherData = await api.getWeatherForecast();

        if (weatherData) {
            currentWeatherEl.innerHTML = `
                <i class="${weatherData.current.icon}"></i>
                ${weatherData.current.temperature}, ${translations[currentLanguage][weatherData.current.condition.toLowerCase().replace(/\s/g, '_')] || weatherData.current.condition} in ${weatherData.current.location}
            `;

            weatherData.forecast.forEach(item => {
                const forecastItem = document.createElement('div');
                forecastItem.className = 'forecast-item';
                forecastItem.innerHTML = `
                    <p class="day">${translations[currentLanguage][item.day.toLowerCase().replace(/\s/g, '_')] || item.day}</p>
                    <i class="${item.icon}"></i>
                    <p class="temp">${item.temp}</p>
                    <p>${translations[currentLanguage][item.condition.toLowerCase().replace(/\s/g, '_')] || item.condition}</p>
                `;
                weatherForecastEl.appendChild(forecastItem);
            });
        } else {
            currentWeatherEl.textContent = translations[currentLanguage]['weather_not_available'] || 'Weather data not available.';
        }
    }

    // Event listeners for scheme filters (moved here from loadGovernmentSchemes for single attachment)
    const schemesCropFilter = document.getElementById('schemes-crop-filter');
    const schemesLocationFilter = document.getElementById('schemes-location-filter');
    const applySchemesFilterBtn = document.getElementById('apply-schemes-filter');

    if (schemesCropFilter) {
        schemesCropFilter.addEventListener('change', loadGovernmentSchemes);
    }
    if (applySchemesFilterBtn) {
        applySchemesFilterBtn.addEventListener('click', loadGovernmentSchemes);
    }
    if (schemesLocationFilter) {
        let schemeFilterTimeout;
        schemesLocationFilter.addEventListener('input', () => {
            clearTimeout(schemeFilterTimeout);
            schemeFilterTimeout = setTimeout(loadGovernmentSchemes, 500);
        });
    }

    // --- Chat Pop-up Functionality ---
    const chatPopup = document.getElementById('chat-popup');
    const minimizeChatBtn = document.getElementById('minimize-chat-btn');
    const closeChatBtn = document.getElementById('close-chat-btn');

    // Initially hide the chat pop-up
    chatPopup.style.display = 'none';

    minimizeChatBtn.addEventListener('click', () => {
        chatPopup.classList.toggle('minimized');
    });

    closeChatBtn.addEventListener('click', () => {
        chatPopup.style.display = 'none';
        chatPopup.classList.remove('minimized'); // Ensure it's not minimized when reopened
    });

    chatPopup.addEventListener('click', (e) => {
        if (chatPopup.classList.contains('minimized') && !e.target.closest('.chat-header-actions')) {
            chatPopup.classList.remove('minimized');
        }
    });


    // Initial load
    applyTranslations();
    navigateTo('dashboard');
});
