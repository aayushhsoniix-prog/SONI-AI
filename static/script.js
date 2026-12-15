
let currentChat = [];
let chats = JSON.parse(localStorage.getItem("soniChats")) || [];

const chatArea = document.getElementById("chatArea");
const userInput = document.getElementById("userInput");

function displayMessage(text, type) {
    const welcome = document.querySelector(".welcome");
    if (welcome) welcome.remove();

    const message = document.createElement("div");
    message.className = "message " + type;
    message.textContent = text;
    chatArea.appendChild(message);
    chatArea.scrollTop = chatArea.scrollHeight;
}

async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    displayMessage(text, "user");
    currentChat.push({ role: "user", content: text });
    userInput.value = "";

    const loading = document.createElement("div");
    loading.className = "message bot";
    loading.textContent = "SONI AI is thinking...";
    chatArea.appendChild(loading);

    try {
        const response = await fetch("/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages: currentChat })
        });

        const data = await response.json();
        loading.remove();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong.");
        }

        displayMessage(data.reply, "bot");
        currentChat.push({ role: "assistant", content: data.reply });
        saveChat();

    } catch (error) {
        loading.textContent = "Error: " + error.message;
    }
}

function saveChat() {
    if (!currentChat.length) return;

    const chat = {
        id: Date.now(),
        title: currentChat[0].content.slice(0, 30),
        messages: currentChat
    };

    chats.unshift(chat);
    localStorage.setItem("soniChats", JSON.stringify(chats));
    renderHistory();
}

function renderHistory() {
    const history = document.getElementById("history");
    history.innerHTML = "";

    chats.forEach((chat, index) => {
        const button = document.createElement("button");
        button.textContent = chat.title;
        button.onclick = () => loadChat(index);
        history.appendChild(button);
    });
}

function loadChat(index) {
    currentChat = [...chats[index].messages];
    chatArea.innerHTML = "";

    currentChat.forEach(message => {
        displayMessage(
            message.content,
            message.role === "user" ? "user" : "bot"
        );
    });
}

function newChat() {
    currentChat = [];
    chatArea.innerHTML = `
        <div class="welcome">
            <h1>Welcome to SONI AI ✦</h1>
            <p>Your ideas. Your intelligence. Your AI.</p>
        </div>`;
}

function toggleTheme() {
    document.body.classList.toggle("light");

    document.getElementById("themeBtn").textContent =
        document.body.classList.contains("light") ? "🌙" : "☀️";

    localStorage.setItem(
        "soniTheme",
        document.body.classList.contains("light") ? "light" : "dark"
    );
}

userInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});

if (localStorage.getItem("soniTheme") === "light") {
    toggleTheme();
}

renderHistory();
