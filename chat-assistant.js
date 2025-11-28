const questions = {
	1: '在聚會中，你通常會：',
	2: '你更傾向於：',
	3: '做決定時，你更看重：',
	4: '你的生活方式更傾向於：',
	5: '學習新知識時，你更喜歡：',
}

const questionDetails = {
	1: '這題想了解你在社交場合的能量來源和互動偏好',
	2: '這題關於你處理資訊的方式，是注重具體細節還是整體概念',
	3: '這題探討你做決策時的依據，是邏輯分析還是價值判斷',
	4: '這題了解你對生活的安排方式和彈性程度',
	5: '這題也是關於資訊處理，從學習角度看你的偏好',
}

let chatHistory = []

const assistantToggle = document.getElementById('assistant-toggle')
const chatBox = document.getElementById('chat-box')
const chatClose = document.getElementById('chat-close')
const chatInput = document.getElementById('chat-input')
const chatSend = document.getElementById('chat-send')
const chatMessages = document.getElementById('chat-messages')
const chatLoading = document.getElementById('chat-loading')

function toggleChat() {
	chatBox.classList.toggle('hidden')
	if (!chatBox.classList.contains('hidden')) {
		chatInput.focus()
	}
}

assistantToggle.addEventListener('click', toggleChat)
chatClose.addEventListener('click', () => chatBox.classList.add('hidden'))

function addMessage(content, isUser = false) {
	const messageDiv = document.createElement('div')
	messageDiv.className = `message ${isUser ? 'user-message' : 'assistant-message'}`

	const avatar = document.createElement('div')
	avatar.className = 'message-avatar'
	avatar.textContent = isUser ? '👤' : '🤖'

	const contentDiv = document.createElement('div')
	contentDiv.className = 'message-content'
	contentDiv.textContent = content

	messageDiv.appendChild(avatar)
	messageDiv.appendChild(contentDiv)
	chatMessages.appendChild(messageDiv)

	chatMessages.scrollTop = chatMessages.scrollHeight
}

async function askAssistant(userQuestion, questionContext = null) {
	if (!window.llmEngine) {
		addMessage('抱歉，AI 助手還在初始化中，請稍後再試。', false)
		return
	}

	chatLoading.classList.remove('hidden')
	chatSend.disabled = true

	try {
		const systemPrompt = `你是一個友善的 MBTI 測驗助手，名叫「小測」。你的任務是幫助使用者理解 MBTI 性格測驗中的問題。

		當使用者詢問某個問題的含義時，你應該：
		1. 用簡單易懂的語言解釋問題的核心概念
		2. 提供 1-2 個生活化的例子
		3. 幫助使用者理解為什麼這個問題能反映性格特質
		4. 保持回答簡潔（3-5 句話內）

		請用繁體中文回答，語氣要友善親切。`

		let fullQuestion = userQuestion
		if (questionContext) {
			fullQuestion = `${questionContext}\n\n${userQuestion}`
		}

		const messages = [{ role: 'system', content: systemPrompt }]

		const recentHistory = chatHistory.slice(-6)
		messages.push(...recentHistory)

		messages.push({ role: 'user', content: fullQuestion })

		const response = await window.llmEngine.chat.completions.create({
			messages: messages,
			temperature: 0.7,
			max_tokens: 300,
		})

		const answer = response.choices[0].message.content

		chatHistory.push({ role: 'user', content: userQuestion })
		chatHistory.push({ role: 'assistant', content: answer })

		addMessage(answer, false)
	} catch (error) {
		console.error('LLM 調用失敗:', error)
		addMessage('抱歉，我現在有點忙不過來，請稍後再試。😅', false)
	} finally {
		chatLoading.classList.add('hidden')
		chatSend.disabled = false
	}
}

function sendMessage() {
	const message = chatInput.value.trim()
	if (!message) return

	addMessage(message, true)
	chatInput.value = ''

	askAssistant(message)
}

chatSend.addEventListener('click', sendMessage)
chatInput.addEventListener('keypress', (e) => {
	if (e.key === 'Enter') {
		sendMessage()
	}
})

document.addEventListener('DOMContentLoaded', () => {
	document.querySelectorAll('.ask-btn').forEach((btn) => {
		btn.addEventListener('click', (e) => {
			e.preventDefault()
			const questionNum = btn.dataset.question
			const questionText = questions[questionNum]
			const questionDetail = questionDetails[questionNum]

			chatBox.classList.remove('hidden')

			const contextMessage = `關於第 ${questionNum} 題：「${questionText}」\n${questionDetail}`
			const autoQuestion = '這題是什麼意思？可以給我一些例子嗎？'

			addMessage(autoQuestion, true)

			askAssistant(autoQuestion, contextMessage)
		})
	})
})
