document.addEventListener('DOMContentLoaded', () => {
    const chatBox = document.getElementById('chat-box');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    
    // Your Render Backend URL
    const API_URL = "https://agi-ai-project.onrender.com/chat";

    function addMessage(text, sender) {
        const msgDiv = document.createElement('div');
        const isUser = sender === 'user';
        msgDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
        msgDiv.innerHTML = `<div class="avatar">${isUser ? '[USR]' : '[AI]'}</div><div class="content">${text}</div>`;
        chatBox.appendChild(msgDiv);
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    async function handleSend() {
        const text = userInput.value.trim();
        if (!text) return;

        userInput.value = '';
        sendBtn.disabled = true;
        sendBtn.innerText = "...";
        addMessage(text, 'user');

        try {
            // Loading Bubble
            const loadId = 'load-' + Date.now();
            const loader = document.createElement('div');
            loader.id = loadId;
            loader.className = 'message bot-message';
            loader.innerHTML = `<div class="avatar">[AI]</div><div class="content">Processing...</div>`;
            chatBox.appendChild(loader);
            chatBox.scrollTop = chatBox.scrollHeight;

            // Fetch from Backend
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_input: text })
            });

            // Remove Loader
            document.getElementById(loadId).remove();

            if (!response.ok) throw new Error("Backend Error");
            
            const data = await response.json();
            addMessage(data.answer, 'bot');

        } catch (error) {
            console.error(error);
            // Cleanup loader if needed
            const loaders = document.querySelectorAll(".message.bot-message");
            loaders.forEach(el => { if(el.innerText === "Processing...") el.remove(); });
            
            addMessage(`Error: ${error.message}. (Wait 1 min if backend is sleeping)`, 'bot');
        } finally {
            sendBtn.disabled = false;
            sendBtn.innerText = "EXECUTE";
            userInput.focus();
        }
    }

    sendBtn.addEventListener('click', handleSend);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSend();
    });
});
