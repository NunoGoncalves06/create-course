import { createContext, useContext } from 'react'

// Interface strings. Course content lives in courses/ and stays in the language it was written in.
const pt = {
  home: 'Create Course, voltar à última aula', skip: 'Saltar para o conteúdo', openMenu: 'Abrir o menu do curso', closeMenu: 'Fechar o menu do curso', menu: 'Menu do curso',
  learn: 'Aprender', quizzes: 'Questionários', glossary: 'Glossário', courses: 'Cursos', sources: 'Fontes', sections: 'Secções',
  searchCourse: 'Pesquisar no curso', searchPlaceholder: 'Pesquisar aulas e passos', clearSearch: 'Limpar', recent: 'Recentes', continueAt: (n, t) => `Continuar no passo ${n}: ${t}`,
  lessonsTitle: 'Aulas', stepsTitle: 'Passos', stepOf: (a, n, t) => `${a}, passo ${n} de ${t}`, noMatches: (q) => `Nada encontrado para “${q}”`, tryThese: 'Tenta uma só palavra ou uma destas:',
  move: 'mover', open: 'abrir', close: 'fechar', results: (n) => (n === 1 ? '1 resultado' : `${n} resultados`), firstOf: (n, t) => `${n} de ${t}`,
  language: 'Idioma da interface', toDark: 'Mudar para o tema escuro', toLight: 'Mudar para o tema claro',
  lessons: (n) => (n === 1 ? '1 aula' : `${n} aulas`), steps: (n) => `${n} passos`, min: (n) => `${n} min`, progress: 'Progresso', finished: 'concluída', doneOf: (a, b) => `${a}/${b}`,
  lessonOf: (a, b) => `Aula ${a} de ${b}`, step: (a, b) => `Passo ${a} de ${b}`, inThisLesson: 'Nesta aula', youWillLearn: 'Vais aprender', whatChanged: 'O que mudou', conceptsHere: 'Conceitos neste passo', added: 'acrescentado', changed: 'alterado', removed: 'retirado',
  previous: 'Anterior', next: 'Seguinte', quiz: 'Questionário', nextLesson: 'Próxima aula', finishCourse: 'Terminar curso', courseFinished: 'Curso terminado',
  replay: 'Repetir', pause: 'Pausar', play: 'Retomar', fit: 'Ajustar',
  shortcuts: ['passo', 'repetir', 'pausar'], space: 'Espaço', diagram: 'Diagrama', legend: 'Legenda',
  types: { context: 'Contexto', idea: 'Ideia', problem: 'Problema', technique: 'Técnica', example: 'Exemplo', result: 'Resultado', summary: 'Resumo' },
  levels: { beginner: 'Iniciante', intermediate: 'Intermédio', advanced: 'Avançado' },
  notes: { warning: 'Atenção', tip: 'Bom saber', idea: 'Ideia-chave', next: 'A seguir', uncertain: 'Incerto' },
  question: (a, b) => `Pergunta ${a} de ${b}`, pickOne: 'Escolhe uma resposta.', pickSeveral: 'Escolhe todas as respostas certas.', orderHint: 'Põe por ordem, do primeiro para o último.',
  check: 'Verificar', nextQuestion: 'Pergunta seguinte', seeResult: 'Ver resultado', correct: 'Certo', wrong: 'Ainda não', moveUp: (t) => `Subir: ${t}`, moveDown: (t) => `Descer: ${t}`,
  correctAnswer: 'Resposta certa', yourAnswer: 'A tua resposta', correctOrder: 'Ordem certa', result: 'Resultado', scoreText: (a, b) => `${a} de ${b} certas`, best: (a, b) => `Melhor nota: ${a} de ${b}`,
  retryAll: 'Repetir tudo', retryWrong: 'Repetir as erradas', practice: 'Treino: não altera a tua melhor nota.', reviewAnswers: 'Rever as respostas', quizHint: 'Responde sem voltar atrás no texto. Cada opção é explicada depois de verificares.',
  toDo: 'Por fazer', inProgress: 'A meio', start: 'Começar', resume: 'Continuar', openCourse: 'Abrir curso', quizIntro: 'Um questionário por aula. Conta a tua melhor nota.', attempts: (n) => (n === 1 ? '1 tentativa' : `${n} tentativas`),
  coursesIntro: 'O progresso fica guardado neste browser. Exporta-o para o levares para outro dispositivo.', exportProgress: 'Exportar progresso', importProgress: 'Importar progresso', exported: 'Progresso exportado', imported: 'Progresso importado e junto ao que já tinhas',
  errorJson: 'Esse ficheiro não é JSON válido. Escolhe um ficheiro exportado pelo Create Course.', errorFormat: 'Esse ficheiro não é um progresso do Create Course. Nada foi alterado.', saveFailed: 'O browser não deixou guardar o progresso. Exporta-o antes de fechares a página.',
  startOver: 'Recomeçar', startOverTitle: (t) => `Recomeçar “${t}”?`, startOverText: 'Apaga as aulas concluídas e as notas deste curso neste browser. Não dá para desfazer.', cancel: 'Cancelar', deleteProgress: 'Apagar progresso',
  glossaryIntro: 'Todas as siglas e conceitos do curso, por ordem alfabética.', noGlossary: 'Este curso ainda não tem glossário.', appearsIn: (n) => (n === 1 ? 'Aparece em 1 passo' : `Aparece em ${n} passos`),
  sourcesIntro: 'Tudo o que este curso afirma apoia-se nestas fontes. O que não ficou confirmado está marcado como “Incerto” na própria aula.', provided: 'Fornecida por ti', verified: 'Verificada', accessed: (d) => `consultada a ${new Date(d).toLocaleDateString('pt-PT', { dateStyle: 'long', timeZone: 'UTC' })}`, review: 'Ver', citedIn: (n) => (n === 1 ? 'Citada em 1 passo' : `Citada em ${n} passos`), newTab: 'abre noutro separador',
  uncertainPoints: 'Pontos incertos', noCourses: 'Ainda não há cursos. Cria uma pasta em courses/ com a skill create-course.', loading: 'A carregar o curso…', loadError: 'Não foi possível carregar o curso. Verifica a ligação e recarrega a página.', reload: 'Recarregar',
}
const en = {
  ...pt,
  home: 'Create Course, back to the last lesson', skip: 'Skip to content', openMenu: 'Open the course menu', closeMenu: 'Close the course menu', menu: 'Course menu',
  learn: 'Learn', quizzes: 'Quizzes', glossary: 'Glossary', courses: 'Courses', sources: 'Sources', sections: 'Sections',
  searchCourse: 'Search the course', searchPlaceholder: 'Search lessons and steps', clearSearch: 'Clear', recent: 'Recent', continueAt: (n, t) => `Continue at step ${n}: ${t}`,
  lessonsTitle: 'Lessons', stepsTitle: 'Steps', stepOf: (a, n, t) => `${a}, step ${n} of ${t}`, noMatches: (q) => `Nothing matches “${q}”`, tryThese: 'Try a single word, or one of these:',
  move: 'move', open: 'open', close: 'close', results: (n) => (n === 1 ? '1 result' : `${n} results`), firstOf: (n, t) => `${n} of ${t}`,
  language: 'Interface language', toDark: 'Switch to dark theme', toLight: 'Switch to light theme',
  lessons: (n) => (n === 1 ? '1 lesson' : `${n} lessons`), steps: (n) => `${n} steps`, progress: 'Progress', finished: 'done',
  lessonOf: (a, b) => `Lesson ${a} of ${b}`, step: (a, b) => `Step ${a} of ${b}`, inThisLesson: 'In this lesson', youWillLearn: 'You will learn', whatChanged: 'What changed', conceptsHere: 'Concepts in this step', added: 'added', changed: 'changed', removed: 'removed',
  previous: 'Back', next: 'Next', quiz: 'Quiz', nextLesson: 'Next lesson', finishCourse: 'Finish course', courseFinished: 'Course finished',
  replay: 'Replay', pause: 'Pause', play: 'Play', fit: 'Fit',
  shortcuts: ['step', 'replay', 'pause'], space: 'Space', diagram: 'Diagram', legend: 'Legend',
  types: { context: 'Setup', idea: 'Idea', problem: 'Problem', technique: 'Technique', example: 'Example', result: 'Result', summary: 'Recap' },
  levels: { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' },
  notes: { warning: 'Watch out', tip: 'Good to know', idea: 'Key idea', next: 'Up next', uncertain: 'Uncertain' },
  question: (a, b) => `Question ${a} of ${b}`, pickOne: 'Choose one answer.', pickSeveral: 'Choose every correct answer.', orderHint: 'Put these in order, first to last.',
  check: 'Check', nextQuestion: 'Next question', seeResult: 'See result', correct: 'Correct', wrong: 'Not yet', moveUp: (t) => `Move up: ${t}`, moveDown: (t) => `Move down: ${t}`,
  correctAnswer: 'Correct answer', yourAnswer: 'Your answer', correctOrder: 'Correct order', result: 'Result', scoreText: (a, b) => `${a} of ${b} correct`, best: (a, b) => `Best score: ${a} of ${b}`,
  retryAll: 'Retry all', retryWrong: 'Retry the wrong ones', practice: 'Practice: your best score stays as it is.', reviewAnswers: 'Review your answers', quizHint: 'Answer without going back to the text. Every option is explained once you check.',
  toDo: 'To do', inProgress: 'In progress', start: 'Start', resume: 'Continue', openCourse: 'Open course', quizIntro: 'One quiz per lesson. Your best score counts.', attempts: (n) => (n === 1 ? '1 attempt' : `${n} attempts`),
  coursesIntro: 'Progress is saved in this browser. Export it to take it to another device.', exportProgress: 'Export progress', importProgress: 'Import progress', exported: 'Progress exported', imported: 'Progress imported and merged with yours',
  errorJson: 'That file is not valid JSON. Choose a file exported by Create Course.', errorFormat: 'That file is not Create Course progress. Nothing was changed.', saveFailed: 'The browser did not allow saving your progress. Export it before closing the page.',
  startOver: 'Start over', startOverTitle: (t) => `Start “${t}” over?`, startOverText: 'This deletes the finished lessons and scores of this course in this browser. It cannot be undone.', cancel: 'Cancel', deleteProgress: 'Delete progress',
  glossaryIntro: 'Every acronym and concept in the course, in alphabetical order.', noGlossary: 'This course has no glossary yet.', appearsIn: (n) => (n === 1 ? 'Appears in 1 step' : `Appears in ${n} steps`),
  sourcesIntro: 'Everything this course claims rests on these sources. Anything not confirmed is marked “Uncertain” in the lesson itself.', provided: 'Provided by you', verified: 'Verified', accessed: (d) => `accessed ${new Date(d).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' })}`, review: 'View', citedIn: (n) => (n === 1 ? 'Cited in 1 step' : `Cited in ${n} steps`), newTab: 'opens in a new tab',
  uncertainPoints: 'Uncertain points', noCourses: 'There are no courses yet. Create a folder in courses/ with the create-course skill.', loading: 'Loading the course…', loadError: 'The course could not be loaded. Check your connection and reload the page.', reload: 'Reload',
}
export const STRINGS = { pt, en }
export const LANGUAGES = [{ id: 'pt', name: 'Português', lang: 'pt-PT' }, { id: 'en', name: 'English', lang: 'en' }]
export const StringsContext = createContext(pt)
export const useT = () => useContext(StringsContext)
// Language of the open course: screen readers need it when the interface is in another one.
export const CourseLanguageContext = createContext(undefined)
