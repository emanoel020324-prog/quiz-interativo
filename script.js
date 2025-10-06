

const questions = [
  { q: "Qual tag HTML define um parágrafo?", options:["<p>","<a>","<div>","<span>"], answer:0 },
  { q: "Qual propriedade CSS controla o espaçamento interno?", options:["margin","padding","border","display"], answer:1 },
  { q: "Em JavaScript, qual é a forma correta de declarar uma variável que não muda?", options:["let","var","const","static"], answer:2 },
  { q: "Qual tag HTML é usada para incluir um arquivo CSS?", options:["<link>","<script>","<style>","<meta>"], answer:0 },
  { q: "Qual método do DOM seleciona um elemento pelo id?", options:["getElementById","querySelectorAll","getElementsByClassName","createElement"], answer:0 },
  { q: "Qual configuração ativa o flexbox?", options:["display:block","display:flex","float:left","position:relative"], answer:1 },
  { q: "Qual evento é disparado quando o DOM está pronto?", options:["click","load","DOMContentLoaded","submit"], answer:2 },
  { q: "Qual unidade depende do tamanho da fonte do elemento pai?", options:["rem","vh","em","px"], answer:2 },
  { q: "Qual dos seguintes NÃO é um tipo primitivo em JS?", options:["Object","String","Number","Boolean"], answer:0 },
  { q: "Qual é a sintaxe correta de uma arrow function?", options:["function() {}", "() => {}", "=> function", "func => {}"], answer:1 },
  { q: "Qual tag semântica define o rodapé da página?", options:["<footer>","<header>","<aside>","<section>"], answer:0 },
  { q: "Qual propriedade CSS altera a cor do texto?", options:["color","background-color","font-size","text-decoration"], answer:0 },
  { q: "Com qual comando Git você envia commits ao remoto?", options:["git push","git pull","git clone","git commit"], answer:0 },
  { q: "Qual seletor CSS escolhe elementos com classe 'card'?", options:[".card","#card","card","*card"], answer:0 },
  { q: "Qual elemento HTML cria um canvas para gráficos?", options:["<canvas>","<svg>","<img>","<chart>"], answer:0 }
];

const total = questions.length;


const startScreen = document.getElementById('start-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');
const startBtn = document.getElementById('start-btn');
const usernameInput = document.getElementById('username');
const totalQuestionsEl = document.getElementById('total-questions');
totalQuestionsEl.textContent = total;

const questionTitle = document.getElementById('question-title');
const answersForm = document.getElementById('answers-form');
const currentIdxEl = document.getElementById('current-idx');
const totalIdxEl = document.getElementById('total-idx');
totalIdxEl.textContent = total;
const nextBtn = document.getElementById('next-btn');
const progressFill = document.getElementById('progress-fill');

const resultTitle = document.getElementById('result-title');
const resultSummary = document.getElementById('result-summary');
const downloadBtn = document.getElementById('download-btn');
const retakeBtn = document.getElementById('retake-btn');

const themeBtn = document.getElementById('theme-toggle');

let current = 0;
let userName = '';
let userAnswers = new Array(total).fill(null);


startBtn.addEventListener('click', () => {
  const name = usernameInput.value.trim();
  if (!name) { alert('Por favor, digite seu nome.'); usernameInput.focus(); return; }
  userName = name;
  startScreen.classList.add('hidden');
  quizScreen.classList.remove('hidden');
  current = 0;
  renderQuestion();
});


usernameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') startBtn.click();
});


function renderQuestion() {
  const item = questions[current];
  currentIdxEl.textContent = current + 1;
  questionTitle.textContent = item.q;

  
  const pct = Math.round((current / total) * 100);
  progressFill.style.width = `${pct}%`;

  
  answersForm.innerHTML = '';
  nextBtn.disabled = true;

  item.options.forEach((opt, i) => {
    
    const id = `q${current}_opt${i}`;
    const wrapper = document.createElement('label');
    wrapper.className = 'answer-option';
    wrapper.setAttribute('for', id);

    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'answer';
    radio.id = id;
    radio.value = i;
    radio.checked = (userAnswers[current] === i);

    const span = document.createElement('span');
    span.className = 'answer-label';
    span.textContent = opt;

    radio.addEventListener('change', () => { nextBtn.disabled = false; });

    wrapper.appendChild(radio);
    wrapper.appendChild(span);
    answersForm.appendChild(wrapper);
  });

  
  if (userAnswers[current] !== null) nextBtn.disabled = false;
}


nextBtn.addEventListener('click', () => {
  const selected = answersForm.querySelector('input[name="answer"]:checked');
  if (!selected) return;
  userAnswers[current] = parseInt(selected.value, 10);

  current++;
  if (current < total) {
    renderQuestion();
  } else {
    showResults();
  }
});


function showResults() {
  quizScreen.classList.add('hidden');
  resultScreen.classList.remove('hidden');

  const correctCount = userAnswers.reduce((acc, val, idx) => acc + (val === questions[idx].answer ? 1 : 0), 0);
  const errors = total - correctCount;
  const percent = Math.round((correctCount / total) * 100);

  resultTitle.textContent = `Resultado de ${userName}`;
  resultSummary.innerHTML = `
    Acertos: <strong>${correctCount}</strong> · Erros: <strong>${errors}</strong> · Aproveitamento: <strong>${percent}%</strong>
    <br>${performanceMessage(percent)}
  `;

  
  const record = { name: userName, correct: correctCount, errors, percent, date: new Date().toISOString(), answers: userAnswers };
  localStorage.setItem('quizResult_' + userName, JSON.stringify(record));

  
  const canvas = document.getElementById('result-chart');
  if (!canvas) return; 
  const ctx = canvas.getContext('2d');

  if (window._quizChart) window._quizChart.destroy();

  window._quizChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Acertos', 'Erros'],
      datasets: [{
        data: [correctCount, errors],
        backgroundColor: ['#34d399', '#fb7185'],
        hoverOffset: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            
            color: getComputedStyle(document.body).color || '#fff',
            boxWidth: 12
          }
        },
        title: {
          display: true,
          text: 'Desempenho',
          color: getComputedStyle(document.body).color || '#fff',
          padding: { top: 6, bottom: 6 }
        }
      }
    }
  });
}


function performanceMessage(pct) {
  if (pct >= 80) return '<span style="color:#A7F3D0; font-weight:700">Excelente! 🎉</span>';
  if (pct >= 50) return '<span style="color:#FDE68A; font-weight:700">Bom desempenho 👍</span>';
  return '<span style="color:#FDBA74; font-weight:700">Precisa melhorar — continue praticando 💪</span>';
}


retakeBtn.addEventListener('click', () => {
  userAnswers = new Array(total).fill(null);
  current = 0;
  resultScreen.classList.add('hidden');
  quizScreen.classList.remove('hidden');
  renderQuestion();
});


downloadBtn.addEventListener('click', () => {
  const data = localStorage.getItem('quizResult_' + userName);
  let text;
  if (data) {
    
    const obj = JSON.parse(data);
    text = `Resultado de ${obj.name}\nData: ${obj.date}\nAcertos: ${obj.correct}\nErros: ${obj.errors}\nAproveitamento: ${obj.percent}%\n\nRespostas:\n`;
    obj.answers.forEach((ans, i) => {
      const correctIdx = questions[i].answer;
      const correctText = questions[i].options[correctIdx];
      const userText = ans === null ? '--- não respondeu ---' : questions[i].options[ans];
      text += `${i+1}) ${questions[i].q}\n   Sua resposta: ${userText}\n   Correta: ${correctText}\n\n`;
    });
  } else {
    alert('Nenhum resultado encontrado para download.');
    return;
  }

  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${userName}_resultado_quiz.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});


if (themeBtn) {
  
  themeBtn.textContent = document.body.classList.contains('light') ? '☀️' : '🌙';

  themeBtn.addEventListener('click', () => {
    document.body.classList.toggle('light');
    const isLight = document.body.classList.contains('light');
    themeBtn.textContent = isLight ? '☀️' : '🌙';

    
    if (window._quizChart) {
      window._quizChart.options.plugins.legend.labels.color = getComputedStyle(document.body).color;
      window._quizChart.options.plugins.title.color = getComputedStyle(document.body).color;
      window._quizChart.update();
    }
  });
}
