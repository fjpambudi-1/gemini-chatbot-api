document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');

    // Handles form submission
    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const userMessage = userInput.value.trim();
        if (!userMessage) return;

        // 1. Add user's message
        appendMessage('user', userMessage);
        userInput.value = '';

        // 2. Show loading animation in a bot message
        const botMessageElement = appendMessage('bot', '');
        botMessageElement.querySelector('p').innerHTML = '<div class="loader"></div>';

        try {
            // 3. Send message to the server
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    conversation: [{ role: 'user', text: userMessage }],
                }),
            });

            if (!response.ok) throw new Error(`Server error: ${response.status}`);

            const data = await response.json();
            const p = botMessageElement.querySelector('p');

            // 4. Replace loader with the bot's response
            if (data && data.result) {
                p.textContent = data.result;
            } else {
                p.textContent = 'Sorry, no response received.';
            }
        } catch (error) {
            console.error('Failed to fetch from API:', error);
            // Or replace loader with an error message
            const p = botMessageElement.querySelector('p');
            p.textContent = 'Failed to get response from server.';
        }
    });

    /**
     * Creates and appends a new message to the chat box.
     * @param {string} sender - 'user' or 'bot'
     * @param {string} text - The message content
     * @returns {HTMLElement} The message element itself (not the wrapper)
     */
    function appendMessage(sender, text) {
        // Create a wrapper for flexbox alignment
        const messageWrapper = document.createElement('div');
        messageWrapper.classList.add('message-wrapper', `${sender}-wrapper`);

        // Create the message bubble
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', `${sender}-message`);

        const p = document.createElement('p');
        p.textContent = text;
        
        messageDiv.appendChild(p);
        messageWrapper.appendChild(messageDiv);
        chatBox.appendChild(messageWrapper);

        // Scroll to the bottom
        chatBox.scrollTop = chatBox.scrollHeight;

        // Return the message bubble element to allow modification (e.g., for loader)
        return messageDiv;
    }
});
