import { useEffect, useState } from "react";
import questions from "./QuestionData";
import "./QuizCard.css";

const OPTION_LETTERS = ["A", "B", "C", "D"];
const ADVANCE_DELAY = 1700;
const VALID_QUESTIONS = Array.isArray(questions)
  ? questions.filter((question) => question && typeof question === "object")
  : [];

// Shuffle a full round and keep its first item different from the last question.
function shuffleQuestions(items, previousQuestionId) {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[index],
    ];
  }

  if (
    shuffled.length > 1 &&
    shuffled[0]?.id === previousQuestionId
  ) {
    [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
  }

  return shuffled;
}

function getQuestionText(question, language) {
  return (
    question?.[language === "en" ? "question_en" : "question_ml"] ||
    question?.[language === "en" ? "question_ml" : "question_en"] ||
    "Question text unavailable"
  );
}

function getOptionText(question, language, index) {
  const primaryOptions =
    question?.[language === "en" ? "options_en" : "options_ml"];
  const fallbackOptions =
    question?.[language === "en" ? "options_ml" : "options_en"];

  return primaryOptions?.[index] || fallbackOptions?.[index] || "";
}

export default function QuizCard() {
  const [questionQueue, setQuestionQueue] = useState(() =>
    shuffleQuestions(VALID_QUESTIONS),
  );
  const [currentQuestion, setCurrentQuestion] = useState(
    () => questionQueue[0] || null,
  );
  const [selectedOption, setSelectedOption] = useState(null);
  const [language, setLanguage] = useState("en");
  const [score, setScore] = useState({ correct: 0, attempted: 0 });

  // Give answer feedback time to be read before moving to the next question.
  useEffect(() => {
    if (selectedOption === null || !currentQuestion) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      let nextQueue = questionQueue.slice(1);

      if (nextQueue.length === 0 && VALID_QUESTIONS.length > 0) {
        nextQueue = shuffleQuestions(VALID_QUESTIONS, currentQuestion.id);
      }

      const nextQuestion = nextQueue[0] || null;
      setQuestionQueue(nextQueue);
      setCurrentQuestion(nextQuestion);
      setSelectedOption(null);
    }, ADVANCE_DELAY);

    return () => window.clearTimeout(timer);
  }, [currentQuestion, questionQueue, selectedOption]);

  function handleOptionClick(index) {
    if (selectedOption !== null) {
      return;
    }

    const correctIndex = OPTION_LETTERS.indexOf(
      String(currentQuestion?.correct_option || "").toUpperCase(),
    );
    const isCorrect = index === correctIndex;

    setSelectedOption(index);
    setScore((previousScore) => ({
      correct: previousScore.correct + (isCorrect ? 1 : 0),
      attempted: previousScore.attempted + 1,
    }));
  }

  if (!currentQuestion) {
    return (
      <main className="quiz-page">
        <section className="quiz-card quiz-card--empty" aria-live="polite">
          <span className="quiz-eyebrow">KERALA PSC PYQ PRACTICE</span>
          <h1>No questions available</h1>
          <p>Add questions to the default export in QuestionData.js to begin.</p>
        </section>
      </main>
    );
  }

  const correctIndex = OPTION_LETTERS.indexOf(
    String(currentQuestion.correct_option || "").toUpperCase(),
  );

  return (
    <main className="quiz-page">
      <section className="quiz-card" aria-label="Kerala PSC quiz">
        <header className="quiz-header">
          <div className="quiz-brand">
            <span className="quiz-eyebrow">KERALA PSC PYQ PRACTICE</span>
            <p className="quiz-score" aria-live="polite">
              Score <strong>{score.correct}</strong>
              <span className="quiz-score-divider">/</span>
              {score.attempted}
            </p>
          </div>

          <div className="language-toggle" aria-label="Choose language">
            <button
              type="button"
              className={language === "en" ? "is-active" : ""}
              aria-pressed={language === "en"}
              onClick={() => setLanguage("en")}
            >
              English
            </button>
            <button
              type="button"
              className={language === "ml" ? "is-active" : ""}
              aria-pressed={language === "ml"}
              onClick={() => setLanguage("ml")}
            >
              മലയാളം
            </button>
          </div>
        </header>

        <div className="question-content">
          <p className="question-label">Choose the correct answer</p>
          <h1 lang={language === "ml" ? "ml" : "en"}>
            {getQuestionText(currentQuestion, language)}
          </h1>

          <div className="options-list" role="group" aria-label="Answer options">
            {OPTION_LETTERS.map((letter, index) => {
              const isSelected = selectedOption === index;
              const isCorrect = correctIndex === index;
              const isAnswered = selectedOption !== null;
              let optionState = "";

              if (isAnswered && isCorrect) {
                optionState = "is-correct";
              } else if (isSelected && !isCorrect) {
                optionState = "is-wrong";
              }

              const optionText = getOptionText(
                currentQuestion,
                language,
                index,
              );

              return (
                <button
                  type="button"
                  className={`option-button ${optionState}`}
                  key={letter}
                  aria-label={`Option ${letter}: ${optionText || "unavailable"}`}
                  disabled={isAnswered || !optionText}
                  onClick={() => handleOptionClick(index)}
                >
                  <span className="option-letter">{letter}</span>
                  <span className="option-text" lang={language === "ml" ? "ml" : "en"}>
                    {optionText || "Option unavailable"}
                  </span>
                  {isSelected && (
                    <span className="option-feedback" aria-live="polite">
                      {isCorrect ? "✓ Correct! Well done" : "× Wrong"}
                    </span>
                  )}
                  {isAnswered && !isSelected && isCorrect && (
                    <span className="option-feedback">Correct answer</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <footer className="quiz-footer">
          <span>Paper Code: {currentQuestion.question_paper_code || "—"}</span>
          <span className="footer-dot" aria-hidden="true">
            •
          </span>
          <span>{currentQuestion.exam_name || "Exam name unavailable"}</span>
        </footer>
      </section>
    </main>
  );
}
