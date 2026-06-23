class EducationController {
  constructor() {
    this.activeStep = 0; // 0: Quiz 1, 1: Quiz 2, 2: Juego 1, 3: Quiz 3, 4: Quiz 4, 5: Quiz 5, 6: Completed
    
    // Estados de las actividades (se resetean al recargar la página ya que no usamos localStorage)
    this.quiz1State = { actual: 0, answers: [], score: 0 };
    this.quiz2State = { actual: 0, answers: [], score: 0 };
    this.quiz3State = { actual: 0, answers: [], score: 0 };
    this.quiz4State = { actual: 0, answers: [], score: 0 };
    this.quiz5State = { actual: 0, answers: [], score: 0 };
    
    this.juegoInstance = null;
    
    // Cargar preguntas desde window
    this.quiz1Questions = window.quiz1Data || [];
    this.quiz2Questions = window.quiz2Data || [];
    this.quiz3Questions = window.quiz3Data || [];
    this.quiz4Questions = window.quiz4Data || [];
    this.quiz5Questions = window.quiz5Data || [];
  }

  init() {
    this.setupStepNavigation();
    this.renderStepIndicators(this.activeStep);
    this.renderActiveStep();
  }

  loadProgress() {
    // Deshabilitado por requerimiento: no guardar progreso en localStorage
  }

  saveProgress() {
    // Deshabilitado por requerimiento: no guardar progreso en localStorage
  }

  resetProgress() {
    this.activeStep = 0;
    this.quiz1State = { actual: 0, answers: [], score: 0 };
    this.quiz2State = { actual: 0, answers: [], score: 0 };
    this.quiz3State = { actual: 0, answers: [], score: 0 };
    this.quiz4State = { actual: 0, answers: [], score: 0 };
    this.quiz5State = { actual: 0, answers: [], score: 0 };
    this.init();
  }

  setupStepNavigation() {
    const steps = document.querySelectorAll('.sv-edu-step');
    steps.forEach((stepEl, idx) => {
      stepEl.onclick = () => {
        this.navigateToStep(idx);
      };
    });
  }

  navigateToStep(stepIdx) {
    this.activeStep = stepIdx;
    
    if (window.switchAppView) {
      window.switchAppView('education');
    }
    
    this.renderStepIndicators(stepIdx);
    this.renderStepContent(stepIdx);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  renderStepIndicators(activeOverride = null) {
    const steps = document.querySelectorAll('.sv-edu-step');
    const target = activeOverride !== null ? activeOverride : this.activeStep;

    steps.forEach((stepEl, idx) => {
      stepEl.className = 'sv-edu-step';
      
      // Ya no hay pasos bloqueados visualmente.
      if (idx === target) {
        stepEl.classList.add('active');
      } else if (idx < target) {
        stepEl.classList.add('completed');
      }
    });
  }

  renderActiveStep() {
    this.renderStepIndicators(this.activeStep);
    this.renderStepContent(this.activeStep);
  }

  renderStepContent(stepIdx) {
    document.querySelectorAll('.sv-edu-view').forEach(view => {
      view.classList.remove('active');
    });

    const activeView = document.getElementById(`sv-edu-view-${stepIdx}`);
    if (activeView) {
      activeView.classList.add('active');
      
      if (stepIdx === 0) {
        this.renderQuiz(1, 'sv-edu-view-0');
      } else if (stepIdx === 1) {
        this.renderQuiz(2, 'sv-edu-view-1');
      } else if (stepIdx === 2) {
        this.renderJuego('sv-edu-view-2');
      } else if (stepIdx === 3) {
        this.renderQuiz(3, 'sv-edu-view-3');
      } else if (stepIdx === 4) {
        this.renderQuiz(4, 'sv-edu-view-4');
      } else if (stepIdx === 5) {
        this.renderQuiz(5, 'sv-edu-view-5');
      } else if (stepIdx === 6) {
        this.renderCompletionScreen('sv-edu-view-6');
      }
    }
  }

  // ── RENDERIZADO DE QUIZZES ──
  renderQuiz(num, viewId) {
    const container = document.getElementById(viewId);
    let state, questions, categoryTitle, bannerTip = '';

    if (num === 1) {
      state = this.quiz1State;
      questions = this.quiz1Questions;
      categoryTitle = 'Quiz 1: Concienciación Vial';
    } else if (num === 2) {
      state = this.quiz2State;
      questions = this.quiz2Questions;
      categoryTitle = 'Quiz 2: Normas y Señales';
    } else if (num === 3) {
      state = this.quiz3State;
      questions = this.quiz3Questions;
      categoryTitle = 'Quiz 3: Seguridad Activa';
    } else if (num === 4) {
      state = this.quiz4State;
      questions = this.quiz4Questions;
      categoryTitle = 'Quiz 4: Casos Especiales';
    } else if (num === 5) {
      state = this.quiz5State;
      questions = this.quiz5Questions;
      categoryTitle = 'Quiz 5: Señales de Tránsito';
    }

    const total = questions.length;

    if (state.actual >= total) {
      this.renderQuizResults(num, container, state, total);
      return;
    }

    const currentQ = questions[state.actual];
    const category = currentQ.categoria || categoryTitle;
    const qText = currentQ.pregunta;
    const options = currentQ.opciones;
    const isAnswered = state.answers[state.actual] !== undefined;

    // Tip dinámico
    if (window.tipsData && window.tipsData.length > 0) {
      const randomTip = window.tipsData[state.actual % window.tipsData.length];
      bannerTip = `
        <div class="quiz-tip-banner">
          <span class="tip-icon">💡</span>
          <div class="tip-text"><strong>¿Sabías que?</strong> ${randomTip}</div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="quiz-container">
        ${bannerTip}
        <div class="quiz-info-header">
          <span class="quiz-category-badge">🚦 ${category}</span>
          <span class="quiz-progress-text">Pregunta ${state.actual + 1} de ${total}</span>
        </div>

        <div class="quiz-progress-wrapper">
          <div class="quiz-progress-track">
            <div class="quiz-progress-bar" style="width: ${((state.actual + 1) / total) * 100}%;"></div>
          </div>
        </div>

        <div class="quiz-question-card">
          ${currentQ.imagen ? `<img src="${currentQ.imagen}" alt="Pregunta ${state.actual + 1}" class="quiz-image">` : ''}
          <div class="quiz-question-text">${qText}</div>
          <div class="quiz-options-list">
            ${options.map((opt, idx) => {
              let btnClass = 'quiz-option-btn';
              let disabled = isAnswered ? 'disabled' : '';
              if (isAnswered) {
                if (idx === currentQ.correcta) {
                  btnClass += ' correct';
                } else if (state.answers[state.actual] === idx) {
                  btnClass += ' wrong';
                }
              }
              return `<button class="${btnClass}" data-idx="${idx}" ${disabled}>${opt}</button>`;
            }).join('')}
          </div>

          <div id="quiz-feedback-container-${num}"></div>

          <div class="quiz-actions">
            <button class="quiz-btn" id="quiz-btn-next-${num}" style="display: none;">Siguiente →</button>
          </div>
        </div>
      </div>
    `;

    // Click handler
    container.querySelectorAll('.quiz-option-btn').forEach(btn => {
      btn.onclick = () => {
        if (state.answers[state.actual] !== undefined) return;
        const selectedIdx = parseInt(btn.dataset.idx);
        state.answers[state.actual] = selectedIdx;
        
        if (selectedIdx === currentQ.correcta) state.score++;

        this.renderQuiz(num, viewId); // Re-render
      };
    });

    if (isAnswered) {
      const selectedIdx = state.answers[state.actual];
      const correct = selectedIdx === currentQ.correcta;
      const explanation = currentQ.explicacion;

      const feedbackContainer = document.getElementById(`quiz-feedback-container-${num}`);
      if (feedbackContainer) {
        feedbackContainer.innerHTML = `
          <div class="quiz-feedback-box ${correct ? 'correct-feedback' : 'wrong-feedback'}">
            <div class="quiz-feedback-title">${correct ? '✓ ¡Excelente!' : '✗ Respuesta incorrecta'}</div>
            <div class="quiz-feedback-text">${explanation}</div>
          </div>
        `;
      }

      const nextBtn = document.getElementById(`quiz-btn-next-${num}`);
      if (nextBtn) {
        nextBtn.style.display = 'block';
        nextBtn.onclick = () => {
          state.actual++;
          this.renderQuiz(num, viewId);
        };
      }
    }
  }

  renderQuizResults(num, container, state, total) {
    const scorePct = Math.round((state.score / total) * 100);
    let title = '¡Buen trabajo!';
    let emoji = '🏆';
    let nextStepName = 'Siguiente Actividad';

    if (num === 1) nextStepName = 'Avanzar al Quiz 2 →';
    else if (num === 2) nextStepName = 'Avanzar a la Sopa de Letras →';
    else if (num === 3) nextStepName = 'Avanzar al Quiz 4 →';
    else if (num === 4) nextStepName = 'Avanzar al Quiz 5 →';
    else if (num === 5) nextStepName = 'Ver Resultado Final ';

    container.innerHTML = `
      <div class="quiz-results-card">
        <div class="quiz-results-icon">${emoji}</div>
        <div class="quiz-score-big">${state.score} / ${total}</div>
        <div class="quiz-denom">Respuestas correctas (${scorePct}%)</div>
        <h3>Quiz ${num} Completado</h3>
        <p style="margin: 0.5rem auto 1.5rem; max-width: 500px; color: #666; line-height: 1.5;">Has terminado esta sección del aula de seguridad vial.</p>
        
        <div class="quiz-results-actions">
          <button class="quiz-btn" id="quiz-btn-proceed-${num}">
            ${nextStepName}
          </button>
        </div>
      </div>
    `;

    document.getElementById(`quiz-btn-proceed-${num}`).onclick = () => {
      if (num === 1) this.activeStep = 1;
      else if (num === 2) this.activeStep = 2;
      else if (num === 3) this.activeStep = 4;
      else if (num === 4) this.activeStep = 5;
      else if (num === 5) this.activeStep = 6;
      
      this.init();
    };
  }

  // ── JUEGO (Sopa de letras) ──
  renderJuego(viewId) {
    if (window.SopaDeLetras) {
      this.juegoInstance = new window.SopaDeLetras(viewId, () => {
        this.activeStep = 3;
        this.init();
      });
      this.juegoInstance.init();
    } else {
      document.getElementById(viewId).innerHTML = '<p>Cargando sopa de letras...</p>';
    }
  }

  // ── CERTIFICADO / DIPLOMA ──
  renderCompletionScreen(viewId) {
    const container = document.getElementById(viewId);
    const scoreTotal = this.quiz1State.score + this.quiz2State.score + this.quiz3State.score + this.quiz4State.score + this.quiz5State.score;
    const maxScore = this.quiz1Questions.length + this.quiz2Questions.length + this.quiz3Questions.length + this.quiz4Questions.length + this.quiz5Questions.length;
    const scorePct = Math.round((scoreTotal / maxScore) * 100);

    container.innerHTML = `
      <div class="sv-edu-completion">
        <span class="sv-edu-badge">🏆</span>
        <h3>¡Felicidades, Ciudadano Responsable!</h3>
        <p>Has completado el curso integral de educación vial de Yopal. Tu compromiso con la vida hace las vías más seguras.</p>
        
        <div class="sv-edu-card-summary">
          <div class="sv-edu-summary-row">
            <span>Quiz 1: Concienciación</span>
            <strong>${this.quiz1State.score} / ${this.quiz1Questions.length}</strong>
          </div>
          <div class="sv-edu-summary-row">
            <span>Quiz 2: Normas y Señales</span>
            <strong>${this.quiz2State.score} / ${this.quiz2Questions.length}</strong>
          </div>
          <div class="sv-edu-summary-row">
            <span>Sopa de Letras Llanera</span>
            <strong>Completado</strong>
          </div>
          <div class="sv-edu-summary-row">
            <span>Quiz 3: Seguridad Activa</span>
            <strong>${this.quiz3State.score} / ${this.quiz3Questions.length}</strong>
          </div>
          <div class="sv-edu-summary-row">
            <span>Quiz 4: Casos Especiales</span>
            <strong>${this.quiz4State.score} / ${this.quiz4Questions.length}</strong>
          </div>
          <div class="sv-edu-summary-row" style="font-size: 1.1rem; font-weight: 700; color: var(--sv-verde); border-top: 1px solid #ddd; margin-top: 8px; padding-top: 12px;">
            <span>Aciertos Totales</span>
            <span>${scoreTotal} / ${maxScore} (${scorePct}%)</span>
          </div>
        </div>

        <button class="sv-edu-reset-btn" id="edu-btn-reset">Reiniciar Aula</button>
      </div>
    `;

    document.getElementById('edu-btn-reset').onclick = () => {
      this.resetProgress();
    };
  }
}

// Inicializar el controlador y exponerlo
document.addEventListener('DOMContentLoaded', () => {
  const controller = new EducationController();
  controller.init();
  window.eduController = controller;
  
  window.navigateToEduStep = (stepIdx) => {
    controller.navigateToStep(stepIdx);
  };
});
