// DOM Elements
const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");
const welcomeScreen = document.getElementById("welcome-screen");
const newChatBtn = document.getElementById("new-chat-btn");
const chatHistory = document.getElementById("chat-history");
const sendBtn = document.getElementById("send-btn");
const sidebarToggle = document.getElementById("sidebar-toggle");
const sidebar = document.querySelector(".sidebar");
const suggestionCards = document.querySelectorAll(".suggestion-card");

// Application Variables
let conversations = [];
let currentChatId = null;
let isResponding = false;
let responseTimer = null;

// Display Message
function displayMessage(text, sender) {
    const message = document.createElement("div");
    message.classList.add("message", `${sender}-message`);

    const avatar = document.createElement("div");
    avatar.classList.add("message-avatar");

    if (sender === "user") {
        avatar.innerHTML = '<i class="fa-solid fa-user"></i>';
    } else {
        const logo = document.createElement("img");
        logo.src = "assets/images/astrix-logo.png";
        logo.alt = "Astrix AI";
        avatar.appendChild(logo);
    }

    const content = document.createElement("div");
    content.classList.add("message-content");
    content.textContent = text;

    message.appendChild(avatar);
    message.appendChild(content);
    chatBox.appendChild(message);

    chatBox.scrollTop = chatBox.scrollHeight;
}

// Generate Demo Response
function generateResponse(message) {
    const text = message.toLowerCase().trim();

    if (/\b(hello|hi|hey)\b/.test(text)) {
        return "Hello! I'm Astrix, your cosmic co-pilot. How can I help you today?";
    }

    if (text.includes("your name")) {
        return "My name is ASTRIX AI. I'm your cosmic AI assistant.";
    }

    if (text.includes("javascript")) {
        return "JavaScript is a programming language used to make websites interactive and dynamic.";
    }

    if (text.includes("html")) {
        return "HTML stands for HyperText Markup Language. It defines the structure of a webpage.";
    }

    if (text.includes("css")) {
        return "CSS stands for Cascading Style Sheets. It controls the appearance and layout of a webpage.";
    }

    if (text.includes("project ideas")) {
        return "Here are some project ideas:\n\n1. AI Chatbot\n2. Student Management System\n3. Expense Tracker\n4. Weather Application\n5. Portfolio Website";
    }

    if (text.includes("technology") || text.includes("teach me")) {
        return "Artificial Intelligence allows computer systems to perform tasks such as learning, reasoning and problem-solving.";
    }

    if (text.includes("thank")) {
        return "You're welcome! I'm always here to help.";
    }

    return "I'm currently running in demo mode. Full AI functionality will be available after model integration.";
}

// Show Typing Indicator
function showTypingIndicator() {
    const typing = document.createElement("div");
    typing.id = "typing-indicator";
    typing.classList.add("message", "bot-message");

    typing.innerHTML = `
        <div class="message-avatar">
            <img src="assets/images/astrix-logo.png" alt="Astrix AI">
        </div>
        <div class="message-content typing-dots">
            <span></span>
            <span></span>
            <span></span>
        </div>
    `;

    chatBox.appendChild(typing);
    chatBox.scrollTop = chatBox.scrollHeight;
}

// Remove Typing Indicator
function removeTypingIndicator() {
    const typing = document.getElementById("typing-indicator");

    if (typing) {
        typing.remove();
    }
}

// Create Conversation
function createConversation(message) {
    const conversation = {
        id: crypto.randomUUID(),
        title: message.length > 30 ? message.slice(0, 30) + "..." : message,
        messages: []
    };

    conversations.unshift(conversation);
    currentChatId = conversation.id;

    return conversation;
}

// Get Current Conversation
function getCurrentConversation() {
    return conversations.find(chat => chat.id === currentChatId);
}

// Save Message
function saveMessage(text, sender) {
    const conversation = getCurrentConversation();

    if (conversation) {
        conversation.messages.push({
            text: text,
            sender: sender
        });

        saveConversations();
    }
}

// Send Message
function sendMessage(message) {
    const text = message.trim();

    if (text === "" || isResponding) {
        return;
    }

    if (!getCurrentConversation()) {
        createConversation(text);
    }

    welcomeScreen.hidden = true;
    chatBox.hidden = false;

    displayMessage(text, "user");
    saveMessage(text, "user");

    userInput.value = "";
    resizeTextarea();

    isResponding = true;
    sendBtn.disabled = true;

    showTypingIndicator();
    renderChatHistory();

    responseTimer = setTimeout(() => {
        removeTypingIndicator();

        const response = generateResponse(text);

        displayMessage(response, "bot");
        saveMessage(response, "bot");

        isResponding = false;
        sendBtn.disabled = false;
        responseTimer = null;

        userInput.focus();
    }, 1200);
}

// Form Submission
chatForm.addEventListener("submit", function(event) {
    event.preventDefault();
    sendMessage(userInput.value);
});

// Keyboard Events
userInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        sendMessage(userInput.value);
    }
});

// Resize Textarea
function resizeTextarea() {
    userInput.style.height = "auto";
    userInput.style.height = Math.min(userInput.scrollHeight, 150) + "px";
}

// Input Event
userInput.addEventListener("input", resizeTextarea);

// Suggestion Cards
suggestionCards.forEach(function(card) {
    card.addEventListener("click", function() {
        const prompt = card.dataset.prompt;

        if (prompt) {
            sendMessage(prompt);
        }
    });
});

// Save Conversations
function saveConversations() {
    try {
        localStorage.setItem("astrix-conversations", JSON.stringify(conversations));
    } catch (error) {
        console.error("Unable to save conversations:", error);
    }
}

// Load Conversations
function loadConversations() {
    try {
        const savedChats = localStorage.getItem("astrix-conversations");

        if (savedChats) {
            const data = JSON.parse(savedChats);
            conversations = Array.isArray(data) ? data : [];
        }
    } catch (error) {
        conversations = [];
        console.error("Unable to load conversations:", error);
    }

    renderChatHistory();
}

// Render Chat History
function renderChatHistory() {
    chatHistory.innerHTML = "";

    conversations.forEach(function(conversation) {
        const item = document.createElement("li");

        item.textContent = conversation.title;
        item.tabIndex = 0;
        item.setAttribute("role", "button");

        if (conversation.id === currentChatId) {
            item.classList.add("active");
        }

        item.addEventListener("click", function() {
            openConversation(conversation.id);
        });

        item.addEventListener("keydown", function(event) {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openConversation(conversation.id);
            }
        });

        chatHistory.appendChild(item);
    });
}

// Cancel Pending Response
function cancelPendingResponse() {
    clearTimeout(responseTimer);
    responseTimer = null;

    removeTypingIndicator();

    isResponding = false;
    sendBtn.disabled = false;
}

// Open Conversation
function openConversation(id) {
    const conversation = conversations.find(chat => chat.id === id);

    if (!conversation) {
        return;
    }

    cancelPendingResponse();

    currentChatId = id;
    chatBox.innerHTML = "";

    welcomeScreen.hidden = true;
    chatBox.hidden = false;

    conversation.messages.forEach(function(message) {
        displayMessage(message.text, message.sender);
    });

    userInput.value = "";
    resizeTextarea();

    renderChatHistory();
    sidebar.classList.remove("active");
    sidebarToggle.setAttribute("aria-expanded", "false");
}

// Start New Chat
function startNewChat() {
    cancelPendingResponse();

    currentChatId = null;

    chatBox.innerHTML = "";
    chatBox.hidden = true;
    welcomeScreen.hidden = false;

    userInput.value = "";
    resizeTextarea();

    sidebar.classList.remove("active");
    sidebarToggle.setAttribute("aria-expanded", "false");

    renderChatHistory();

    userInput.focus();
}

// New Chat Button
newChatBtn.addEventListener("click", startNewChat);

// Mobile Sidebar Toggle
sidebarToggle.setAttribute("aria-expanded", "false");

sidebarToggle.addEventListener("click", function() {
    const isOpen = sidebar.classList.toggle("active");
    sidebarToggle.setAttribute("aria-expanded", String(isOpen));
});

// Close Sidebar Outside
document.addEventListener("click", function(event) {
    if (
        window.innerWidth <= 768 &&
        !sidebar.contains(event.target) &&
        !sidebarToggle.contains(event.target)
    ) {
        sidebar.classList.remove("active");
        sidebarToggle.setAttribute("aria-expanded", "false");
    }
});

// Close Sidebar Using Escape
document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        sidebar.classList.remove("active");
        sidebarToggle.setAttribute("aria-expanded", "false");
    }
});