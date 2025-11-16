// script.js
// Connect to the server running on the same host and port
const socket = io()

const messageContainer = document.getElementById('message-container')
const messageForm = document.getElementById('send-container')
const messageInput = document.getElementById('message-input')

// 1. Prompt for User Name and Emit 'new-user'
const name = prompt('What is your name?')
appendMessage(`**You joined as ${name}**`, 'system')
socket.emit('new-user', name)

// --- Server Event Listeners ---

// 2. Receive a chat message from another user
socket.on('chat-message', data => {
    appendMessage(`**${data.name}**: ${data.message}`, 'other')
})

// 3. New user connected
socket.on('user-connected', name => {
    appendMessage(`*${name} connected*`, 'system')
})

// 4. User disconnected
socket.on('user-disconnected', name => {
    appendMessage(`*${name} disconnected*`, 'system')
})

// --- Client Event Handler ---

// 5. Send message on form submit
messageForm.addEventListener('submit', e => {
    e.preventDefault() // Stop the page from refreshing
    const message = messageInput.value

    if (message.trim() === '') return // Do not send empty messages

    // Display your own message immediately
    appendMessage(`**You**: ${message}`, 'self')

    // Emit the message to the server
    socket.emit('send-chat-message', message)

    // Clear the input field
    messageInput.value = ''
})

// --- Helper Function ---

function appendMessage(message, type) {
    const messageElement = document.createElement('div')
    messageElement.innerHTML = message

    // Simple styling based on type
    if (type === 'system') {
        messageElement.style.color = 'gray'
        messageElement.style.fontStyle = 'italic'
        messageElement.style.textAlign = 'center'
    } else if (type === 'self') {
        messageElement.style.backgroundColor = '#dff0d8'
    } else if (type === 'other') {
        messageElement.style.backgroundColor = '#fff'
    }

    messageContainer.append(messageElement)
    // Scroll to the latest message
    messageContainer.scrollTop = messageContainer.scrollHeight;
}