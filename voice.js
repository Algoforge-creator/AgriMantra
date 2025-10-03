// **IMPORTANT: Replace 'YOUR_CHATGPT_API_KEY' with your actual OpenAI API Key**
const OPENAI_API_KEY_VOICE = 'YOUR_CHATGPT_API_KEY'; 
// You can get your API key from https://platform.openai.com/account/api-keys

document.addEventListener('DOMContentLoaded', () => {
    const startVoiceBtn = document.getElementById('start-voice-btn');
    const voiceOutput = document.getElementById('voice-output');
    const voiceStatus = document.getElementById('voice-status');

    let recognition;
    let isListening = false;

    // Map language codes to SpeechRecognition locales
    const localeMap = {
        en: 'en-US',
        ml: 'ml-IN', // Malayalam (India)
        te: 'te-IN', // Telugu (India)
        ta: 'ta-IN',  // Tamil (India)
        hi: 'hi-IN', // Hindi (India)
        mr: 'mr-IN'  // Marathi (India)
    };

    function initializeSpeechRecognition() {
        if (!('webkitSpeechRecognition' in window)) {
            voiceStatus.textContent = translations[currentLanguage]['speech_not_supported'] || "Speech recognition not supported in this browser.";
            startVoiceBtn.disabled = true;
            return;
        }

        recognition = new webkitSpeechRecognition();
        recognition.continuous = false; // Listen for a single utterance
        recognition.interimResults = false; // Only return final results
        recognition.lang = localeMap[currentLanguage] || 'en-US'; // Set language based on switcher

        recognition.onstart = () => {
            isListening = true;
            voiceStatus.textContent = translations[currentLanguage]['listening'] || "Listening...";
            startVoiceBtn.classList.add('active');
            startVoiceBtn.innerHTML = '<i class="fas fa-microphone-alt"></i> Stop Listening';
            voiceOutput.textContent = '';
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            voiceOutput.textContent = transcript;
            processVoiceCommand(transcript);
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            voiceStatus.textContent = `${translations[currentLanguage]['error'] || 'Error'}: ${event.error}`;
            isListening = false;
            startVoiceBtn.classList.remove('active');
            startVoiceBtn.innerHTML = '<i class="fas fa-microphone"></i> Speak';
        };

        recognition.onend = () => {
            isListening = false;
            voiceStatus.textContent = translations[currentLanguage]['click_mic_to_speak'] || "Click the microphone to start speaking.";
            startVoiceBtn.classList.remove('active');
            startVoiceBtn.innerHTML = '<i class="fas fa-microphone"></i> Speak';
        };
    }

    // Initialize on load
    initializeSpeechRecognition();

    // Re-initialize recognition when language changes
    document.getElementById('language-switcher').addEventListener('change', () => {
        currentLanguage = document.getElementById('language-switcher').value;
        initializeSpeechRecognition(); // Re-create recognition object with new language
    });

    startVoiceBtn.addEventListener('click', () => {
        if (isListening) {
            recognition.stop();
        } else {
            recognition.start();
        }
    });

    // Function to send message to OpenAI API for voice assistant
    async function getOpenAIResponseForVoice(userMessage) {
        if (!OPENAI_API_KEY_VOICE || OPENAI_API_KEY_VOICE === 'YOUR_CHATGPT_API_KEY') {
            console.error("OpenAI API Key for Voice is not set. Please replace 'YOUR_CHATGPT_API_KEY' in voice.js.");
            return translations[currentLanguage]['error'] + ": OpenAI API Key is missing. Please configure it.";
        }

        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${OPENAI_API_KEY_VOICE}`
                },
                body: JSON.stringify({
                    model: "gpt-3.5-turbo", // Or "gpt-4" if you have access
                    messages: [
                        { role: "system", content: "You are AgriMantra, a helpful AI voice assistant for farmers. Provide concise and relevant advice on crops, tasks, weather, and government schemes. Keep responses farmer-friendly and encouraging. Speak clearly and naturally." },
                        { role: "user", content: userMessage }
                    ],
                    max_tokens: 150,
                    temperature: 0.7,
                })
            });

            const data = await response.json();
            if (data.choices && data.choices.length > 0) {
                return data.choices[0].message.content.trim();
            } else if (data.error) {
                console.error("OpenAI API Error:", data.error);
                return translations[currentLanguage]['error'] + `: ${data.error.message}`;
            }
            return translations[currentLanguage]['default_voice_response'];

        } catch (error) {
            console.error('Error communicating with OpenAI API:', error);
            return translations[currentLanguage]['error'] + ": Could not connect to the AI assistant. Please try again later.";
        }
    }

    // --- Voice Command Processing (similar to chat, but can trigger actions) ---
    async function processVoiceCommand(command) {
        const lowerCaseCommand = command.toLowerCase();
        let responseText = translations[currentLanguage]['default_voice_response'] || "I'm not sure how to respond to that.";

        // Example: Triggering actions or providing specific info
        if (lowerCaseCommand.includes(translations[currentLanguage]['crop_status'].toLowerCase())) {
            responseText = translations[currentLanguage]['which_crop_status'] || "Which crop's status would you like to know?";
        } else if (lowerCaseCommand.includes(translations[currentLanguage]['paddy'].toLowerCase()) && lowerCaseCommand.includes(translations[currentLanguage]['status'].toLowerCase())) {
            const crop = await api.getCropById('crop-1'); // Assuming 'crop-1' is paddy
            if (crop) {
                responseText = `${translations[currentLanguage]['paddy']} ${translations[currentLanguage]['status']} is ${translations[currentLanguage][crop.status.toLowerCase()]} and ${translations[currentLanguage]['stage']} is ${translations[currentLanguage][crop.stage.toLowerCase().replace(/\s/g, '_')]}.`;
            } else {
                responseText = translations[currentLanguage]['paddy_not_found'] || "Paddy crop not found in your records.";
            }
        } else if (lowerCaseCommand.includes(translations[currentLanguage]['tasks'].toLowerCase())) {
            responseText = translations[currentLanguage]['upcoming_tasks_voice'] || "You have several upcoming tasks. Would you like me to list them?";
        } else if (lowerCaseCommand.includes(translations[currentLanguage]['add_crop'].toLowerCase())) {
            // Simulate opening the add crop modal
            document.getElementById('add-crop-btn').click();
            responseText = translations[currentLanguage]['opening_add_crop_modal'] || "Opening the 'Add New Crop' form for you.";
        } else if (lowerCaseCommand.includes(translations[currentLanguage]['weather'].toLowerCase())) {
            const weatherData = await api.getWeatherForecast();
            if (weatherData) {
                responseText = `${translations[currentLanguage]['current_weather_is'] || 'Current weather is'} ${weatherData.current.temperature}, ${weatherData.current.condition} in ${weatherData.current.location}. ${translations[currentLanguage]['forecast_tomorrow_is'] || 'Tomorrow it will be'} ${weatherData.forecast[1].temperature}, ${weatherData.forecast[1].condition}.`;
            } else {
                responseText = translations[currentLanguage]['weather_not_available'] || "I'm sorry, I don't have real-time weather data. Please check a local weather app for that.";
            }
        } else if (lowerCaseCommand.includes(translations[currentLanguage]['government_schemes'].toLowerCase())) {
            responseText = translations[currentLanguage]['schemes_info'] || "I can provide information on government schemes. Do you have a specific crop or location in mind?";
        } else {
            // If no specific local command, send to OpenAI
            responseText = await getOpenAIResponseForVoice(command);
        }

        speakResponse(responseText);
    }

    // --- Text-to-Speech (TTS) for Voice Assistant Responses ---
    function speakResponse(text) {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = localeMap[currentLanguage] || 'en-US';
            utterance.rate = 1; // Speed of speech
            utterance.pitch = 1; // Pitch of speech
            speechSynthesis.speak(utterance);
        } else {
            console.warn("Text-to-speech not supported in this browser.");
            voiceStatus.textContent = translations[currentLanguage]['tts_not_supported'] || "Text-to-speech not supported.";
        }
    }
});
