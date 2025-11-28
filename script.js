async function useLLM(prompt) {
    if (!window.llmEngine) {
        console.warn('LLM 尚未初始化');
        return null;
    }

    try {
        const response = await window.llmEngine.chat.completions.create({
            messages: [{ role: "user", content: prompt }],
            temperature: 0.7,
            max_tokens: 500
        });

        return response.choices[0].message.content;
    } catch (error) {
        console.error('LLM 調用失敗:', error);
        return null;
    }
}

const mbtiDescriptions = {
    'ESTJ': '執行者 - 務實、有條理、注重效率的領導者',
    'ESTP': '創業者 - 精力充沛、善於應對挑戰的實幹家',
    'ESFJ': '執政官 - 熱心助人、善於社交的照顧者',
    'ESFP': '表演者 - 熱情洋溢、自發性強的娛樂者',
    'ENTJ': '指揮官 - 果斷、自信的天生領導者',
    'ENTP': '辯論家 - 聰明、好奇心強的創新者',
    'ENFJ': '主人公 - 富有魅力、鼓舞人心的領袖',
    'ENFP': '競選者 - 熱情、有創造力的自由精神',
    'ISTJ': '物流師 - 可靠、務實的傳統主義者',
    'ISTP': '鑑賞家 - 大膽、實用的探索者',
    'ISFJ': '守衛者 - 細心、溫暖的保護者',
    'ISFP': '探險家 - 靈活、迷人的藝術家',
    'INTJ': '建築師 - 富有想像力、戰略性的思想家',
    'INTP': '邏輯學家 - 創新、好奇的思考者',
    'INFJ': '提倡者 - 安靜、神秘的理想主義者',
    'INFP': '調停者 - 理想主義、富有詩意的利他主義者'
};

const form = document.getElementById('mbti-form');
const resultDiv = document.getElementById('result');
const resultType = document.getElementById('result-type');
const resultDescription = document.getElementById('result-description');

form.addEventListener('submit', function(e) {
    e.preventDefault();

    const q1 = parseInt(document.querySelector('input[name="q1"]:checked').value);
    const q2 = parseInt(document.querySelector('input[name="q2"]:checked').value);
    const q3 = parseInt(document.querySelector('input[name="q3"]:checked').value);
    const q4 = parseInt(document.querySelector('input[name="q4"]:checked').value);
    const q5 = parseInt(document.querySelector('input[name="q5"]:checked').value);

    // 計算各維度分數
    // Q1: 1-2=I, 4-5=E, 3=中立偏I
    const EI = q1 >= 4 ? 'E' : 'I';

    // Q2: 1-2=S, 4-5=N, 3=中立偏S
    const SN = q2 >= 4 ? 'N' : 'S';

    // Q3: 1-2=F, 4-5=T, 3=中立偏F
    const TF = q3 >= 4 ? 'T' : 'F';

    // Q4: 1-2=P, 4-5=J, 3=中立偏P
    const JP = q4 >= 4 ? 'J' : 'P';

    // Q5: 1-2=S, 4-5=N, 3=中立偏S (第二題關於S/N)
    const SN2 = q5 >= 4 ? 'N' : 'S';

    // 綜合 S/N 的兩題結果
    const finalSN = (q2 + q5) >= 7 ? 'N' : 'S';

    const type = EI + finalSN + TF + JP;

    resultType.textContent = type;
    resultDescription.textContent = mbtiDescriptions[type];

    form.classList.add('hidden');
    resultDiv.classList.remove('hidden');
});

function resetForm() {
    form.reset();
    form.classList.remove('hidden');
    resultDiv.classList.add('hidden');
}
