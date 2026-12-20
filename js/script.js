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