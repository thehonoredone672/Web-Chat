// script.js
// Socket variable, initially null
let socket = null

const nameInput = document.getElementById('name-input')
const joinButton = document.getElementById('join-button')
const messageContainer = document.getElementById('message-container')
const messageForm = document.getElementById('send-container')
const messageInput = document.getElementById('message-input')
const nameContainer = document.getElementById('name-container')

let userName = null

// --- Join Chat Logic ---
joinButton.addEventListener('click', () => {
    const name = nameInput.value.trim()
    if (name === '') {
        alert('Please enter a valid name to join the chat.')
        return
    }

    userName = name

    // 1. Connect to the server
    socket = io()

    // Hide the name input and show the chat form
    nameContainer.style.display = 'none'
    messageForm.style.display = 'flex'
    messageContainer.innerHTML = '' // Clear initial message

    // 2. Emit 'new-user'
    appendMessage(`**You joined as ${userName}**`, 'system')
    socket.emit('new-user', userName)

    // --- Server Event Listeners (Must be inside the connection block) ---

    // Receive a chat message from another user
    socket.on('chat-message', data => {
        appendMessage(`**${data.name}**: ${data.message}`, 'other')
    })

    // New user connected
    socket.on('user-connected', name => {
        appendMessage(`*${name} connected*`, 'system')
    })

    // User disconnected
    socket.on('user-disconnected', name => {
        appendMessage(`*${name} disconnected*`, 'system')
    })

    // --- Client Event Handler ---

    // 3. Send message on form submit (Listener is on the message form)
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