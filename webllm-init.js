import * as webllm from 'https://esm.run/@mlc-ai/web-llm'

let engine = null

const statusIndicator = document.getElementById('status-indicator')
const statusText = document.getElementById('status-text')
const progressBar = document.getElementById('progress-fill')
const progressPercent = document.getElementById('progress-percent')
const llmStatus = document.getElementById('llm-status')

async function initWebLLM() {
	try {
		const selectedModel = 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC'

		engine = await webllm.CreateMLCEngine(selectedModel, {
			initProgressCallback: (progress) => {
				const percent = Math.round(progress.progress * 100)
				progressBar.style.width = `${percent}%`
				progressPercent.textContent = `${percent}%`
				statusText.textContent = progress.text || '載入中...'
			},
		})

		statusIndicator.classList.add('ready')
		statusText.textContent = 'Ready'
		progressBar.style.width = '100%'
		progressPercent.textContent = '100%'

		setTimeout(() => {
			llmStatus.classList.add('minimized')
		}, 3000)

		window.llmEngine = engine
	} catch (error) {
		console.error('WebLLM 初始化失敗:', error)
		statusIndicator.classList.add('error')
		statusText.textContent = '載入失敗'
	}
}

if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', initWebLLM)
} else {
	initWebLLM()
}

export { engine }
