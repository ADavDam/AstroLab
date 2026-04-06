import { Buffer } from 'node:buffer'
import fs from 'node:fs/promises'
import path from 'node:path'

function createFileCacheKey(filePath, updatedAt, size) {
  return `${filePath}::${updatedAt}::${size}`
}

function json(response, statusCode, payload) {
  response.statusCode = statusCode
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  response.end(JSON.stringify(payload))
}

function isMarkdownFile(fileName) {
  return fileName.toLowerCase().endsWith('.md')
}

async function pathExists(targetPath) {
  try {
    await fs.access(targetPath)
    return true
  }
  catch {
    return false
  }
}

function readRequestBody(request) {
  return new Promise((resolve, reject) => {
    const chunks = []

    request.on('data', (chunk) => chunks.push(chunk))
    request.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    request.on('error', reject)
  })
}

async function readJsonBody(request) {
  const raw = await readRequestBody(request)
  if (!raw.trim()) {
    return {}
  }

  return JSON.parse(raw)
}

async function scanBooklets(rootPath, currentPath = rootPath) {
  const entries = await fs.readdir(currentPath, { withFileTypes: true })
  const booklets = []

  for (const entry of entries) {
    const absolutePath = path.join(currentPath, entry.name)

    if (entry.isDirectory()) {
      booklets.push(...(await scanBooklets(rootPath, absolutePath)))
      continue
    }

    if (!entry.isFile() || !isMarkdownFile(entry.name)) {
      continue
    }

    const stats = await fs.stat(absolutePath)
    booklets.push({
      id: path.relative(rootPath, absolutePath).replace(/\\/g, '/'),
      fileName: entry.name,
      absolutePath,
      relativePath: path.relative(rootPath, absolutePath).replace(/\\/g, '/'),
      updatedAt: stats.mtime.toISOString(),
      size: stats.size,
    })
  }

  return booklets
}

function stripFrontmatter(source) {
  if (!source.startsWith('---\n')) {
    return source
  }

  const endIndex = source.indexOf('\n---\n', 4)
  if (endIndex < 0) {
    return source
  }

  return source.slice(endIndex + 5)
}

function extractTitle(markdown, fallbackTitle) {
  const titleMatch = markdown.match(/^#\s+(.+)$/m)
  return titleMatch?.[1]?.trim() || fallbackTitle
}

function extractDescription(markdown) {
  const lines = markdown
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  for (const line of lines) {
    if (
      line.startsWith('#') ||
      line.startsWith('```') ||
      line.startsWith('|') ||
      line.startsWith('---') ||
      line.startsWith('Document date:') ||
      line.startsWith('Primary source:') ||
      line.startsWith('Test source:')
    ) {
      continue
    }

    return line
  }

  return ''
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function extractHeadings(markdown) {
  return markdown
    .split('\n')
    .map((line) => line.match(/^(##|###)\s+(.+)$/))
    .filter(Boolean)
    .map((match) => ({
      level: match[1].length,
      text: match[2].trim(),
      anchor: slugify(match[2].trim()),
    }))
}

async function buildBookletSummary(rootPath, file) {
  const raw = await fs.readFile(file.absolutePath, 'utf8')
  const markdown = stripFrontmatter(raw.replace(/^\uFEFF/, ''))
  const fallbackTitle = file.fileName.replace(/\.md$/i, '')

  return {
    id: file.id,
    title: extractTitle(markdown, fallbackTitle),
    description: extractDescription(markdown),
    relativePath: file.relativePath,
    updatedAt: file.updatedAt,
    size: file.size,
  }
}

async function readBookletDetail(rootPath, bookletId) {
  const normalizedId = String(bookletId || '').replace(/\\/g, '/')
  const absolutePath = path.resolve(rootPath, normalizedId)

  if (!absolutePath.startsWith(rootPath)) {
    throw new Error('Invalid booklet path.')
  }

  const stats = await fs.stat(absolutePath)
  if (!stats.isFile() || !isMarkdownFile(absolutePath)) {
    throw new Error('Booklet not found.')
  }

  const raw = await fs.readFile(absolutePath, 'utf8')
  const markdown = stripFrontmatter(raw.replace(/^\uFEFF/, ''))
  const fallbackTitle = path.basename(absolutePath).replace(/\.md$/i, '')

  return {
    id: normalizedId,
    title: extractTitle(markdown, fallbackTitle),
    description: extractDescription(markdown),
    relativePath: path.relative(rootPath, absolutePath).replace(/\\/g, '/'),
    updatedAt: stats.mtime.toISOString(),
    size: stats.size,
    headings: extractHeadings(markdown),
    markdown,
  }
}

async function ensureDirectory(targetPath) {
  await fs.mkdir(targetPath, { recursive: true })
}

async function readNotesFile(notesFilePath) {
  if (!(await pathExists(notesFilePath))) {
    return []
  }

  const raw = await fs.readFile(notesFilePath, 'utf8')

  if (!raw.trim()) {
    return []
  }

  const parsed = JSON.parse(raw)
  return Array.isArray(parsed) ? parsed : []
}

async function writeNotesFile(notesFilePath, notes) {
  await ensureDirectory(path.dirname(notesFilePath))
  await fs.writeFile(notesFilePath, `${JSON.stringify(notes, null, 2)}\n`, 'utf8')
}

export function localWorkbenchPlugin({ siteRoot }) {
  const bookletRoot = path.resolve(siteRoot, '..', 'docs', 'booklets')
  const notesRoot = path.resolve(siteRoot, '..', 'docs', 'booklet-notes')
  const notesFilePath = path.join(notesRoot, 'notes.json')
  const questionsFilePath = path.join(notesRoot, 'questions.json')
  const summaryCache = new Map()
  const detailCache = new Map()

  return {
    name: 'local-booklet-viewer-api',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        if (
          !request.url?.startsWith('/api/booklets')
          && !request.url?.startsWith('/api/booklet-notes')
          && !request.url?.startsWith('/api/booklet-questions')
        ) {
          next()
          return
        }

        try {
          if (request.url.startsWith('/api/booklets') && !(await pathExists(bookletRoot))) {
            json(response, 200, { booklets: [], root: bookletRoot })
            return
          }

          const url = new URL(request.url, 'http://localhost')

          if (request.method === 'GET' && url.pathname === '/api/booklets') {
            const files = await scanBooklets(bookletRoot)
            const validSummaryKeys = new Set()
            const booklets = await Promise.all(files.map(async (file) => {
              const cacheKey = createFileCacheKey(file.absolutePath, file.updatedAt, file.size)
              validSummaryKeys.add(cacheKey)

              if (summaryCache.has(cacheKey)) {
                return summaryCache.get(cacheKey)
              }

              const summary = await buildBookletSummary(bookletRoot, file)
              summaryCache.set(cacheKey, summary)
              return summary
            }))

            for (const cacheKey of summaryCache.keys()) {
              if (!validSummaryKeys.has(cacheKey)) {
                summaryCache.delete(cacheKey)
              }
            }

            booklets.sort((left, right) => left.title.localeCompare(right.title))

            json(response, 200, {
              root: bookletRoot,
              booklets,
            })
            return
          }

          if (request.method === 'GET' && url.pathname.startsWith('/api/booklets/')) {
            const bookletId = decodeURIComponent(url.pathname.replace('/api/booklets/', ''))
            const absolutePath = path.resolve(bookletRoot, String(bookletId || '').replace(/\\/g, '/'))
            const stats = await fs.stat(absolutePath)
            const cacheKey = createFileCacheKey(absolutePath, stats.mtime.toISOString(), stats.size)

            let booklet = detailCache.get(cacheKey)
            if (!booklet) {
              booklet = await readBookletDetail(bookletRoot, bookletId)
              detailCache.set(cacheKey, booklet)
            }

            json(response, 200, {
              root: bookletRoot,
              booklet,
            })
            return
          }

          if (request.method === 'GET' && url.pathname === '/api/booklet-notes') {
            const bookletId = String(url.searchParams.get('bookletId') || '')
            const sectionId = String(url.searchParams.get('sectionId') || '')
            let notes = await readNotesFile(notesFilePath)

            if (bookletId) {
              notes = notes.filter((note) => note.bookletId === bookletId)
            }

            if (sectionId) {
              notes = notes.filter((note) => note.sectionId === sectionId)
            }

            notes.sort((left, right) => String(right.createdAt).localeCompare(String(left.createdAt)))

            json(response, 200, {
              notesRoot,
              notes,
            })
            return
          }

          if (request.method === 'POST' && url.pathname === '/api/booklet-notes') {
            const payload = await readJsonBody(request)
            const bookletId = String(payload.bookletId || '').trim()
            const sectionId = String(payload.sectionId || '').trim()
            const sectionTitle = String(payload.sectionTitle || '').trim()
            const category = String(payload.category || '').trim()
            const text = String(payload.text || '').trim()

            if (!bookletId || !sectionId || !sectionTitle || !category || !text) {
              json(response, 400, { error: 'Missing required note fields.' })
              return
            }

            const notes = await readNotesFile(notesFilePath)
            const note = {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              bookletId,
              sectionId,
              sectionTitle,
              category,
              text,
              createdAt: new Date().toISOString(),
            }

            notes.push(note)
            await writeNotesFile(notesFilePath, notes)

            json(response, 201, {
              notesRoot,
              note,
            })
            return
          }

          if (request.method === 'DELETE' && url.pathname.startsWith('/api/booklet-notes/')) {
            const noteId = decodeURIComponent(url.pathname.replace('/api/booklet-notes/', ''))
            const notes = await readNotesFile(notesFilePath)
            const nextNotes = notes.filter((note) => note.id !== noteId)

            if (nextNotes.length === notes.length) {
              json(response, 404, { error: 'Note not found.' })
              return
            }

            await writeNotesFile(notesFilePath, nextNotes)

            json(response, 200, {
              notesRoot,
              deletedId: noteId,
            })
            return
          }

          if (request.method === 'GET' && url.pathname === '/api/booklet-questions') {
            const bookletId = String(url.searchParams.get('bookletId') || '')
            let questions = await readNotesFile(questionsFilePath)

            if (bookletId) {
              questions = questions.filter((question) => question.bookletId === bookletId)
            }

            questions.sort((left, right) => String(left.createdAt).localeCompare(String(right.createdAt)))

            json(response, 200, {
              notesRoot,
              questions,
            })
            return
          }

          if (request.method === 'POST' && url.pathname === '/api/booklet-questions') {
            const payload = await readJsonBody(request)
            const bookletId = String(payload.bookletId || '').trim()
            const sectionId = String(payload.sectionId || '').trim()
            const sectionTitle = String(payload.sectionTitle || '').trim()
            const question = String(payload.question || '').trim()

            if (!bookletId || !question) {
              json(response, 400, { error: 'Missing required question fields.' })
              return
            }

            const questions = await readNotesFile(questionsFilePath)
            const nextQuestion = {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
              bookletId,
              sectionId,
              sectionTitle,
              question,
              answer: '',
              status: 'open',
              createdAt: new Date().toISOString(),
              answeredAt: '',
            }

            questions.push(nextQuestion)
            await writeNotesFile(questionsFilePath, questions)

            json(response, 201, {
              notesRoot,
              question: nextQuestion,
            })
            return
          }

          if (request.method === 'PATCH' && url.pathname.startsWith('/api/booklet-questions/')) {
            const questionId = decodeURIComponent(url.pathname.replace('/api/booklet-questions/', ''))
            const payload = await readJsonBody(request)
            const answer = String(payload.answer || '').trim()
            const ignored = Boolean(payload.ignored)
            const bypassed = Boolean(payload.bypassed)
            const questions = await readNotesFile(questionsFilePath)
            const questionIndex = questions.findIndex((question) => question.id === questionId)

            if (questionIndex === -1) {
              json(response, 404, { error: 'Question not found.' })
              return
            }

            const status = ignored || bypassed ? 'bypassed' : answer ? 'answered' : 'open'
            const updatedQuestion = {
              ...questions[questionIndex],
              answer,
              status,
              answeredAt: status === 'answered' ? new Date().toISOString() : '',
            }

            questions[questionIndex] = updatedQuestion
            await writeNotesFile(questionsFilePath, questions)

            json(response, 200, {
              notesRoot,
              question: updatedQuestion,
            })
            return
          }

          if (request.method === 'DELETE' && url.pathname.startsWith('/api/booklet-questions/')) {
            const questionId = decodeURIComponent(url.pathname.replace('/api/booklet-questions/', ''))
            const questions = await readNotesFile(questionsFilePath)
            const nextQuestions = questions.filter((question) => question.id !== questionId)

            if (nextQuestions.length === questions.length) {
              json(response, 404, { error: 'Question not found.' })
              return
            }

            await writeNotesFile(questionsFilePath, nextQuestions)

            json(response, 200, {
              notesRoot,
              deletedId: questionId,
            })
            return
          }

          json(response, 404, { error: 'Booklet API route not found.' })
        }
        catch (error) {
          json(response, 500, {
            error: error instanceof Error ? error.message : 'Unexpected booklet API error.',
          })
        }
      })
    },
  }
}
