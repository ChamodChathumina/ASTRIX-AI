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

// Advanced DOM Elements
const attachBtn = document.getElementById("attach-btn");
const fileInput = document.getElementById("file-input");
const attachmentPreview = document.getElementById("attachment-preview");
const voiceBtn = document.getElementById("voice-btn");
const reasoningBtn = document.getElementById("reasoning-btn");

// Settings Elements
const settingsBtn = document.getElementById("settings-btn");
const settingsModal = document.getElementById("settings-modal");
const closeSettingsBtn = document.getElementById("close-settings-btn");
const saveSettingsBtn = document.getElementById("save-settings-btn");
const themeSelect = document.getElementById("theme-select");
const animationToggle = document.getElementById("animation-toggle");
const languageSelect = document.getElementById("language-select");
const clearHistoryBtn = document.getElementById("clear-history-btn");

// Additional Navigation Elements
const helpBtn = document.getElementById("help-btn");
const exploreBtn = document.getElementById("explore-btn");
const profileBtn = document.getElementById("profile-btn");
const menuBtn = document.getElementById("menu-btn");
const modelSelector = document.querySelector(".model-selector");

// Toast Elements
const toast = document.getElementById("toast");
const toastIcon = document.getElementById("toast-icon");
const toastMessage = document.getElementById("toast-message");

// Application Variables
let conversations = [];
let currentChatId = null;
let isResponding = false;
let responseTimer = null;

// Advanced Application Variables
let selectedFiles = [];
let recognition = null;
let isListening = false;
let voiceStarting = false;
let ignoreVoiceResult = false;
let reasoningEnabled = false;
let toastTimer = null;

// Default Settings
let settings = {
    theme: "dark",
    animations: true,
    language: "en-US"
};

// Show Toast Notification
function showToast(message, type = "success") {
    clearTimeout(toastTimer);

    toastMessage.textContent = message;
    toast.classList.toggle("error", type === "error");

    toastIcon.className = type === "error"
        ? "fa-solid fa-circle-exclamation"
        : "fa-solid fa-circle-check";

    toast.hidden = false;

    toastTimer = setTimeout(function() {
        toast.hidden = true;
    }, 3000);
}

// Copy Response
async function copyResponse(text) {
    try {
        await navigator.clipboard.writeText(text);
        showToast("Response copied successfully!");
    } catch (error) {
        console.error("Clipboard error:", error);
        showToast("Unable to copy response.", "error");
    }
}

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

    const messageBody = document.createElement("div");
    messageBody.className = "message-body";

    const content = document.createElement("div");
    content.classList.add("message-content");
    content.textContent = text;

    messageBody.appendChild(content);

    // Add Copy Button to Bot Responses
    if (sender === "bot") {
        const actions = document.createElement("div");
        actions.className = "message-actions";

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "copy-btn";
        copyBtn.title = "Copy response";
        copyBtn.setAttribute("aria-label", "Copy response");
        copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i>';

        copyBtn.addEventListener("click", function() {
            copyResponse(text);
        });

        actions.appendChild(copyBtn);
        messageBody.appendChild(actions);
    }

    message.appendChild(avatar);
    message.appendChild(messageBody);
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
    removeTypingIndicator();

    const typing = document.createElement("div");
    typing.id = "typing-indicator";
    typing.classList.add("message", "bot-message");
    typing.setAttribute("aria-label", "Astrix is responding");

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

    if (isResponding) {
        return;
    }

    if (text === "" && selectedFiles.length === 0) {
        return;
    }

    stopVoiceInput();

    let messageText = text;
    const hasAttachments = selectedFiles.length > 0;

    // Add Attachment Details to Message
    if (hasAttachments) {
        const fileNames = selectedFiles.map(function(file) {
            return file.name + " (" + formatFileSize(file.size) + ")";
        });

        const attachmentText = "Attached files:\n" + fileNames.join("\n");

        messageText = text
            ? text + "\n\n" + attachmentText
            : attachmentText;
    }

    // Create a New Conversation if Required
    if (!getCurrentConversation()) {
        createConversation(text || selectedFiles[0].name);
    }

    welcomeScreen.hidden = true;
    chatBox.hidden = false;

    displayMessage(messageText, "user");
    saveMessage(messageText, "user");

    userInput.value = "";
    resizeTextarea();
    clearAttachments();

    isResponding = true;
    sendBtn.disabled = true;

    showTypingIndicator();
    renderChatHistory();

    // Simulated Reasoning Delay
    const responseDelay = reasoningEnabled ? 2500 : 1200;
    const responseChatId = currentChatId;

    responseTimer = setTimeout(function() {
        if (currentChatId !== responseChatId) {
            cancelPendingResponse();
            return;
        }

        removeTypingIndicator();

        let response;

        if (hasAttachments) {
            response = "Your attachment details have been received locally. File content analysis will be available after AI integration.";
        } else {
            response = generateResponse(text);
        }

        displayMessage(response, "bot");
        saveMessage(response, "bot");

        isResponding = false;
        sendBtn.disabled = false;
        responseTimer = null;

        if (!settingsModal.open) {
            userInput.focus();
        }
    }, responseDelay);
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
        return true;
    } catch (error) {
        console.error("Unable to save conversations:", error);
        showToast("Unable to save chat history.", "error");
        return false;
    }
}

// Load Conversations
function loadConversations() {
    try {
        const savedChats = localStorage.getItem("astrix-conversations");

        if (savedChats) {
            const data = JSON.parse(savedChats);

            conversations = Array.isArray(data)
                ? data.filter(function(chat) {
                    return chat &&
                        typeof chat.id === "string" &&
                        typeof chat.title === "string" &&
                        Array.isArray(chat.messages);
                })
                : [];
        }
    } catch (error) {
        conversations = [];
        console.error("Unable to load conversations:", error);
    }

    renderChatHistory();
}

// Render Chat History
function renderChatHistory() {
    chatHistory.replaceChildren();

    conversations.forEach(function(conversation) {
        const item = document.createElement("li");

        if (conversation.id === currentChatId) {
            item.classList.add("active");
        }

        // Conversation Title
        const title = document.createElement("button");
        title.type = "button";
        title.className = "history-title";
        title.textContent = conversation.title;
        title.title = conversation.title;

        title.addEventListener("click", function() {
            openConversation(conversation.id);
        });

        // Delete Conversation Button
        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "delete-chat-btn";
        deleteBtn.title = "Delete conversation";
        deleteBtn.setAttribute("aria-label", "Delete " + conversation.title);
        deleteBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';

        deleteBtn.addEventListener("click", function(event) {
            event.stopPropagation();
            deleteConversation(conversation.id);
        });

        item.appendChild(title);
        item.appendChild(deleteBtn);
        chatHistory.appendChild(item);
    });
}

// Delete Conversation
function deleteConversation(id) {
    const confirmed = confirm("Are you sure you want to delete this conversation?");

    if (!confirmed) {
        return;
    }

    const previousConversations = conversations;

    conversations = conversations.filter(function(chat) {
        return chat.id !== id;
    });

    if (!saveConversations()) {
        conversations = previousConversations;
        return;
    }

    if (currentChatId === id) {
        startNewChat();
    }

    renderChatHistory();
    showToast("Conversation deleted successfully!");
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

    if (currentChatId === id) {
        closeSidebar();
        return;
    }

    cancelPendingResponse();
    stopVoiceInput();
    clearAttachments();

    currentChatId = id;
    chatBox.replaceChildren();

    welcomeScreen.hidden = true;
    chatBox.hidden = false;

    conversation.messages.forEach(function(message) {
        if (typeof message.text === "string" &&
            (message.sender === "user" || message.sender === "bot")) {
            displayMessage(message.text, message.sender);
        }
    });

    userInput.value = "";
    resizeTextarea();

    renderChatHistory();
    closeSidebar();
}

// Start New Chat
function startNewChat() {
    cancelPendingResponse();
    stopVoiceInput();
    clearAttachments();

    currentChatId = null;

    chatBox.replaceChildren();
    chatBox.hidden = true;
    welcomeScreen.hidden = false;

    userInput.value = "";
    resizeTextarea();

    closeSidebar();
    renderChatHistory();

    if (!settingsModal.open) {
        userInput.focus();
    }
}

// New Chat Button
newChatBtn.addEventListener("click", startNewChat);

// Close Sidebar
function closeSidebar() {
    sidebar.classList.remove("active");
    sidebarToggle.setAttribute("aria-expanded", "false");
}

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
        closeSidebar();
    }
});

// Close Sidebar Using Escape
document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        closeSidebar();
    }
});

// Open File Picker
attachBtn.addEventListener("click", function() {
    fileInput.click();
});

// Select and Validate Files
fileInput.addEventListener("change", function() {
    const files = Array.from(fileInput.files);

    const allowedExtensions = [
        "txt",
        "pdf",
        "docx",
        "csv",
        "json",
        "png",
        "jpg",
        "jpeg",
        "webp"
    ];

    const maxSize = 10 * 1024 * 1024;
    const maxFiles = 5;

    files.forEach(function(file) {
        const extension = file.name.split(".").pop().toLowerCase();

        if (!allowedExtensions.includes(extension)) {
            showToast("Unsupported file type: " + file.name, "error");
            return;
        }

        if (file.size > maxSize) {
            showToast("Maximum file size is 10 MB.", "error");
            return;
        }

        const duplicate = selectedFiles.some(function(item) {
            return item.name === file.name &&
                item.size === file.size &&
                item.lastModified === file.lastModified;
        });

        if (duplicate) {
            showToast("This file is already attached.", "error");
            return;
        }

        if (selectedFiles.length >= maxFiles) {
            showToast("You can attach up to 5 files.", "error");
            return;
        }

        selectedFiles.push(file);
    });

    renderAttachments();
    fileInput.value = "";
});

// Format File Size
function formatFileSize(bytes) {
    if (bytes < 1024) {
        return bytes + " B";
    }

    if (bytes < 1024 * 1024) {
        return (bytes / 1024).toFixed(1) + " KB";
    }

    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

// Render Attachments
function renderAttachments() {
    attachmentPreview.replaceChildren();
    attachmentPreview.hidden = selectedFiles.length === 0;

    selectedFiles.forEach(function(file, index) {
        const item = document.createElement("div");
        item.className = "attachment-item";

        const icon = document.createElement("i");

        if (file.type.startsWith("image/")) {
            icon.className = "fa-solid fa-file-image";
        } else if (file.name.toLowerCase().endsWith(".pdf")) {
            icon.className = "fa-solid fa-file-pdf";
        } else if (file.name.toLowerCase().endsWith(".docx")) {
            icon.className = "fa-solid fa-file-word";
        } else {
            icon.className = "fa-solid fa-file-lines";
        }

        const info = document.createElement("div");
        info.className = "attachment-info";

        const name = document.createElement("h4");
        name.textContent = file.name;
        name.title = file.name;

        const size = document.createElement("p");
        size.textContent = formatFileSize(file.size);

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "remove-attachment";
        removeBtn.title = "Remove attachment";
        removeBtn.setAttribute("aria-label", "Remove " + file.name);
        removeBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';

        removeBtn.addEventListener("click", function() {
            selectedFiles.splice(index, 1);
            renderAttachments();
        });

        info.appendChild(name);
        info.appendChild(size);

        item.appendChild(icon);
        item.appendChild(info);
        item.appendChild(removeBtn);

        attachmentPreview.appendChild(item);
    });
}

// Clear Attachments
function clearAttachments() {
    selectedFiles = [];
    fileInput.value = "";
    renderAttachments();
}

// Initialize Voice Recognition
function initializeVoiceRecognition() {
    const SpeechRecognition = window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        voiceBtn.addEventListener("click", function() {
            showToast("Voice input is not supported by this browser.", "error");
        });

        return;
    }

    recognition = new SpeechRecognition();

    recognition.lang = settings.language;
    recognition.continuous = false;
    recognition.interimResults = false;

    // Voice Recognition Started
    recognition.onstart = function() {
        voiceStarting = false;
        isListening = true;

        if (ignoreVoiceResult) {
            recognition.abort();
            return;
        }

        voiceBtn.classList.add("active");
        voiceBtn.setAttribute("aria-pressed", "true");
        voiceBtn.title = "Stop voice input";

        showToast("Listening...");
    };

    // Voice Recognition Result
    recognition.onresult = function(event) {
        if (ignoreVoiceResult) {
            return;
        }

        const transcript = event.results[0][0].transcript;

        userInput.value = userInput.value
            ? userInput.value + " " + transcript
            : transcript;

        resizeTextarea();

        if (!settingsModal.open) {
            userInput.focus();
        }
    };

    // Voice Recognition Error
    recognition.onerror = function(event) {
        if (event.error === "aborted") {
            return;
        }

        if (event.error === "not-allowed") {
            showToast("Microphone permission denied.", "error");
        } else if (event.error === "no-speech") {
            showToast("No speech detected. Please try again.", "error");
        } else {
            showToast("Voice input error: " + event.error, "error");
        }
    };

    // Voice Recognition Ended
    recognition.onend = function() {
        isListening = false;
        voiceStarting = false;

        voiceBtn.classList.remove("active");
        voiceBtn.setAttribute("aria-pressed", "false");
        voiceBtn.title = "Voice input";
    };

    // Voice Button
    voiceBtn.addEventListener("click", function() {
        if (voiceStarting) {
            return;
        }

        if (isListening) {
            recognition.stop();
            return;
        }

        recognition.lang = settings.language;
        ignoreVoiceResult = false;

        try {
            voiceStarting = true;
            recognition.start();
        } catch (error) {
            voiceStarting = false;
            console.error("Voice recognition error:", error);
            showToast("Unable to start voice input.", "error");
        }
    });
}

// Stop Voice Input
function stopVoiceInput() {
    ignoreVoiceResult = true;

    if (recognition && (isListening || voiceStarting)) {
        try {
            recognition.abort();
        } catch (error) {
            console.error("Unable to stop voice input:", error);
        }
    }

    voiceBtn.classList.remove("active");
    voiceBtn.setAttribute("aria-pressed", "false");
    voiceBtn.title = "Voice input";
}

// Reasoning Mode
reasoningBtn.addEventListener("click", function() {
    reasoningEnabled = !reasoningEnabled;

    reasoningBtn.classList.toggle("active", reasoningEnabled);
    reasoningBtn.setAttribute("aria-pressed", String(reasoningEnabled));

    if (reasoningEnabled) {
        showToast("Demo reasoning mode enabled.");
    } else {
        showToast("Demo reasoning mode disabled.");
    }
});

// Open Settings
function openSettings() {
    if (settingsModal.open) {
        return;
    }

    stopVoiceInput();
    closeSidebar();

    themeSelect.value = settings.theme;
    animationToggle.checked = settings.animations;
    languageSelect.value = settings.language;

    settingsModal.showModal();
}

// Settings Button
settingsBtn.addEventListener("click", openSettings);

// Close Settings
closeSettingsBtn.addEventListener("click", function() {
    settingsModal.close();
});

// Close Settings by Clicking Outside
settingsModal.addEventListener("click", function(event) {
    if (event.target !== settingsModal) {
        return;
    }

    const rect = settingsModal.getBoundingClientRect();

    const outside =
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom;

    if (outside) {
        settingsModal.close();
    }
});

// Apply Settings
function applySettings() {
    document.body.classList.toggle(
        "light-theme",
        settings.theme === "light"
    );

    document.body.classList.toggle(
        "no-animations",
        !settings.animations
    );

    if (recognition && !isListening && !voiceStarting) {
        recognition.lang = settings.language;
    }
}

// Save Settings
function saveSettings() {
    try {
        localStorage.setItem("astrix-settings", JSON.stringify(settings));
        return true;
    } catch (error) {
        console.error("Unable to save settings:", error);
        return false;
    }
}

// Save Settings Button
saveSettingsBtn.addEventListener("click", function() {
    settings.theme = themeSelect.value;
    settings.animations = animationToggle.checked;
    settings.language = languageSelect.value;

    applySettings();

    const saved = saveSettings();

    settingsModal.close();

    if (saved) {
        showToast("Settings saved successfully!");
    } else {
        showToast("Settings applied but could not be saved.", "error");
    }
});

// Load Settings
function loadSettings() {
    try {
        const savedSettings = localStorage.getItem("astrix-settings");

        if (savedSettings) {
            const data = JSON.parse(savedSettings);

            if (data && typeof data === "object") {
                settings.theme = data.theme === "light"
                    ? "light"
                    : "dark";

                settings.animations = typeof data.animations === "boolean"
                    ? data.animations
                    : true;

                const languages = ["en-US", "en-GB", "si-LK"];

                settings.language = languages.includes(data.language)
                    ? data.language
                    : "en-US";
            }
        }
    } catch (error) {
        console.error("Unable to load settings:", error);
    }

    applySettings();
}

// Clear All Conversations
clearHistoryBtn.addEventListener("click", function() {
    const confirmed = confirm(
        "Are you sure you want to delete all conversations? This cannot be undone."
    );

    if (!confirmed) {
        return;
    }

    const previousConversations = conversations;
    conversations = [];

    if (!saveConversations()) {
        conversations = previousConversations;
        settingsModal.close();
        showToast("Unable to clear saved conversations.", "error");
        return;
    }

    settingsModal.close();

    startNewChat();
    renderChatHistory();

    showToast("All conversations have been deleted.");
});

// Help and Updates Button
helpBtn.addEventListener("click", function() {
    closeSidebar();

    showToast("ASTRIX AI 1.0 - Phase 05. Real AI integration is coming next.");
});

// Explore Astrix Button
exploreBtn.addEventListener("click", function() {
    startNewChat();
    showToast("Explore new ideas with Astrix AI!");
});

// Profile Button
profileBtn.addEventListener("click", function() {
    openSettings();
});

// More Options Button
menuBtn.addEventListener("click", function() {
    openSettings();
});

// Model Selector
modelSelector.addEventListener("click", function() {
    showToast("Astrix 1.0 is currently running in demo mode.");
});

// Initialize Application
loadSettings();
loadConversations();
initializeVoiceRecognition();
resizeTextarea();
renderAttachments();

console.log("ASTRIX AI Phase 05 initialized successfully!");