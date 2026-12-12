# Contribuir

Obrigado pelo interesse. Podes contribuir com correções, melhorias à aplicação, regras pedagógicas ou cursos de exemplo. Ao participar, aceitas o [código de conduta](CODE_OF_CONDUCT.md).

## Antes de começar

- **Erro:** abre uma [issue](https://github.com/NunoGoncalves06/criar-curso/issues/new/choose) com os passos para o repetir.
- **Mudança grande:** abre primeiro uma issue, para combinarmos o caminho antes de escreveres código.
- **Vulnerabilidade:** não abras uma issue. Segue a [política de segurança](SECURITY.md).

## Preparar o ambiente

Precisas do Node.js 22.12 ou mais recente e do Google Chrome.

```bash
git clone https://github.com/NunoGoncalves06/criar-curso.git
cd criar-curso
npm ci
cp -r exemplos/* template/cursos/
cd template
npm ci
npm run dev
```

Os cursos copiados para `template/cursos/` são ignorados pelo Git: o modelo é distribuído vazio.

## Verificar a alteração

Na raiz:

```bash
npm run lint
npm run verificar
```

Em `template/`:

```bash
npm run validar
npm test
```

O CI corre exatamente estes comandos em cada pull request.

## Regras do projeto

- **Um curso é só dados.** Um curso novo nunca deve exigir mudanças em `template/src/` ou `template/schema/`.
- **Mudaste o esquema?** Atualiza também [references/esquema.md](references/esquema.md) e os exemplos.
- **Curso de exemplo novo:** segue as [regras pedagógicas](references/pedagogia.md), cita fontes verificáveis e escreve com palavras tuas.
- **Interface:** tem de funcionar com teclado, nos dois temas, e ter texto em português e inglês em `template/src/lib/textos.js`.
- **Lógica nova** traz um teste.

## Commits e pull requests

1. Cria um ramo a partir de `main`.
2. Usa [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/), no imperativo: `feat: adiciona perguntas de associação`.
3. Acrescenta uma linha em "Por lançar" no [CHANGELOG](CHANGELOG.md), se a mudança se notar para quem usa a skill.
4. Abre o pull request e preenche o modelo. Só entra com o CI verde.

As contribuições ficam com a [licença MIT](LICENSE) do projeto.
