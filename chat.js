// **IMPORTANT: Replace 'YOUR_CHATGPT_API_KEY' with your actual OpenAI API Key**
const OPENAI_API_KEY = 'YOUR_CHATGPT_API_KEY'; 
// You can get your API key from https://platform.openai.com/account/api-keys

document.addEventListener('DOMContentLoaded', () => {
    const chatMessages = document.getElementById('chat-messages');
    const chatInput = document.getElementById('chat-input');
    const sendChatBtn = document.getElementById('send-chat-btn');

    // Function to send message to OpenAI API
    async function getOpenAIResponse(userMessage) {
        if (!OPENAI_API_KEY || OPENAI_API_KEY === 'YOUR_CHATGPT_API_KEY') {
            console.error("OpenAI API Key is not set. Please replace 'YOUR_CHATGPT_API_KEY' in chat.js.");
            return translations[currentLanguage]['error'] + ": OpenAI API Key is missing. Please configure it.";
        }

        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${OPENAI_API_KEY}`
                },
                body: JSON.stringify({
                    model: "gpt-3.5-turbo", // Or "gpt-4" if you have access
                    messages: [
                        { role: "system", content: "You are AgriMantra, a helpful AI assistant for farmers. Provide concise and relevant advice on crops, tasks, weather, and government schemes. Keep responses farmer-friendly and encouraging." },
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
            return translations[currentLanguage]['default_chat_response'];

        } catch (error) {
            console.error('Error communicating with OpenAI API:', error);
            return translations[currentLanguage]['error'] + ": Could not connect to the AI assistant. Please try again later.";
        }
    }

    // Fallback/Enhanced local response logic (can be combined with OpenAI)
    async function getAgriMantraLocalResponse(userMessage) {
        const lowerCaseMessage = userMessage.toLowerCase();
        let response = translations[currentLanguage]['default_chat_response'] || "I'm not sure I understand. Can you rephrase your question or ask about crops, tasks, or general farming advice?";

        // Simulate more intelligent responses based on keywords and context
        if (lowerCaseMessage.includes(translations[currentLanguage]['hello'].toLowerCase()) || lowerCaseMessage.includes(translations[currentLanguage]['hi'].toLowerCase())) {
            response = translations[currentLanguage]['hello_chat_response'] || "Hello! How can I assist you with your farming today?";
        } else if (lowerCaseMessage.includes(translations[currentLanguage]['crop_status'].toLowerCase())) {
            response = translations[currentLanguage]['which_crop_status'] || "Which crop are you interested in? I can tell you about its current status.";
        } else if (lowerCaseMessage.includes(translations[currentLanguage]['paddy'].toLowerCase()) && lowerCaseMessage.includes(translations[currentLanguage]['status'].toLowerCase())) {
            const crop = await api.getCropById('crop-1'); // Assuming 'crop-1' is paddy
            if (crop) {
                response = `${translations[currentLanguage]['paddy']} ${translations[currentLanguage]['status']} is ${translations[currentLanguage][crop.status.toLowerCase()]} and ${translations[currentLanguage]['stage']} is ${translations[currentLanguage][crop.stage.toLowerCase().replace(/\s/g, '_')]}.`;
            } else {
                response = translations[currentLanguage]['paddy_not_found'] || "Paddy crop not found in your records.";
            }
        } else if (lowerCaseMessage.includes(translations[currentLanguage]['tomato'].toLowerCase()) && lowerCaseMessage.includes(translations[currentLanguage]['status'].toLowerCase())) {
            const crop = await api.getCropById('crop-2'); // Assuming 'crop-2' is tomato
            if (crop) {
                response = `${translations[currentLanguage]['tomato']} ${translations[currentLanguage]['status']} is ${translations[currentLanguage][crop.status.toLowerCase()]} and ${translations[currentLanguage]['stage']} is ${translations[currentLanguage][crop.stage.toLowerCase().replace(/\s/g, '_')]}.`;
            } else {
                response = translations[currentLanguage]['tomato_not_found'] || "Tomato crop not found in your records.";
            }
        } else if (lowerCaseMessage.includes(translations[currentLanguage]['tasks'].toLowerCase())) {
            response = translations[currentLanguage]['upcoming_tasks_chat'] || "I can list your upcoming tasks. Would you like to see tasks for a specific crop or all pending tasks?";
        } else if (lowerCaseMessage.includes(translations[currentLanguage]['irrigation'].toLowerCase())) {
            response = translations[currentLanguage]['irrigation_advice'] || "Irrigation is crucial. What crop are you asking about, and what stage is it in?";
        } else if (lowerCaseMessage.includes(translations[currentLanguage]['pesticide'].toLowerCase())) {
            response = translations[currentLanguage]['pesticide_advice'] || "Pesticide recommendations depend on the crop and the specific pest. Please tell me more.";
        } else if (lowerCaseMessage.includes(translations[currentLanguage]['weather'].toLowerCase())) {
            const weatherData = await api.getWeatherForecast();
            if (weatherData) {
                response = `${translations[currentLanguage]['current_weather_is'] || 'Current weather is'} ${weatherData.current.temperature}, ${weatherData.current.condition} in ${weatherData.current.location}. ${translations[currentLanguage]['forecast_tomorrow_is'] || 'Tomorrow it will be'} ${weatherData.forecast[1].temperature}, ${weatherData.forecast[1].condition}.`;
            } else {
                response = translations[currentLanguage]['weather_not_available'] || "I'm sorry, I don't have real-time weather data. Please check a local weather app for that.";
            }
        } else if (lowerCaseMessage.includes(translations[currentLanguage]['thank_you'].toLowerCase())) {
            response = translations[currentLanguage]['you_are_welcome'] || "You're welcome! Happy farming!";
        } else if (lowerCaseMessage.includes(translations[currentLanguage]['bye'].toLowerCase())) {
            response = translations[currentLanguage]['goodbye_message'] || "Goodbye! Have a productive day!";
        } else if (lowerCaseMessage.includes(translations[currentLanguage]['government_schemes'].toLowerCase())) {
            response = translations[currentLanguage]['schemes_info'] || "I can provide information on government schemes. Do you have a specific crop or location in mind?";
        }

        return new Promise(resolve => setTimeout(() => resolve(response), 500 + Math.random() * 500)); // Simulate AI thinking time
    }


    function addMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${sender}`;
        messageDiv.setAttribute('role', 'status'); // Announce new messages to screen readers
        messageDiv.setAttribute('aria-live', 'polite');

        const bubble = document.createElement('div');
        bubble.className = 'chat-bubble';
        bubble.textContent = text;

        messageDiv.appendChild(bubble);
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight; // Auto-scroll to bottom
    }

    sendChatBtn.addEventListener('click', async () => {
        const userMessage = chatInput.value.trim();
        if (userMessage) {
            addMessage(userMessage, 'user');
            chatInput.value = '';

            // First, try to get a response from the local logic
            let agrimantraResponse = await getAgriMantraLocalResponse(userMessage);

            // If local logic provides a generic response, then query OpenAI
            if (agrimantraResponse === (translations[currentLanguage]['default_chat_response'] || "I'm not sure I understand. Can you rephrase your question or ask about crops, tasks, or general farming advice?")) {
                agrimantraResponse = await getOpenAIResponse(userMessage);
            }
            
            addMessage(agrimantraResponse, 'agrimantra');
        }
    });

    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendChatBtn.click();
        }
    });

    // Initial welcome message
    addMessage(translations[currentLanguage]['hello_chat_response'] || "Hello! How can I assist you with your farming today?", 'agrimantra');
});
