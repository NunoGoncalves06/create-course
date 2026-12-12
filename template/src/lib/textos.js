import { createContext, useContext } from 'react'

// Textos da interface. O conteúdo dos cursos vive em cursos/ e fica na língua em que foi escrito.
const pt = {
  inicio: 'Sebenta, voltar à última aula', saltar: 'Saltar para o conteúdo', abrirMenu: 'Abrir o menu do curso', fecharMenu: 'Fechar o menu do curso', menu: 'Menu do curso',
  aprender: 'Aprender', questionarios: 'Questionários', cursos: 'Cursos', fontes: 'Fontes', seccoes: 'Secções',
  pesquisar: 'Pesquisar no curso', pesquisarCurto: 'Pesquisar aulas e passos', limparPesquisa: 'Limpar', recentes: 'Recentes', continuarNo: (n, t) => `Continuar no passo ${n}: ${t}`,
  aulasT: 'Aulas', passosT: 'Passos', passoDe: (a, n, t) => `${a}, passo ${n} de ${t}`, nadaEncontrado: (q) => `Nada encontrado para “${q}”`, experimenta: 'Tenta uma só palavra ou uma destas:',
  mover: 'mover', abrir: 'abrir', fechar: 'fechar', resultados: (n) => (n === 1 ? '1 resultado' : `${n} resultados`), primeiros: (n, t) => `${n} de ${t}`,
  idioma: 'Idioma da interface', temaEscuro: 'Mudar para o tema escuro', temaClaro: 'Mudar para o tema claro',
  aulas: (n) => (n === 1 ? '1 aula' : `${n} aulas`), passos: (n) => `${n} passos`, min: (n) => `${n} min`, progresso: 'Progresso', concluida: 'concluída', feitasDe: (a, b) => `${a}/${b}`,
  aulaDe: (a, b) => `Aula ${a} de ${b}`, passo: (a, b) => `Passo ${a} de ${b}`, nestaAula: 'Nesta aula', vaisAprender: 'Vais aprender', mudou: 'O que mudou', acrescentado: 'acrescentado', alterado: 'alterado', retirado: 'retirado',
  anterior: 'Anterior', seguinte: 'Seguinte', questionario: 'Questionário', aulaSeguinte: 'Próxima aula', terminar: 'Terminar curso', cursoTerminado: 'Curso terminado',
  repetirPasso: 'Repetir', pausar: 'Pausar', retomar: 'Retomar', ajustar: 'Ajustar',
  atalhos: ['passo', 'repetir', 'pausar'], espaco: 'Espaço', diagrama: 'Diagrama', legenda: 'Legenda',
  tipos: { contexto: 'Contexto', ideia: 'Ideia', problema: 'Problema', tecnica: 'Técnica', exemplo: 'Exemplo', resultado: 'Resultado', resumo: 'Resumo' },
  niveis: { Iniciante: 'Iniciante', Intermédio: 'Intermédio', Avançado: 'Avançado' },
  notas: { aviso: 'Atenção', saber: 'Bom saber', ideia: 'Ideia-chave', seguinte: 'A seguir', incerto: 'Incerto' },
  pergunta: (a, b) => `Pergunta ${a} de ${b}`, escolheUma: 'Escolhe uma resposta.', escolheVarias: 'Escolhe todas as respostas certas.', ordena: 'Põe por ordem, do primeiro para o último.',
  verificar: 'Verificar', perguntaSeguinte: 'Pergunta seguinte', verResultado: 'Ver resultado', certo: 'Certo', errado: 'Ainda não', subir: (t) => `Subir: ${t}`, descer: (t) => `Descer: ${t}`,
  respostaCerta: 'Resposta certa', tuaResposta: 'A tua resposta', ordemCerta: 'Ordem certa', resultado: 'Resultado', pontuacao: (a, b) => `${a} de ${b} certas`, melhor: (a, b) => `Melhor nota: ${a} de ${b}`,
  repetir: 'Repetir tudo', soErradas: 'Repetir as erradas', treino: 'Treino: não altera a tua melhor nota.', rever: 'Rever as respostas', quizTexto: 'Responde sem voltar atrás no texto. Cada opção é explicada depois de verificares.',
  porFazer: 'Por fazer', aMeio: 'A meio', comecar: 'Começar', continuar: 'Continuar', abrirCurso: 'Abrir curso', quizIntro: 'Um questionário por aula. Conta a tua melhor nota.', tentativas: (n) => (n === 1 ? '1 tentativa' : `${n} tentativas`),
  cursosIntro: 'O progresso fica guardado neste browser. Exporta-o para o levares para outro dispositivo.', exportar: 'Exportar progresso', importar: 'Importar progresso', exportado: 'Progresso exportado', importado: 'Progresso importado e junto ao que já tinhas',
  erroJson: 'Esse ficheiro não é JSON válido. Escolhe um ficheiro exportado pela Sebenta.', erroFormato: 'Esse ficheiro não é um progresso da Sebenta. Nada foi alterado.', naoGuarda: 'O browser não deixou guardar o progresso. Exporta-o antes de fechares a página.',
  recomecar: 'Recomeçar', recomecarT: (t) => `Recomeçar “${t}”?`, recomecarD: 'Apaga as aulas concluídas e as notas deste curso neste browser. Não dá para desfazer.', cancelar: 'Cancelar', apagar: 'Apagar progresso',
  fontesIntro: 'Tudo o que este curso afirma apoia-se nestas fontes. O que não ficou confirmado está marcado como “Incerto” na própria aula.', fornecida: 'Fornecida por ti', verificada: 'Verificada', consultada: (d) => `consultada a ${new Date(d).toLocaleDateString('pt-PT', { dateStyle: 'long', timeZone: 'UTC' })}`, ver: 'Ver', citadaEm: (n) => (n === 1 ? 'Citada em 1 passo' : `Citada em ${n} passos`), novaJanela: 'abre noutro separador',
  incertos: 'Pontos incertos', semCursos: 'Ainda não há cursos. Cria uma pasta em cursos/ com a skill criar-curso.', aCarregar: 'A carregar o curso…', erroCarregar: 'Não foi possível carregar o curso. Verifica a ligação e recarrega a página.', recarregar: 'Recarregar',
}
const en = {
  ...pt,
  inicio: 'Sebenta, back to the last lesson', saltar: 'Skip to content', abrirMenu: 'Open the course menu', fecharMenu: 'Close the course menu', menu: 'Course menu',
  aprender: 'Learn', questionarios: 'Quizzes', cursos: 'Courses', fontes: 'Sources', seccoes: 'Sections',
  pesquisar: 'Search the course', pesquisarCurto: 'Search lessons and steps', limparPesquisa: 'Clear', recentes: 'Recent', continuarNo: (n, t) => `Continue at step ${n}: ${t}`,
  aulasT: 'Lessons', passosT: 'Steps', passoDe: (a, n, t) => `${a}, step ${n} of ${t}`, nadaEncontrado: (q) => `Nothing matches “${q}”`, experimenta: 'Try a single word, or one of these:',
  mover: 'move', abrir: 'open', fechar: 'close', resultados: (n) => (n === 1 ? '1 result' : `${n} results`), primeiros: (n, t) => `${n} of ${t}`,
  idioma: 'Interface language', temaEscuro: 'Switch to dark theme', temaClaro: 'Switch to light theme',
  aulas: (n) => (n === 1 ? '1 lesson' : `${n} lessons`), passos: (n) => `${n} steps`, progresso: 'Progress', concluida: 'done',
  aulaDe: (a, b) => `Lesson ${a} of ${b}`, passo: (a, b) => `Step ${a} of ${b}`, nestaAula: 'In this lesson', vaisAprender: 'You will learn', mudou: 'What changed', acrescentado: 'added', alterado: 'changed', retirado: 'removed',
  anterior: 'Back', seguinte: 'Next', questionario: 'Quiz', aulaSeguinte: 'Next lesson', terminar: 'Finish course', cursoTerminado: 'Course finished',
  repetirPasso: 'Replay', pausar: 'Pause', retomar: 'Play', ajustar: 'Fit',
  atalhos: ['step', 'replay', 'pause'], espaco: 'Space', diagrama: 'Diagram', legenda: 'Legend',
  tipos: { contexto: 'Setup', ideia: 'Idea', problema: 'Problem', tecnica: 'Technique', exemplo: 'Example', resultado: 'Result', resumo: 'Recap' },
  niveis: { Iniciante: 'Beginner', Intermédio: 'Intermediate', Avançado: 'Advanced' },
  notas: { aviso: 'Watch out', saber: 'Good to know', ideia: 'Key idea', seguinte: 'Up next', incerto: 'Uncertain' },
  pergunta: (a, b) => `Question ${a} of ${b}`, escolheUma: 'Choose one answer.', escolheVarias: 'Choose every correct answer.', ordena: 'Put these in order, first to last.',
  verificar: 'Check', perguntaSeguinte: 'Next question', verResultado: 'See result', certo: 'Correct', errado: 'Not yet', subir: (t) => `Move up: ${t}`, descer: (t) => `Move down: ${t}`,
  respostaCerta: 'Correct answer', tuaResposta: 'Your answer', ordemCerta: 'Correct order', resultado: 'Result', pontuacao: (a, b) => `${a} of ${b} correct`, melhor: (a, b) => `Best score: ${a} of ${b}`,
  repetir: 'Retry all', soErradas: 'Retry the wrong ones', treino: 'Practice: your best score stays as it is.', rever: 'Review your answers', quizTexto: 'Answer without going back to the text. Every option is explained once you check.',
  porFazer: 'To do', aMeio: 'In progress', comecar: 'Start', continuar: 'Continue', abrirCurso: 'Open course', quizIntro: 'One quiz per lesson. Your best score counts.', tentativas: (n) => (n === 1 ? '1 attempt' : `${n} attempts`),
  cursosIntro: 'Progress is saved in this browser. Export it to take it to another device.', exportar: 'Export progress', importar: 'Import progress', exportado: 'Progress exported', importado: 'Progress imported and merged with yours',
  erroJson: 'That file is not valid JSON. Choose a file exported by Sebenta.', erroFormato: 'That file is not Sebenta progress. Nothing was changed.', naoGuarda: 'The browser did not allow saving your progress. Export it before closing the page.',
  recomecar: 'Start over', recomecarT: (t) => `Start “${t}” over?`, recomecarD: 'This deletes the finished lessons and scores of this course in this browser. It cannot be undone.', cancelar: 'Cancel', apagar: 'Delete progress',
  fontesIntro: 'Everything this course claims rests on these sources. Anything not confirmed is marked “Uncertain” in the lesson itself.', fornecida: 'Provided by you', verificada: 'Verified', consultada: (d) => `accessed ${new Date(d).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' })}`, ver: 'View', citadaEm: (n) => (n === 1 ? 'Cited in 1 step' : `Cited in ${n} steps`), novaJanela: 'opens in a new tab',
  incertos: 'Uncertain points', semCursos: 'There are no courses yet. Create a folder in cursos/ with the criar-curso skill.', aCarregar: 'Loading the course…', erroCarregar: 'The course could not be loaded. Check your connection and reload the page.', recarregar: 'Reload',
}
export const TEXTOS = { pt, en }
export const IDIOMAS = [{ id: 'pt', nome: 'Português', lang: 'pt-PT' }, { id: 'en', nome: 'English', lang: 'en' }]
export const ContextoTextos = createContext(pt)
export const useT = () => useContext(ContextoTextos)
// Língua do curso aberto: os leitores de ecrã precisam dela quando a interface está noutra.
export const ContextoIdiomaCurso = createContext(undefined)
