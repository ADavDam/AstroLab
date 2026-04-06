import { Children, isValidElement, useEffect, useId, useMemo, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import './App.css'

const THEME_STORAGE_KEY = 'codex-booklet-theme'
let mermaidModulePromise
const mermaidRenderCache = new Map()

async function loadMermaid() {
  if (!mermaidModulePromise) {
    mermaidModulePromise = import('mermaid').then((module) => module.default)
  }

  return mermaidModulePromise
}

async function renderMermaidSvg(renderId, chart, config, cacheKey) {
  const cachedSvg = mermaidRenderCache.get(cacheKey)
  if (cachedSvg) {
    return cachedSvg
  }

  const mermaid = await loadMermaid()
  mermaid.initialize(config)
  const { svg } = await mermaid.render(renderId, chart)
  mermaidRenderCache.set(cacheKey, svg)
  return svg
}

const MERMAID_PALETTES = {
  dark: {
    canvas: '#101720',
    surface: '#1b2431',
    surfaceAlt: '#242f3f',
    border: '#d4a35f',
    line: '#b98b4f',
    text: '#e7edf7',
    cool: '#3cb7b0',
  },
  light: {
    canvas: '#f1f5fb',
    surface: '#fbfdff',
    surfaceAlt: '#edf3fb',
    border: '#b67b2d',
    line: '#93642d',
    text: '#1b2230',
    cool: '#1f9a92',
  },
}

function getMermaidConfig(themeMode = 'dark') {
  const palette = MERMAID_PALETTES[themeMode] ?? MERMAID_PALETTES.dark

  return {
    startOnLoad: false,
    securityLevel: 'loose',
    theme: 'base',
    flowchart: {
      curve: 'basis',
      useMaxWidth: true,
    },
    class: {
      useMaxWidth: true,
    },
    er: {
      layoutDirection: 'LR',
      diagramPadding: 2,
      minEntityWidth: 108,
      minEntityHeight: 30,
      entityPadding: 6,
      nodeSpacing: 18,
      rankSpacing: 24,
    },
    themeVariables: {
      background: palette.canvas,
      primaryColor: palette.surface,
      primaryTextColor: palette.text,
      primaryBorderColor: palette.border,
      secondaryColor: palette.surfaceAlt,
      tertiaryColor: palette.canvas,
      secondaryTextColor: palette.text,
      tertiaryTextColor: palette.text,
      lineColor: palette.line,
      textColor: palette.text,
      mainBkg: palette.surface,
      nodeBkg: palette.surface,
      nodeTextColor: palette.text,
      clusterBkg: palette.canvas,
      clusterBorder: palette.border,
      edgeLabelBackground: palette.canvas,
      labelBoxBkgColor: palette.canvas,
      labelBoxBorderColor: palette.border,
      actorBorder: palette.border,
      actorBkg: palette.surface,
      actorTextColor: palette.text,
      relationColor: palette.line,
      signalColor: palette.cool,
      signalTextColor: palette.text,
      fontFamily: 'Space Grotesk, Segoe UI, sans-serif',
    },
    themeCSS: `
      .label, .label text, .cluster-label text, .nodeLabel, .edgeLabel text {
        fill: ${palette.text} !important;
        color: ${palette.text} !important;
      }

      .edgeLabel rect,
      .labelBkg {
        fill: ${palette.canvas} !important;
        opacity: 0.94 !important;
      }

      .edgePath .path,
      .flowchart-link,
      .relationshipLine,
      .relation,
      .messageLine0,
      .messageLine1 {
        stroke: ${palette.line} !important;
      }

      .node rect,
      .node polygon,
      .node path,
      .classGroup rect,
      .classGroup line,
      .classGroup .divider,
      .actor,
      .entityBox {
        fill: ${palette.surface} !important;
        stroke: ${palette.border} !important;
      }

      .classTitle,
      .classText,
      .classText tspan,
      .node text,
      .entityLabel,
      .relationshipLabelBox text {
        fill: ${palette.text} !important;
        color: ${palette.text} !important;
      }
    `,
  }
}

function getInitialThemeMode() {
  if (typeof window === 'undefined') {
    return 'dark'
  }

  const storedMode = window.localStorage.getItem(THEME_STORAGE_KEY)
  return storedMode === 'light' ? 'light' : 'dark'
}

function formatDate(value) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value))
  }
  catch {
    return value
  }
}

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes)) {
    return ''
  }

  if (bytes < 1024) {
    return `${bytes} B`
  }

  const units = ['KB', 'MB', 'GB']
  let size = bytes / 1024
  let index = 0

  while (size >= 1024 && index < units.length - 1) {
    size /= 1024
    index += 1
  }

  return `${size.toFixed(size >= 10 ? 0 : 1)} ${units[index]}`
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function flattenText(node) {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node)
  }

  if (Array.isArray(node)) {
    return node.map((child) => flattenText(child)).join('')
  }

  if (isValidElement(node)) {
    return flattenText(node.props.children)
  }

  return ''
}

function parseFlowchartNodeToken(token) {
  const trimmed = token.trim()
  let match = trimmed.match(/^([A-Za-z0-9_]+)\[(.*)\]$/)
  if (match) {
    return { id: match[1], label: match[2], shape: 'rect' }
  }

  match = trimmed.match(/^([A-Za-z0-9_]+)\((.*)\)$/)
  if (match) {
    return { id: match[1], label: match[2], shape: 'round' }
  }

  match = trimmed.match(/^([A-Za-z0-9_]+)\{(.*)\}$/)
  if (match) {
    return { id: match[1], label: match[2], shape: 'diamond' }
  }

  match = trimmed.match(/^([A-Za-z0-9_]+)$/)
  if (match) {
    return { id: match[1], label: match[1], shape: 'rect' }
  }

  return null
}

function replaceMermaidDirection(source, declaration, direction) {
  const lines = source.split('\n')
  const declarationIndex = lines.findIndex((line) => line.trimStart().startsWith(declaration))
  if (declarationIndex === -1) {
    return source
  }

  const nextLines = [...lines]
  const directionIndex = nextLines.findIndex(
    (line, index) => index > declarationIndex && /^\s*direction\s+\w+\s*$/i.test(line),
  )

  if (directionIndex !== -1) {
    const indent = nextLines[directionIndex].match(/^\s*/)?.[0] ?? '    '
    nextLines[directionIndex] = `${indent}direction ${direction}`
    return nextLines.join('\n')
  }

  const declarationIndent = nextLines[declarationIndex].match(/^\s*/)?.[0] ?? ''
  nextLines.splice(declarationIndex + 1, 0, `${declarationIndent}    direction ${direction}`)
  return nextLines.join('\n')
}

function replaceFlowchartDirection(source, direction) {
  const trimmed = source.trimStart()
  if (!/^(flowchart|graph)\s+/i.test(trimmed)) {
    return source
  }

  if (/^(flowchart|graph)\s+(TD|TB|LR|RL)\b/i.test(trimmed)) {
    return trimmed.replace(/^(flowchart|graph)\s+(TD|TB|LR|RL)\b/i, `$1 ${direction}`)
  }

  const lines = source.split('\n')
  const declarationIndex = lines.findIndex((line) => /^(flowchart|graph)\s*$/i.test(line.trim()))
  if (declarationIndex === -1) {
    return source
  }

  const nextLines = [...lines]
  const directionIndex = nextLines.findIndex(
    (line, index) => index > declarationIndex && /^\s*direction\s+\w+\s*$/i.test(line),
  )

  if (directionIndex !== -1) {
    const indent = nextLines[directionIndex].match(/^\s*/)?.[0] ?? '    '
    nextLines[directionIndex] = `${indent}direction ${direction}`
    return nextLines.join('\n')
  }

  const declarationIndent = nextLines[declarationIndex].match(/^\s*/)?.[0] ?? ''
  nextLines.splice(declarationIndex + 1, 0, `${declarationIndent}    direction ${direction}`)
  return nextLines.join('\n')
}

function parseFlowchartChain(source) {
  const lines = source.split('\n')
  const nodeLabels = new Map()
  const edges = []

  function rememberNode(id, label) {
    if (!id) {
      return
    }

    if (label && !nodeLabels.has(id)) {
      nodeLabels.set(id, label)
    }
    else if (!nodeLabels.has(id)) {
      nodeLabels.set(id, id)
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line || /^(flowchart|graph)\b/i.test(line) || line === 'end') {
      continue
    }

    const edgeMatch = line.match(/^(.*?)\s*--.*?>\s*(.*?)$/)
    if (!edgeMatch) {
      continue
    }

    const left = parseFlowchartNodeToken(edgeMatch[1])
    const right = parseFlowchartNodeToken(edgeMatch[2])
    if (!left || !right) {
      return null
    }

    rememberNode(left.id, left.label)
    rememberNode(right.id, right.label)
    edges.push([left.id, right.id])
  }

  if (edges.length < 6) {
    return null
  }

  const inDegree = new Map()
  const outDegree = new Map()
  const nextNode = new Map()

  for (const nodeId of nodeLabels.keys()) {
    inDegree.set(nodeId, 0)
    outDegree.set(nodeId, 0)
  }

  for (const [from, to] of edges) {
    outDegree.set(from, (outDegree.get(from) ?? 0) + 1)
    inDegree.set(to, (inDegree.get(to) ?? 0) + 1)

    if (nextNode.has(from)) {
      return null
    }

    nextNode.set(from, to)
  }

  const roots = [...nodeLabels.keys()].filter((nodeId) => (inDegree.get(nodeId) ?? 0) === 0)
  const tails = [...nodeLabels.keys()].filter((nodeId) => (outDegree.get(nodeId) ?? 0) === 0)

  if (roots.length !== 1 || tails.length !== 1) {
    return null
  }

  if ([...nodeLabels.keys()].some((nodeId) => (inDegree.get(nodeId) ?? 0) > 1 || (outDegree.get(nodeId) ?? 0) > 1)) {
    return null
  }

  const ordered = []
  let current = roots[0]
  const seen = new Set()

  while (current && !seen.has(current)) {
    ordered.push({
      id: current,
      label: nodeLabels.get(current) ?? current,
    })
    seen.add(current)
    current = nextNode.get(current)
  }

  if (ordered.length !== nodeLabels.size) {
    return null
  }

  return ordered
}

function buildBalancedRows(chain) {
  if (!chain?.length) {
    return {
      rowSize: 0,
      rows: [],
    }
  }

  const rowSize = Math.max(3, Math.min(4, Math.ceil(Math.sqrt(chain.length))))
  const rows = []

  for (let index = 0; index < chain.length; index += rowSize) {
    const slice = chain.slice(index, index + rowSize)
    const direction = rows.length % 2 === 0 ? 'ltr' : 'rtl'
    rows.push({
      direction,
      nodes: direction === 'ltr' ? slice : [...slice].reverse(),
    })
  }

  return {
    rowSize,
    rows,
  }
}

function wrapBalancedLabel(label, maxCharacters = 24) {
  const words = String(label).split(/\s+/).filter(Boolean)
  if (words.length === 0) {
    return ['']
  }

  const lines = []
  let currentLine = ''

  for (const word of words) {
    if (!currentLine) {
      currentLine = word
      continue
    }

    if (`${currentLine} ${word}`.length <= maxCharacters) {
      currentLine = `${currentLine} ${word}`
      continue
    }

    lines.push(currentLine)
    currentLine = word
  }

  if (currentLine) {
    lines.push(currentLine)
  }

  return lines
}

function CompactBranchFlowBlock({ graph }) {
  const markerId = useId().replace(/[^a-z0-9_-]/gi, '')
  const layout = useMemo(() => {
    if (!graph) {
      return null
    }

    const paddingX = 24
    const paddingY = 20
    const columnGap = 48
    const nodeGapY = 24
    const stageRowGap = 60
    const rootDropGap = 46
    const lineHeight = 18
    const maxLevelsPerRow = 3
    const measuredNodes = new Map()
    const positionedNodes = new Map()

    const rootId = graph.roots[0]
    const spine = []
    const spineSet = new Set()
    let currentId = rootId

    while (currentId && !spineSet.has(currentId)) {
      spine.push(currentId)
      spineSet.add(currentId)

      const outgoingEdges = graph.outgoing.get(currentId) ?? []
      if (outgoingEdges.length !== 1) {
        break
      }

      const nextId = outgoingEdges[0].to
      if ((graph.incoming.get(nextId)?.length ?? 0) !== 1) {
        break
      }

      currentId = nextId
    }

    for (const [nodeId, node] of graph.nodes.entries()) {
      const lines = wrapBalancedLabel(node.label ?? nodeId, node.shape === 'diamond' ? 18 : 20)
      const longestLine = Math.max(...lines.map((line) => line.length), 8)
      const width = Math.max(
        node.shape === 'diamond' ? 186 : 168,
        Math.min(274, Math.round(longestLine * 7.1 + (node.shape === 'diamond' ? 78 : 48))),
      )
      const height = Math.max(
        node.shape === 'diamond' ? 96 : 64,
        Math.round(26 + lines.length * lineHeight),
      )

      measuredNodes.set(nodeId, {
        id: nodeId,
        shape: node.shape ?? 'rect',
        label: node.label ?? nodeId,
        lines,
        width,
        height,
      })
    }

    const branchRootId = spine[spine.length - 1]
    const leadNodeIds = spine.slice(0, -1)
    const leadSet = new Set(leadNodeIds)
    const leadGap = 18
    const leadY = paddingY
    const leadMaxHeight = Math.max(
      0,
      ...leadNodeIds.map((nodeId) => measuredNodes.get(nodeId)?.height ?? 0),
    )

    let leadX = paddingX
    leadNodeIds.forEach((nodeId) => {
      const node = measuredNodes.get(nodeId)
      if (!node) {
        return
      }

      positionedNodes.set(nodeId, {
        ...node,
        x: leadX,
        y: leadY + (leadMaxHeight - node.height) / 2,
        zone: 'lead',
      })

      leadX += node.width + leadGap
    })

    const branchRootNode = measuredNodes.get(branchRootId)
    if (!branchRootNode) {
      return null
    }

    const lastLeadId = leadNodeIds.at(-1)
    const lastLeadNode = lastLeadId ? positionedNodes.get(lastLeadId) : null
    const branchRootX = lastLeadNode
      ? lastLeadNode.x + lastLeadNode.width / 2 - branchRootNode.width / 2
      : paddingX
    const branchRootY = lastLeadNode
      ? leadY + leadMaxHeight + rootDropGap
      : paddingY

    positionedNodes.set(branchRootId, {
      ...branchRootNode,
      x: branchRootX,
      y: branchRootY,
      zone: 'root',
    })

    const branchNodes = graph.order.filter((nodeId) => !leadSet.has(nodeId) && nodeId !== branchRootId)
    const branchDepth = new Map()
    const branchQueue = []

    for (const edge of graph.outgoing.get(branchRootId) ?? []) {
      if (!leadSet.has(edge.to) && edge.to !== branchRootId) {
        branchDepth.set(edge.to, 0)
        branchQueue.push(edge.to)
      }
    }

    while (branchQueue.length > 0) {
      const nodeId = branchQueue.shift()
      const currentDepth = branchDepth.get(nodeId) ?? 0

      for (const edge of graph.outgoing.get(nodeId) ?? []) {
        if (leadSet.has(edge.to) || edge.to === branchRootId) {
          continue
        }

        const nextDepth = currentDepth + 1
        if (!branchDepth.has(edge.to) || nextDepth > (branchDepth.get(edge.to) ?? 0)) {
          branchDepth.set(edge.to, nextDepth)
        }

        if (!branchQueue.includes(edge.to)) {
          branchQueue.push(edge.to)
        }
      }
    }

    const branchLevels = new Map()
    branchNodes.forEach((nodeId) => {
      const depth = branchDepth.get(nodeId) ?? 0
      if (!branchLevels.has(depth)) {
        branchLevels.set(depth, [])
      }

      branchLevels.get(depth)?.push(nodeId)
    })

    for (const levelNodes of branchLevels.values()) {
      levelNodes.sort((left, right) => (graph.orderRank.get(left) ?? 0) - (graph.orderRank.get(right) ?? 0))
    }

    const branchLevelEntries = [...branchLevels.entries()].sort((left, right) => left[0] - right[0])
    const stageRows = []
    for (let index = 0; index < branchLevelEntries.length; index += maxLevelsPerRow) {
      const slice = branchLevelEntries.slice(index, index + maxLevelsPerRow)
      const direction = stageRows.length % 2 === 0 ? 'ltr' : 'rtl'
      stageRows.push({
        direction,
        levels: direction === 'ltr' ? slice : [...slice].reverse(),
      })
    }

    const rootCenterX = branchRootX + branchRootNode.width / 2
    let rowTop = branchRootY + branchRootNode.height + rootDropGap
    let rowAnchorCenter = rootCenterX

    stageRows.forEach((row, rowIndex) => {
      const columns = row.levels.map(([depth, nodeIds]) => {
        const width = Math.max(...nodeIds.map((nodeId) => measuredNodes.get(nodeId)?.width ?? 0), 0)
        const height =
          nodeIds.reduce((sum, nodeId) => sum + (measuredNodes.get(nodeId)?.height ?? 0), 0)
          + Math.max(0, nodeIds.length - 1) * nodeGapY

        return {
          depth,
          nodeIds,
          width,
          height,
        }
      })

      const rowHeight = Math.max(...columns.map((column) => column.height), 0)
      const columnPositions = []

      columns.forEach((column, columnIndex) => {
        if (columnIndex === 0) {
          columnPositions.push(rowAnchorCenter - column.width / 2)
          return
        }

        const previousColumn = columns[columnIndex - 1]
        const previousX = columnPositions[columnIndex - 1]
        columnPositions.push(
          row.direction === 'ltr'
            ? previousX + previousColumn.width + columnGap
            : previousX - columnGap - column.width,
        )
      })

      columns.forEach((column, columnIndex) => {
        const columnX = columnPositions[columnIndex]
        const columnTop = rowTop + (rowHeight - column.height) / 2
        let nodeY = columnTop

        column.nodeIds.forEach((nodeId) => {
          const node = measuredNodes.get(nodeId)
          if (!node) {
            return
          }

          positionedNodes.set(nodeId, {
            ...node,
            x: columnX + (column.width - node.width) / 2,
            y: nodeY,
            zone: 'branch',
            rowIndex,
            depth: column.depth,
          })

          nodeY += node.height + nodeGapY
        })
      })

      const lastColumnX = columnPositions[columnPositions.length - 1]
      const lastColumn = columns[columns.length - 1]
      rowAnchorCenter = lastColumnX + lastColumn.width / 2
      rowTop += rowHeight + stageRowGap
    })

    const positionedNodeValues = [...positionedNodes.values()]
    const minX = Math.min(...positionedNodeValues.map((node) => node.x))
    const shiftX = minX < paddingX ? paddingX - minX : 0

    if (shiftX > 0) {
      positionedNodeValues.forEach((node) => {
        node.x += shiftX
      })
    }

    const allPositionedNodes = [...positionedNodes.values()]
    const totalWidth = Math.max(
      paddingX * 2,
      ...allPositionedNodes.map((node) => node.x + node.width + paddingX),
    )
    const totalHeight = Math.max(
      paddingY * 2,
      ...allPositionedNodes.map((node) => node.y + node.height + paddingY),
    )

    function getNodeCenter(node) {
      return {
        x: node.x + node.width / 2,
        y: node.y + node.height / 2,
      }
    }

    function chooseConnectorSides(fromNode, toNode) {
      const fromCenter = getNodeCenter(fromNode)
      const toCenter = getNodeCenter(toNode)
      const dx = toCenter.x - fromCenter.x
      const dy = toCenter.y - fromCenter.y

      if (Math.abs(dx) > Math.abs(dy) * 1.1) {
        return dx >= 0
          ? { startSide: 'right', endSide: 'left' }
          : { startSide: 'left', endSide: 'right' }
      }

      if (Math.abs(dy) > Math.abs(dx) * 1.1) {
        return dy >= 0
          ? { startSide: 'bottom', endSide: 'top' }
          : { startSide: 'top', endSide: 'bottom' }
      }

      if (Math.abs(dx) >= Math.abs(dy)) {
        return dx >= 0
          ? { startSide: 'right', endSide: 'left' }
          : { startSide: 'left', endSide: 'right' }
      }

      return dy >= 0
        ? { startSide: 'bottom', endSide: 'top' }
        : { startSide: 'top', endSide: 'bottom' }
    }

    function getPortOffset(index, count) {
      if (count <= 1) {
        return 0
      }

      const step = 16
      return (index - (count - 1) / 2) * step
    }

    function getAnchorPoint(node, side, offset = 0) {
      switch (side) {
        case 'left':
          return { x: node.x, y: node.y + node.height / 2 + offset }
        case 'right':
          return { x: node.x + node.width, y: node.y + node.height / 2 + offset }
        case 'top':
          return { x: node.x + node.width / 2 + offset, y: node.y }
        case 'bottom':
          return { x: node.x + node.width / 2 + offset, y: node.y + node.height }
        default:
          return { x: node.x + node.width / 2, y: node.y + node.height / 2 }
      }
    }

    const connectorDrafts = graph.edges.map((edge, index) => {
      const fromNode = positionedNodes.get(edge.from)
      const toNode = positionedNodes.get(edge.to)
      if (!fromNode || !toNode) {
        return null
      }

      const { startSide, endSide } = chooseConnectorSides(fromNode, toNode)

      return {
        id: `${edge.from}-${edge.to}-${index}`,
        label: edge.label,
        fromNode,
        toNode,
        startSide,
        endSide,
      }
    }).filter(Boolean)

    const outgoingGroups = new Map()
    const incomingGroups = new Map()

    function addGroupedEdge(groupMap, key, item, axis) {
      if (!groupMap.has(key)) {
        groupMap.set(key, [])
      }

      groupMap.get(key)?.push({ item, axis })
    }

    connectorDrafts.forEach((draft) => {
      const toCenter = getNodeCenter(draft.toNode)
      const fromCenter = getNodeCenter(draft.fromNode)
      addGroupedEdge(
        outgoingGroups,
        `${draft.fromNode.id}:${draft.startSide}`,
        draft,
        draft.startSide === 'left' || draft.startSide === 'right' ? toCenter.y : toCenter.x,
      )
      addGroupedEdge(
        incomingGroups,
        `${draft.toNode.id}:${draft.endSide}`,
        draft,
        draft.endSide === 'left' || draft.endSide === 'right' ? fromCenter.y : fromCenter.x,
      )
    })

    outgoingGroups.forEach((entries) => entries.sort((left, right) => left.axis - right.axis))
    incomingGroups.forEach((entries) => entries.sort((left, right) => left.axis - right.axis))

    const connectors = connectorDrafts.map((draft) => {
      const outgoingKey = `${draft.fromNode.id}:${draft.startSide}`
      const incomingKey = `${draft.toNode.id}:${draft.endSide}`
      const outgoingEntries = outgoingGroups.get(outgoingKey) ?? []
      const incomingEntries = incomingGroups.get(incomingKey) ?? []
      const outgoingIndex = outgoingEntries.findIndex((entry) => entry.item.id === draft.id)
      const incomingIndex = incomingEntries.findIndex((entry) => entry.item.id === draft.id)
      const startAnchor = getAnchorPoint(
        draft.fromNode,
        draft.startSide,
        getPortOffset(outgoingIndex, outgoingEntries.length),
      )
      const endAnchor = getAnchorPoint(
        draft.toNode,
        draft.endSide,
        getPortOffset(incomingIndex, incomingEntries.length),
      )

      const startStub = 26
      const endStub = 22
      let path = ''
      let labelX = startAnchor.x
      let labelY = startAnchor.y - 10

      if (draft.startSide === 'left' || draft.startSide === 'right') {
        const laneX = startAnchor.x + (draft.startSide === 'right' ? startStub : -startStub)

        if (draft.endSide === 'left' || draft.endSide === 'right') {
          const approachX = endAnchor.x + (draft.endSide === 'left' ? -endStub : endStub)
          const midX = (laneX + approachX) / 2
          path =
            `M ${startAnchor.x} ${startAnchor.y}`
            + ` L ${laneX} ${startAnchor.y}`
            + ` L ${midX} ${startAnchor.y}`
            + ` L ${midX} ${endAnchor.y}`
            + ` L ${approachX} ${endAnchor.y}`
            + ` L ${endAnchor.x} ${endAnchor.y}`
          labelX = laneX + (midX - laneX) / 2
          labelY = startAnchor.y - 8
        }
        else {
          path =
            `M ${startAnchor.x} ${startAnchor.y}`
            + ` L ${laneX} ${startAnchor.y}`
            + ` L ${laneX} ${endAnchor.y}`
            + ` L ${endAnchor.x} ${endAnchor.y}`
          labelX = laneX + 6
          labelY = startAnchor.y - 8
        }
      }
      else {
        const laneY = startAnchor.y + (draft.startSide === 'bottom' ? startStub : -startStub)

        if (draft.endSide === 'top' || draft.endSide === 'bottom') {
          const approachY = endAnchor.y + (draft.endSide === 'top' ? -endStub : endStub)
          const midY = (laneY + approachY) / 2
          path =
            `M ${startAnchor.x} ${startAnchor.y}`
            + ` L ${startAnchor.x} ${laneY}`
            + ` L ${startAnchor.x} ${midY}`
            + ` L ${endAnchor.x} ${midY}`
            + ` L ${endAnchor.x} ${approachY}`
            + ` L ${endAnchor.x} ${endAnchor.y}`
          labelX = startAnchor.x + 8
          labelY = laneY + (midY - laneY) / 2 - 6
        }
        else {
          path =
            `M ${startAnchor.x} ${startAnchor.y}`
            + ` L ${startAnchor.x} ${laneY}`
            + ` L ${endAnchor.x} ${laneY}`
            + ` L ${endAnchor.x} ${endAnchor.y}`
          labelX = endAnchor.x + 8
          labelY = laneY - 6
        }
      }

      return {
        id: draft.id,
        label: draft.label,
        path,
        labelX,
        labelY,
      }
    })

    return {
      width: totalWidth,
      height: totalHeight,
      nodes: [...positionedNodes.values()],
      connectors,
    }
  }, [graph])

  if (!layout) {
    return null
  }

  return (
    <div className="compact-branch-wrap" role="img" aria-label="Compact decision flow">
      <svg className="compact-branch-svg" viewBox={`0 0 ${layout.width} ${layout.height}`} aria-hidden="true">
        <defs>
          <marker
            id={`compact-arrow-${markerId}`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--diagram-accent)" />
          </marker>
        </defs>

        {layout.connectors.map((connector) => (
          <g key={connector.id}>
            <path
              d={connector.path}
              className="compact-branch-path"
              markerEnd={`url(#compact-arrow-${markerId})`}
            />
            {connector.label && (
              <text x={connector.labelX} y={connector.labelY} className="compact-branch-edge-label">
                {connector.label}
              </text>
            )}
          </g>
        ))}

        {layout.nodes.map((node) => (
          <g key={node.id}>
            {node.shape === 'diamond' ? (
              <polygon
                points={[
                  `${node.x + node.width / 2},${node.y}`,
                  `${node.x + node.width},${node.y + node.height / 2}`,
                  `${node.x + node.width / 2},${node.y + node.height}`,
                  `${node.x},${node.y + node.height / 2}`,
                ].join(' ')}
                className="compact-branch-shape"
              />
            ) : (
              <rect
                x={node.x}
                y={node.y}
                width={node.width}
                height={node.height}
                rx="12"
                className="compact-branch-shape"
              />
            )}
            <text
              x={node.x + node.width / 2}
              y={node.y + node.height / 2}
              className="compact-branch-label"
            >
              {node.lines.map((line, index) => (
                <tspan
                  key={`${node.id}-compact-line-${index + 1}`}
                  x={node.x + node.width / 2}
                  dy={index === 0 ? `${-(node.lines.length - 1) * 0.5}em` : '1.1em'}
                >
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}

function BalancedFlowBlock({ chain }) {
  const balancedMarkerId = useId().replace(/[^a-z0-9_-]/gi, '')
  const balancedLayout = useMemo(() => {
    const balancedRowsResult = buildBalancedRows(chain)
    if (!balancedRowsResult.rowSize || balancedRowsResult.rows.length === 0) {
      return null
    }

    const boxWidth = 190
    const minBoxHeight = 56
    const lineHeight = 18
    const horizontalGap = 64
    const verticalGap = 44
    const paddingX = 16
    const paddingY = 16

    let currentY = paddingY
    const positionedRows = balancedRowsResult.rows.map((row) => {
      const rowOffset = row.direction === 'rtl' ? balancedRowsResult.rowSize - row.nodes.length : 0
      const preparedNodes = row.nodes.map((node, index) => {
        const lines = wrapBalancedLabel(node.label)
        const boxHeight = Math.max(minBoxHeight, 24 + lines.length * lineHeight)
        const visualColumn =
          rowOffset + (row.direction === 'rtl' ? row.nodes.length - 1 - index : index)
        const x = paddingX + visualColumn * (boxWidth + horizontalGap)

        return {
          ...node,
          lines,
          boxHeight,
          x,
        }
      })

      const rowHeight = Math.max(...preparedNodes.map((node) => node.boxHeight))
      const rowY = currentY

      const nodesWithY = preparedNodes.map((node) => ({
        ...node,
        y: rowY + (rowHeight - node.boxHeight) / 2,
      }))

      currentY += rowHeight + verticalGap
      return {
        direction: row.direction,
        nodes: nodesWithY,
        centerY: rowY + rowHeight / 2,
      }
    })

    const connectors = []
    positionedRows.forEach((row, rowIndex) => {
      row.nodes.forEach((node, nodeIndex) => {
        const nextNode = row.nodes[nodeIndex + 1]
        if (!nextNode) {
          return
        }

        if (row.direction === 'rtl') {
          connectors.push(`M ${node.x} ${row.centerY} L ${nextNode.x + boxWidth} ${row.centerY}`)
          return
        }

        connectors.push(`M ${node.x + boxWidth} ${row.centerY} L ${nextNode.x} ${row.centerY}`)
      })

      const nextRow = positionedRows[rowIndex + 1]
      if (!nextRow) {
        return
      }

      const rowEnd = row.nodes[row.nodes.length - 1]
      const nextStart = nextRow.nodes[0]
      connectors.push(
        `M ${rowEnd.x + boxWidth / 2} ${rowEnd.y + rowEnd.boxHeight} L ${nextStart.x + boxWidth / 2} ${nextStart.y}`,
      )
    })

    const width =
      paddingX * 2
      + balancedRowsResult.rowSize * boxWidth
      + (balancedRowsResult.rowSize - 1) * horizontalGap
    const lastRow = positionedRows[positionedRows.length - 1]
    const lastNodeBottom = Math.max(...lastRow.nodes.map((node) => node.y + node.boxHeight))
    const height = lastNodeBottom + paddingY

    return {
      width,
      height,
      rows: positionedRows,
      connectors,
      boxWidth,
    }
  }, [chain])

  if (balancedLayout) {
    return (
      <div className="process-svg-wrap" role="img" aria-label="Balanced process view">
        <svg
          className="process-svg"
          viewBox={`0 0 ${balancedLayout.width} ${balancedLayout.height}`}
          aria-hidden="true"
        >
          <defs>
            <marker
              id={`arrow-${balancedMarkerId}`}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--diagram-accent)" />
            </marker>
          </defs>

          {balancedLayout.connectors.map((path, index) => (
            <path
              key={`connector-${index + 1}`}
              d={path}
              className="process-connector-path"
              markerEnd={`url(#arrow-${balancedMarkerId})`}
            />
          ))}

          {balancedLayout.rows.flatMap((row) =>
            row.nodes.map((node) => (
              <g key={node.id}>
                <rect
                  x={node.x}
                  y={node.y}
                  width={balancedLayout.boxWidth}
                  height={node.boxHeight}
                  rx="16"
                  className="process-box"
                />
                <text
                  x={node.x + balancedLayout.boxWidth / 2}
                  y={node.y + node.boxHeight / 2}
                  className="process-label"
                >
                  {node.lines.map((line, index) => (
                    <tspan
                      key={`${node.id}-line-${index + 1}`}
                      x={node.x + balancedLayout.boxWidth / 2}
                      dy={index === 0 ? `${-(node.lines.length - 1) * 0.55}em` : '1.15em'}
                    >
                      {line}
                    </tspan>
                  ))}
                </text>
              </g>
            )),
          )}
        </svg>
      </div>
    )
  }

  /* eslint-disable react-hooks/rules-of-hooks */
  const { rowSize, rows } = useMemo(() => buildBalancedRows(chain), [chain])
  const gridTemplateColumns = useMemo(() => {
    if (!rowSize) {
      return ''
    }

    return Array.from({ length: rowSize }, (_, index) =>
      index === rowSize - 1 ? 'minmax(140px, 1fr)' : 'minmax(140px, 1fr) 34px',
    ).join(' ')
  }, [rowSize])

  function getStepColumn(direction, nodeIndex) {
    if (direction === 'rtl') {
      return (rowSize - nodeIndex) * 2 - 1
    }

    return nodeIndex * 2 + 1
  }

  function getConnectorColumn(direction, nodeIndex) {
    if (direction === 'rtl') {
      return (rowSize - nodeIndex - 1) * 2
    }

    return nodeIndex * 2 + 2
  }

  function getDropColumn(direction) {
    return direction === 'rtl' ? 1 : rowSize * 2 - 1
  }

  return (
    <div className="process-grid" role="img" aria-label="Balanced process view">
      {rows.map((row, rowIndex) => (
        <div key={`row-${rowIndex + 1}`} className="process-row-wrap">
          <div
            className={row.direction === 'rtl' ? 'process-row process-row-rtl' : 'process-row'}
            style={{ gridTemplateColumns }}
          >
            {row.nodes.map((node, nodeIndex) => (
              <div key={node.id} className="process-step-wrap">
                <div
                  className="process-step"
                  style={{
                    gridColumn: String(getStepColumn(row.direction, nodeIndex)),
                    gridRow: '1',
                  }}
                >
                  {node.label}
                </div>
                {nodeIndex < row.nodes.length - 1 && (
                  <div
                    className={row.direction === 'rtl' ? 'process-arrow process-arrow-rtl' : 'process-arrow'}
                    style={{
                      gridColumn: String(getConnectorColumn(row.direction, nodeIndex)),
                      gridRow: '1',
                    }}
                    aria-hidden="true"
                  >
                    <span className="process-arrow-line" />
                    <span className="process-arrow-head">
                      {row.direction === 'rtl' ? '←' : '→'}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {rowIndex < rows.length - 1 && (
            <div
              className={row.direction === 'rtl' ? 'process-drop process-drop-left' : 'process-drop'}
              style={{
                gridTemplateColumns,
              }}
              aria-hidden="true"
            >
              <div
                className="process-drop-connector"
                style={{ gridColumn: String(getDropColumn(row.direction)) }}
              >
                <span className="process-drop-line" />
                <span className="process-drop-head">↓</span>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
  /* eslint-enable react-hooks/rules-of-hooks */
}

function MermaidBlock({ chart, themeMode }) {
  const reactId = useId()
  const elementId = useRef(`mermaid-${reactId.replace(/[^a-z0-9_-]/gi, '')}`)
  const [layoutMode, setLayoutMode] = useState('compact')
  const [zoomLevel, setZoomLevel] = useState(1)
  const [renderedVariants, setRenderedVariants] = useState({})
  const [error, setError] = useState('')
  const mermaidConfig = useMemo(() => getMermaidConfig(themeMode), [themeMode])
  const diagramKind = useMemo(() => {
    const source = chart.trimStart()
    if (/^(flowchart|graph)\s+/i.test(source)) {
      return 'flowchart'
    }

    if (/^classDiagram\b/i.test(source)) {
      return 'class'
    }

    if (/^erDiagram\b/i.test(source)) {
      return 'er'
    }

    return 'other'
  }, [chart])
  const isFlowchart = diagramKind === 'flowchart'
  const isStructureDiagram = diagramKind === 'class' || diagramKind === 'er'
  const balancedChain = useMemo(() => (isFlowchart ? parseFlowchartChain(chart) : null), [chart, isFlowchart])
  const horizontalChart = useMemo(() => {
    if (diagramKind === 'flowchart') {
      return replaceFlowchartDirection(chart, 'LR')
    }

    if (diagramKind === 'class') {
      return replaceMermaidDirection(chart, 'classDiagram', 'LR')
    }

    if (diagramKind === 'er') {
      return replaceMermaidDirection(chart, 'erDiagram', 'LR')
    }

    return chart
  }, [chart, diagramKind])
  const verticalChart = useMemo(() => {
    if (diagramKind === 'flowchart') {
      return replaceFlowchartDirection(chart, 'TD')
    }

    if (diagramKind === 'class') {
      return replaceMermaidDirection(chart, 'classDiagram', 'TB')
    }

    if (diagramKind === 'er') {
      return replaceMermaidDirection(chart, 'erDiagram', 'TB')
    }

    return chart
  }, [chart, diagramKind])
  const compactStructureChart = useMemo(() => {
    if (!isStructureDiagram) {
      return chart
    }

    return horizontalChart
  }, [chart, horizontalChart, isStructureDiagram])
  const hasBalancedLayout = Boolean(balancedChain?.length)
  const showCompactControl = isFlowchart && hasBalancedLayout

  useEffect(() => {
    if (showCompactControl) {
      setLayoutMode('compact')
      return
    }

    if (isStructureDiagram) {
      setLayoutMode('horizontal')
      return
    }

    if (isFlowchart) {
      setLayoutMode('vertical')
    }
  }, [hasBalancedLayout, isFlowchart, isStructureDiagram, showCompactControl])

  useEffect(() => {
    let active = true

    async function renderDiagram() {
      try {
        const originalCacheKey = `${themeMode}::original::${chart}`
        const originalPromise = renderMermaidSvg(
          `${elementId.current}-original`,
          chart,
          mermaidConfig,
          originalCacheKey,
        )
        const horizontalPromise =
          horizontalChart !== chart
            ? renderMermaidSvg(
                `${elementId.current}-horizontal`,
                horizontalChart,
                mermaidConfig,
                `${themeMode}::horizontal::${horizontalChart}`,
              )
            : null
        const verticalPromise =
          (isStructureDiagram || isFlowchart) && verticalChart !== chart
            ? renderMermaidSvg(
                `${elementId.current}-vertical`,
                verticalChart,
                mermaidConfig,
                `${themeMode}::vertical::${verticalChart}`,
              )
            : null
        const compactPromise =
          isStructureDiagram && compactStructureChart !== chart && compactStructureChart !== horizontalChart
            ? renderMermaidSvg(
                `${elementId.current}-compact`,
                compactStructureChart,
                mermaidConfig,
                `${themeMode}::compact::${compactStructureChart}`,
              )
            : null

        const [originalResult, horizontalResult, verticalResult, compactResult] = await Promise.all([
          originalPromise,
          horizontalPromise,
          verticalPromise,
          compactPromise,
        ])

        if (active) {
          const nextVariants = {
            original: originalResult,
          }

          if (horizontalResult) {
            nextVariants.horizontal = horizontalResult
          }
          else if (isStructureDiagram || isFlowchart) {
            nextVariants.horizontal = originalResult
          }

          if (isStructureDiagram) {
            nextVariants.vertical = verticalResult || originalResult
          }
          else if (isFlowchart) {
            nextVariants.vertical = verticalResult || originalResult
          }

          if (compactResult) {
            nextVariants.compact = compactResult
          }
          else if (isStructureDiagram) {
            nextVariants.compact = nextVariants.horizontal ?? originalResult
          }

          setRenderedVariants(nextVariants)
          setError('')
        }
      }
      catch (renderError) {
        if (active) {
          setError(renderError instanceof Error ? renderError.message : 'Unable to render Mermaid diagram.')
          setRenderedVariants({})
        }
      }
    }

    renderDiagram()

    return () => {
      active = false
    }
  }, [
    chart,
    compactStructureChart,
    elementId,
    hasBalancedLayout,
    horizontalChart,
    isFlowchart,
    isStructureDiagram,
    mermaidConfig,
    themeMode,
    verticalChart,
  ])

  const activeVariant = useMemo(() => {
    const originalSvg = renderedVariants.original
    const horizontalSvg = renderedVariants.horizontal
    const verticalSvg = renderedVariants.vertical
    const compactSvg = renderedVariants.compact

    if (!originalSvg) {
      return null
    }

    if (isStructureDiagram) {
      if (layoutMode === 'vertical') {
        return verticalSvg ? 'vertical' : 'original'
      }

      if (layoutMode === 'horizontal') {
        return horizontalSvg ? 'horizontal' : 'original'
      }

      return compactSvg ? 'compact' : horizontalSvg ? 'horizontal' : 'original'
    }

    if (layoutMode === 'vertical') {
      return verticalSvg ? 'vertical' : 'original'
    }

    if (layoutMode === 'horizontal') {
      return horizontalSvg ? 'horizontal' : 'original'
    }

    if (hasBalancedLayout) {
      return 'balanced'
    }

    return 'original'
  }, [hasBalancedLayout, isStructureDiagram, layoutMode, renderedVariants])

  const activeSvg =
    (activeVariant && renderedVariants[activeVariant]) || renderedVariants.original || ''
  const zoomPercent = Math.round(zoomLevel * 100)
  const zoomStageStyle = {
    width: `${zoomPercent}%`,
  }
  const diagramCardClass = [
    'diagram-card',
    activeVariant === 'horizontal' ? 'diagram-card-wide' : '',
    isStructureDiagram && activeVariant === 'compact' ? 'diagram-card-structure-compact' : '',
    isStructureDiagram && activeVariant === 'horizontal' ? 'diagram-card-structure-horizontal' : '',
    isStructureDiagram && activeVariant === 'vertical' ? 'diagram-card-structure-vertical' : '',
  ]
    .filter(Boolean)
    .join(' ')

  if (error) {
    return (
      <div className="diagram-card diagram-card-error">
        <p className="diagram-label">Mermaid preview unavailable</p>
        <pre>{error}</pre>
      </div>
    )
  }

  if (!activeSvg) {
    return (
      <div className="diagram-card diagram-card-loading">
        <p className="diagram-label">Rendering diagram...</p>
      </div>
    )
  }

  return (
    <div className={diagramCardClass}>
      {(isFlowchart || isStructureDiagram) && (
        <div className="diagram-toolbar">
          {showCompactControl && (
            <button
              type="button"
              className={layoutMode === 'compact' ? 'diagram-toggle active' : 'diagram-toggle'}
              onClick={() => setLayoutMode('compact')}
            >
              Compact
            </button>
          )}
          <button
            type="button"
            className={layoutMode === 'vertical' ? 'diagram-toggle active' : 'diagram-toggle'}
            onClick={() => setLayoutMode('vertical')}
          >
            Vertical
          </button>
          <button
            type="button"
            className={layoutMode === 'horizontal' ? 'diagram-toggle active' : 'diagram-toggle'}
            onClick={() => setLayoutMode('horizontal')}
          >
            Horizontal
          </button>
          <div className="diagram-zoom-controls" role="group" aria-label="Diagram zoom">
            <button
              type="button"
              className="diagram-toggle"
              onClick={() => setZoomLevel((current) => Math.max(0.4, Number((current - 0.1).toFixed(2))))}
            >
              -
            </button>
            <button
              type="button"
              className={zoomLevel === 1 ? 'diagram-toggle active' : 'diagram-toggle'}
              onClick={() => setZoomLevel(1)}
            >
              {zoomPercent}%
            </button>
            <button
              type="button"
              className="diagram-toggle"
              onClick={() => setZoomLevel((current) => Math.min(1.8, Number((current + 0.1).toFixed(2))))}
            >
              +
            </button>
          </div>
        </div>
      )}
      <div className="diagram-viewport">
        <div className="diagram-zoom-stage" style={zoomStageStyle}>
          {activeVariant === 'balanced' && balancedChain ? (
            <BalancedFlowBlock chain={balancedChain} />
          ) : (
            <div className="diagram-svg-stage" dangerouslySetInnerHTML={{ __html: activeSvg }} />
          )}
        </div>
      </div>
    </div>
  )
}

function getInitialViewerState() {
  if (typeof window === 'undefined') {
    return {
      booklet: '',
      section: '',
    }
  }

  const params = new URLSearchParams(window.location.search)
  return {
    booklet: params.get('booklet') ?? '',
    section: params.get('section') ?? '',
  }
}

function removeLeadingTitle(markdown) {
  return markdown.replace(/^#\s+.+\n+/, '')
}

function removeLeadingSectionTitle(markdown) {
  return markdown.replace(/^##\s+.+\n+/, '')
}

function removeLeadingHeading(markdown, level) {
  const headingPrefix = '#'.repeat(level)
  const pattern = new RegExp(`^${headingPrefix}\\s+.+\\n+`)
  return markdown.replace(pattern, '')
}

function stripInlineMarkdown(text) {
  return String(text ?? '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .trim()
}

function _markdownToClipboardText(markdown) {
  function _formatClipboardListLine(line) {
    const unorderedMatch = line.match(/^(\s*)[-*]\s+(.*)$/)
    if (unorderedMatch) {
      const indentLevel = Math.floor((unorderedMatch[1] ?? '').length / 2)
      const indent = '  '.repeat(indentLevel)
      const bullet = indentLevel > 0 ? '◦ ' : '• '
      return `${indent}${bullet}${unorderedMatch[2]}`
    }

    const orderedMatch = line.match(/^(\s*)\d+\.\s+(.*)$/)
    if (orderedMatch) {
      const indentLevel = Math.floor((orderedMatch[1] ?? '').length / 2)
      const indent = '  '.repeat(indentLevel)
      const bullet = indentLevel > 0 ? '◦ ' : '• '
      return `${indent}${bullet}${orderedMatch[2]}`
    }

    return line
  }

  return String(markdown ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/^###?\s+/gm, '')
    .replace(/^-\s+/gm, '• ')
    .replace(/^\*\s+/gm, '• ')
    .replace(/^\d+\.\s+/gm, '• ')
    .replace(/```[\s\S]*?```/g, (block) =>
      block
        .replace(/^```[^\n]*\n?/, '')
        .replace(/\n?```$/, '')
        .trim(),
    )
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .split('\n')
    .map((line) => stripInlineMarkdown(line))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function markdownToClipboardTextStructured(markdown) {
  function formatClipboardListLine(line) {
    const unorderedMatch = line.match(/^(\s*)[-*]\s+(.*)$/)
    if (unorderedMatch) {
      const indentLevel = Math.floor((unorderedMatch[1] ?? '').length / 2)
      const indent = '  '.repeat(indentLevel)
      const bullet = indentLevel > 0 ? '\u25E6 ' : '\u2022 '
      return `${indent}${bullet}${unorderedMatch[2]}`
    }

    const orderedMatch = line.match(/^(\s*)\d+\.\s+(.*)$/)
    if (orderedMatch) {
      const indentLevel = Math.floor((orderedMatch[1] ?? '').length / 2)
      const indent = '  '.repeat(indentLevel)
      const bullet = indentLevel > 0 ? '\u25E6 ' : '\u2022 '
      return `${indent}${bullet}${orderedMatch[2]}`
    }

    return line
  }

  return String(markdown ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/^###?\s+/gm, '')
    .replace(/```[\s\S]*?```/g, (block) =>
      block
        .replace(/^```[^\n]*\n?/, '')
        .replace(/\n?```$/, '')
        .trim(),
    )
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .split('\n')
    .map((line) => formatClipboardListLine(line))
    .map((line) => stripInlineMarkdown(line))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function renderInlineClipboardHtml(text) {
  const normalized = String(text ?? '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
  const segments = normalized.split(/(`[^`]*`)/g)

  return segments
    .map((segment) => {
      if (segment.startsWith('`') && segment.endsWith('`')) {
        return `<code>${escapeHtml(segment.slice(1, -1))}</code>`
      }

      return escapeHtml(segment)
    })
    .join('')
}

function markdownToClipboardHtml(markdown) {
  const normalized = String(markdown ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/^###?\s+/gm, '')
    .replace(/```[\s\S]*?```/g, (block) => {
      const content = block
        .replace(/^```[^\n]*\n?/, '')
        .replace(/\n?```$/, '')
        .trim()

      return content ? `\n${content}\n` : '\n'
    })

  const lines = normalized.split('\n')
  const html = []
  let currentListLevel = 0
  const openedItemAtLevel = []
  let paragraphBuffer = []

  function flushParagraph() {
    if (!paragraphBuffer.length) {
      return
    }

    html.push(`<p>${renderInlineClipboardHtml(paragraphBuffer.join(' '))}</p>`)
    paragraphBuffer = []
  }

  function closeListToLevel(targetLevel) {
    while (currentListLevel > targetLevel) {
      if (openedItemAtLevel[currentListLevel - 1]) {
        html.push('</li>')
        openedItemAtLevel[currentListLevel - 1] = false
      }
      html.push('</ul>')
      currentListLevel -= 1
    }
  }

  for (const line of lines) {
    const trimmed = line.trim()
    const listMatch = line.match(/^(\s*)[-*]\s+(.*)$/) || line.match(/^(\s*)\d+\.\s+(.*)$/)

    if (!trimmed) {
      flushParagraph()
      closeListToLevel(0)
      continue
    }

    if (listMatch) {
      flushParagraph()

      const indentSpaces = listMatch[1] ?? ''
      const rawLevel = Math.floor(indentSpaces.length / 2)
      const level = Math.max(1, rawLevel + 1)
      const content = listMatch[2] ?? ''

      while (currentListLevel < level) {
        html.push('<ul>')
        openedItemAtLevel[currentListLevel] = false
        currentListLevel += 1
      }

      closeListToLevel(level)

      if (openedItemAtLevel[level - 1]) {
        html.push('</li>')
      }

      html.push(`<li>${renderInlineClipboardHtml(content)}`)
      openedItemAtLevel[level - 1] = true
      continue
    }

    if (currentListLevel > 0 && openedItemAtLevel[currentListLevel - 1]) {
      html.push(`<div>${renderInlineClipboardHtml(trimmed)}</div>`)
      continue
    }

    paragraphBuffer.push(trimmed)
  }

  flushParagraph()
  closeListToLevel(0)

  return html.join('')
}

function buildTaskClipboardHtml(task) {
  const goalHtml = `<p><strong>Goal:</strong></p><p>${renderInlineClipboardHtml(task.goal)}</p>`
  const descriptionHtml = `<p><strong>Description:</strong></p><p>${renderInlineClipboardHtml(task.description)}</p>`
  const implementationHtml = task.implementationMarkdown
    ? markdownToClipboardHtml(task.implementationMarkdown)
    : '<p>None provided.</p>'

  return [
    '<div>',
    goalHtml,
    descriptionHtml,
    '<p><strong>Implementation Notes:</strong></p>',
    implementationHtml,
    '</div>',
  ].join('')
}

function splitLeadingParagraph(markdown) {
  const trimmed = markdown.trimStart()
  if (!trimmed) {
    return { leadingParagraph: '', remainingMarkdown: '' }
  }

  const blocks = trimmed.split(/\n\s*\n/)
  const [firstBlock = '', ...remainingBlocks] = blocks
  const normalizedFirstBlock = firstBlock.trim()

  if (
    !normalizedFirstBlock
    || normalizedFirstBlock.startsWith('#')
    || normalizedFirstBlock.startsWith('```')
    || normalizedFirstBlock.startsWith('- ')
    || normalizedFirstBlock.startsWith('* ')
    || normalizedFirstBlock.startsWith('|')
    || /^\d+\.\s/.test(normalizedFirstBlock)
  ) {
    return {
      leadingParagraph: '',
      remainingMarkdown: trimmed,
    }
  }

  return {
    leadingParagraph: normalizedFirstBlock,
    remainingMarkdown: remainingBlocks.join('\n\n').trim(),
  }
}

function splitMarkdownSections(markdown) {
  const source = removeLeadingTitle(markdown)
  const lines = source.split('\n')
  const sections = []
  let currentTitle = null
  let currentLines = []
  let inCodeFence = false

  function pushSection(title, sectionLines) {
    const content = sectionLines.join('\n').trim()
    if (!content) {
      return
    }

    sections.push({
      id: slugify(title) || `section-${sections.length + 1}`,
      title,
      markdown: content,
    })
  }

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeFence = !inCodeFence
    }

    const headingMatch = !inCodeFence ? line.match(/^##\s+(.+)$/) : null
    if (headingMatch) {
      if (currentTitle === null) {
        pushSection('Overview', currentLines)
      }
      else {
        pushSection(currentTitle, currentLines)
      }

      currentTitle = headingMatch[1].trim()
      currentLines = [line]
      continue
    }

    currentLines.push(line)
  }

  if (currentTitle === null) {
    pushSection('Document', currentLines)
  }
  else {
    pushSection(currentTitle, currentLines)
  }

  return sections
}

function splitMarkdownByHeadingLevel(markdown, level) {
  const source = markdown.trim()
  if (!source) {
    return {
      intro: '',
      sections: [],
    }
  }

  const headingPrefix = '#'.repeat(level)
  const headingPattern = new RegExp(`^${headingPrefix}\\s+(.+)$`)
  const lines = source.split('\n')
  const sections = []
  let currentTitle = null
  let currentLines = []
  let introLines = []
  let inCodeFence = false

  function pushSection(title, sectionLines) {
    const content = sectionLines.join('\n').trim()
    if (!title || !content) {
      return
    }

    sections.push({
      id: slugify(title) || `block-${sections.length + 1}`,
      title,
      markdown: content,
    })
  }

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeFence = !inCodeFence
    }

    const headingMatch = !inCodeFence ? line.match(headingPattern) : null
    if (headingMatch) {
      if (currentTitle === null) {
        introLines = currentLines
      }
      else {
        pushSection(currentTitle, currentLines)
      }

      currentTitle = headingMatch[1].trim()
      currentLines = [line]
      continue
    }

    currentLines.push(line)
  }

  if (currentTitle === null) {
    return {
      intro: currentLines.join('\n').trim(),
      sections: [],
    }
  }

  pushSection(currentTitle, currentLines)

  return {
    intro: introLines.join('\n').trim(),
    sections,
  }
}

function parseSuggestedTasksSection(markdown) {
  const source = markdown.trim()
  if (!source) {
    return {
      contentMarkdown: '',
      tasks: [],
    }
  }

  const lines = source.split('\n')
  const markerIndex = lines.findIndex((line) => line.trim() === '**Suggested tasks**')
  if (markerIndex === -1) {
    return {
      contentMarkdown: source,
      tasks: [],
    }
  }

  const contentMarkdown = lines.slice(0, markerIndex).join('\n').trim()
  const taskLines = lines.slice(markerIndex + 1)
  const tasks = []
  let currentTask = null
  let buffer = []

  function pushTask() {
    if (!currentTask) {
      return
    }

    const blockLines = buffer.map((line) => line.replace(/^\s{3}/, ''))
    let goal = ''
    let effort = ''
    let descriptionLines = []
    let implementationLines = []
    let mode = 'description'

    for (const rawLine of blockLines) {
      const line = rawLine.trimEnd()
      const trimmed = line.trim()

      if (!trimmed) {
        if (mode === 'description' && descriptionLines.length > 0) {
          descriptionLines.push('')
        }
        if (mode === 'implementation' && implementationLines.length > 0) {
          implementationLines.push('')
        }
        continue
      }

      if (trimmed.startsWith('Goal:')) {
        goal = trimmed.replace(/^Goal:\s*/, '').trim()
        mode = 'description'
        continue
      }

      if (trimmed.startsWith('Estimated effort:')) {
        effort = stripInlineMarkdown(trimmed.replace(/^Estimated effort:\s*/, ''))
        continue
      }

      if (trimmed === 'Description:') {
        mode = 'description'
        continue
      }

      if (trimmed === 'Implementation notes:' || trimmed === 'Implementation Guide:') {
        mode = 'implementation'
        continue
      }

      if (mode === 'implementation') {
        implementationLines.push(line)
        continue
      }

      descriptionLines.push(line)
    }

    const cleanedDescription = descriptionLines.join('\n').trim()
    const fallbackDescription = goal
      ? `Implements ${stripInlineMarkdown(currentTask.title)} so the workflow can achieve: ${goal}`
      : `Implements ${stripInlineMarkdown(currentTask.title)} within this PBI.`

    tasks.push({
      id: `${slugify(currentTask.title) || `task-${tasks.length + 1}`}-${tasks.length + 1}`,
      title: currentTask.title,
      effort: effort || 'Estimate needed',
      goal: goal || 'Goal not specified.',
      description: cleanedDescription || fallbackDescription,
      implementationMarkdown: implementationLines.join('\n').trim(),
    })
  }

  for (const line of taskLines) {
    const match = line.match(/^\d+\.\s+\*\*(.+?)\*\*\s*$/)
    if (match) {
      pushTask()
      currentTask = { title: match[1].trim() }
      buffer = []
      continue
    }

    if (currentTask) {
      buffer.push(line)
    }
  }

  pushTask()

  return {
    contentMarkdown,
    tasks,
  }
}

function MarkdownHeading({ level, children }) {
  const TagName = `h${level}`
  const text = flattenText(children)
  const id = slugify(text)

  return (
    <TagName id={id}>
      <a href={`#${id}`}>{children}</a>
    </TagName>
  )
}

function MarkdownDocument({ markdown, themeMode }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({ children }) => <MarkdownHeading level={1}>{children}</MarkdownHeading>,
        h2: ({ children }) => <MarkdownHeading level={2}>{children}</MarkdownHeading>,
        h3: ({ children }) => <MarkdownHeading level={3}>{children}</MarkdownHeading>,
        code({ className, children, ...props }) {
          const language = className?.replace('language-', '') ?? ''
          const value = String(children).replace(/\n$/, '')

          if (language === 'mermaid') {
            return <MermaidBlock chart={value} themeMode={themeMode} />
          }

          return (
            <code className={className} {...props}>
              {children}
            </code>
          )
        },
        pre({ children }) {
          const codeChild = Children.toArray(children)[0]
          if (isValidElement(codeChild) && codeChild.props.className?.includes('language-mermaid')) {
            return <>{children}</>
          }

          return <pre>{children}</pre>
        },
      }}
    >
      {markdown}
    </ReactMarkdown>
  )
}

function NotesTable({ notes, onDeleteNote, deletingNoteId }) {
  if (!notes.length) {
    return null
  }

  return (
    <section className="notes-panel">
      <div className="notes-panel-header">
        <h3>Open notes</h3>
      </div>

      <div className="notes-table-wrap">
        <table className="notes-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Note</th>
              <th>Added</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {notes.map((note) => (
              <tr key={note.id}>
                <td>{note.category === 'viewer-fix' ? 'Viewer fix' : 'Requirement'}</td>
                <td>{note.text}</td>
                <td>{formatDate(note.createdAt)}</td>
                <td>
                  <button
                    type="button"
                    className="notes-action-button"
                    disabled={deletingNoteId === note.id}
                    onClick={() => onDeleteNote(note.id)}
                  >
                    {deletingNoteId === note.id ? 'Removing...' : 'Delete'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function NoteModal({
  isOpen,
  sectionTitle,
  category,
  text,
  onCategoryChange,
  onTextChange,
  onClose,
  onSubmit,
  isSaving,
}) {
  if (!isOpen) {
    return null
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="note-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <p className="eyebrow">Section note</p>
            <h3 id="note-modal-title">Add a note for {sectionTitle}</h3>
          </div>
          <button type="button" className="modal-close-button" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="modal-form">
          <label className="modal-field">
            <span>Note type</span>
            <select value={category} onChange={(event) => onCategoryChange(event.target.value)}>
              <option value="requirement">Requirement</option>
              <option value="viewer-fix">Viewer fix</option>
            </select>
          </label>

          <label className="modal-field">
            <span>Details</span>
            <textarea
              rows="6"
              value={text}
              onChange={(event) => onTextChange(event.target.value)}
              placeholder="Describe the requirement change or what is broken on this page."
            />
          </label>
        </div>

        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="primary-button" disabled={isSaving || !text.trim()} onClick={onSubmit}>
            {isSaving ? 'Saving...' : 'Save note'}
          </button>
        </div>
      </div>
    </div>
  )
}

function QuestionsPanel({
  questions,
  drafts,
  loading,
  savingQuestionId,
  ignoringQuestionId,
  onDraftChange,
  onSaveQuestion,
  onIgnoreQuestion,
}) {
  function isBypassedStatus(status) {
    return status === 'bypassed' || status === 'ignored'
  }

  function getQuestionStatusLabel(status) {
    if (status === 'answered') {
      return 'Answered'
    }

    if (isBypassedStatus(status)) {
      return 'Bypassed'
    }

    return 'Open'
  }

  if (loading) {
    return (
      <section className="questions-panel">
        <p className="empty-copy">Loading questions...</p>
      </section>
    )
  }

  if (!questions.length) {
    return (
      <section className="questions-panel">
        <h2>Questions</h2>
        <p className="empty-copy">No open AI questions for this booklet yet.</p>
      </section>
    )
  }

  return (
    <section className="questions-panel">
      <div className="questions-panel-header">
        <div>
          <h3>Open questions</h3>
          <p className="questions-panel-copy">
            Answer these open design or requirement questions, or bypass them for now, so Codex can use them in the next update pass.
          </p>
        </div>
      </div>

      <div className="questions-table-wrap">
        <table className="questions-table">
          <thead>
            <tr>
              <th>Question</th>
              <th>Your answer</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {questions.map((question) => (
              <tr
                key={question.id}
                className={
                  isBypassedStatus(question.status)
                    ? 'question-row question-row-ignored'
                    : question.status === 'answered'
                      ? 'question-row question-row-answered'
                      : 'question-row'
                }
              >
                <td>{question.question}</td>
                <td>
                  <textarea
                    className="question-answer-input"
                    rows="4"
                    value={drafts[question.id] ?? ''}
                    onChange={(event) => onDraftChange(question.id, event.target.value)}
                    placeholder="Type your answer here."
                  />
                </td>
                <td>
                  <span
                    className={
                      isBypassedStatus(question.status)
                        ? 'question-status-badge question-status-badge-ignored'
                        : question.status === 'answered'
                          ? 'question-status-badge question-status-badge-answered'
                          : 'question-status-badge question-status-badge-open'
                    }
                  >
                    {getQuestionStatusLabel(question.status)}
                  </span>
                </td>
                <td>
                  <div className="question-actions">
                    <button
                      type="button"
                      className="primary-button"
                      disabled={savingQuestionId === question.id}
                      onClick={() => onSaveQuestion(question.id)}
                    >
                      {savingQuestionId === question.id ? 'Saving...' : 'Save'}
                    </button>
                    <button
                      type="button"
                      className="notes-action-button"
                      disabled={ignoringQuestionId === question.id || isBypassedStatus(question.status)}
                      onClick={() => onIgnoreQuestion(question.id)}
                    >
                      {ignoringQuestionId === question.id
                        ? 'Bypassing...'
                        : isBypassedStatus(question.status)
                          ? 'Bypassed'
                          : 'Bypass'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function parseEffortHours(value) {
  if (!value) {
    return 0
  }

  const match = String(value).match(/(\d+(?:\.\d+)?)/)
  return match ? Number(match[1]) : 0
}

function PbiImplementationPlanPanel({ markdown, themeMode }) {
  const { intro, sections } = useMemo(() => splitMarkdownByHeadingLevel(markdown, 3), [markdown])
  const [activePbiId, setActivePbiId] = useState(sections[0]?.id ?? '')
  const [copiedTaskId, setCopiedTaskId] = useState('')
  const [copiedTaskTitleId, setCopiedTaskTitleId] = useState('')

  useEffect(() => {
    if (!sections.length) {
      setActivePbiId('')
      return
    }

    if (!sections.some((section) => section.id === activePbiId)) {
      setActivePbiId(sections[0].id)
    }
  }, [activePbiId, sections])

  const activePbi = sections.find((section) => section.id === activePbiId) ?? sections[0] ?? null
  const activePbiMarkdown = activePbi ? removeLeadingHeading(activePbi.markdown, 3) : ''
  const { contentMarkdown, tasks } = useMemo(
    () => parseSuggestedTasksSection(activePbiMarkdown),
    [activePbiMarkdown],
  )
  const totalTaskHours = useMemo(
    () => tasks.reduce((sum, task) => sum + parseEffortHours(task.effort), 0),
    [tasks],
  )
  const totalTaskHoursLabel =
    totalTaskHours > 0 ? `${Number.isInteger(totalTaskHours) ? totalTaskHours : totalTaskHours.toFixed(1)} hrs` : ''

  function getTabLabel(title) {
    const parts = String(title).split('|').map((part) => part.trim()).filter(Boolean)
    if (parts.length >= 2) {
      return `${parts[0]} · ${parts[1]}`
    }

    return title
  }

  function TaskCopyIcon() {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        <path d="M5 2.5A1.5 1.5 0 0 1 6.5 1h5A1.5 1.5 0 0 1 13 2.5v7A1.5 1.5 0 0 1 11.5 11h-5A1.5 1.5 0 0 1 5 9.5z" />
        <path d="M3 5.5A1.5 1.5 0 0 1 4.5 4H5v1H4.5a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .5.5h5a.5.5 0 0 0 .5-.5V12h1v.5A1.5 1.5 0 0 1 9.5 14h-5A1.5 1.5 0 0 1 3 12.5z" />
      </svg>
    )
  }

  async function handleCopyTask(task) {
    const implementationNotes = markdownToClipboardTextStructured(task.implementationMarkdown)
    const htmlPayload = buildTaskClipboardHtml(task)
    const payload = [
      '**Goal:**',
      task.goal,
      '',
      '**Description:**',
      task.description,
      '',
      '**Implementation Notes:**',
      implementationNotes || 'None provided.',
    ].join('\n')

    try {
      if (
        typeof navigator !== 'undefined'
        && navigator.clipboard?.write
        && typeof ClipboardItem !== 'undefined'
      ) {
        await navigator.clipboard.write([
          new ClipboardItem({
            'text/plain': new Blob([payload], { type: 'text/plain' }),
            'text/html': new Blob([htmlPayload], { type: 'text/html' }),
          }),
        ])
      }
      else if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(payload)
      }
      else if (typeof document !== 'undefined') {
        const textarea = document.createElement('textarea')
        textarea.value = payload
        textarea.setAttribute('readonly', '')
        textarea.style.position = 'absolute'
        textarea.style.left = '-9999px'
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
      }
      else {
        throw new Error('Clipboard not available.')
      }

      setCopiedTaskId(task.id)
      window.setTimeout(() => {
        setCopiedTaskId((current) => (current === task.id ? '' : current))
      }, 1800)
    }
    catch (error) {
      console.error('Unable to copy task requirements.', error)
    }
  }

  async function handleCopyTaskTitle(task) {
    const payload = task.title || ''

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(payload)
      }
      else if (typeof document !== 'undefined') {
        const textarea = document.createElement('textarea')
        textarea.value = payload
        textarea.setAttribute('readonly', '')
        textarea.style.position = 'absolute'
        textarea.style.left = '-9999px'
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
      }
      else {
        throw new Error('Clipboard not available.')
      }

      setCopiedTaskTitleId(task.id)
      window.setTimeout(() => {
        setCopiedTaskTitleId((current) => (current === task.id ? '' : current))
      }, 1800)
    }
    catch (error) {
      console.error('Unable to copy task title.', error)
    }
  }

  return (
    <section className="pbi-plan-panel">
      {intro && (
        <div className="pbi-plan-intro">
          <MarkdownDocument markdown={intro} themeMode={themeMode} />
        </div>
      )}

      {sections.length > 0 && (
        <>
          <div className="pbi-tabs" role="tablist" aria-label="PBI implementation tabs">
            {sections.map((section) => (
              <button
                key={section.id}
                type="button"
                role="tab"
                aria-selected={section.id === activePbiId}
                className={section.id === activePbiId ? 'pbi-tab active' : 'pbi-tab'}
                onClick={() => setActivePbiId(section.id)}
              >
                {getTabLabel(section.title)}
              </button>
            ))}
          </div>

          {activePbi && (
            <div className="pbi-plan-card">
              <div className="pbi-plan-header">
                <h3>{activePbi.title}</h3>
                {totalTaskHoursLabel && (
                  <div className="pbi-plan-estimate" aria-label={`Total estimated effort ${totalTaskHoursLabel}`}>
                    {totalTaskHoursLabel}
                  </div>
                )}
              </div>
              {contentMarkdown && (
                <MarkdownDocument markdown={contentMarkdown} themeMode={themeMode} />
              )}
              {tasks.length > 0 && (
                <div className="pbi-task-list">
                  {tasks.map((task) => (
                    <article key={task.id} className="pbi-task-card">
                      <div className="pbi-task-header">
                        <div className="pbi-task-title-row">
                          <h4
                            className={
                              copiedTaskTitleId === task.id
                                ? 'pbi-task-title is-copied'
                                : 'pbi-task-title'
                            }
                            title={copiedTaskTitleId === task.id ? 'Title copied' : 'Double-click to copy title'}
                            onDoubleClick={() => handleCopyTaskTitle(task)}
                          >
                            {task.title}
                          </h4>
                          <button
                            type="button"
                            className={
                              copiedTaskId === task.id
                                ? 'pbi-task-copy-icon-button is-copied'
                                : 'pbi-task-copy-icon-button'
                            }
                            aria-label={`Copy requirements for ${task.title}`}
                            title={copiedTaskId === task.id ? 'Copied' : 'Copy requirements'}
                            onClick={() => handleCopyTask(task)}
                          >
                            <TaskCopyIcon />
                          </button>
                        </div>
                        <div className="pbi-task-meta">
                          <div className="pbi-task-estimate" aria-label={`Estimated effort ${task.effort}`}>
                            {task.effort}
                          </div>
                        </div>
                      </div>

                      <div className="pbi-task-section">
                        <p className="pbi-task-label">Goal:</p>
                        <p className="pbi-task-copy">{task.goal}</p>
                      </div>

                      <div className="pbi-task-section">
                        <p className="pbi-task-label">Description:</p>
                        <p className="pbi-task-copy">{task.description}</p>
                      </div>

                      {task.implementationMarkdown && (
                        <div className="pbi-task-section">
                          <p className="pbi-task-label">Implementation Guide:</p>
                          <div className="pbi-task-guide">
                            <MarkdownDocument markdown={task.implementationMarkdown} themeMode={themeMode} />
                          </div>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </section>
  )
}

function App() {
  const OPEN_QUESTIONS_SECTION_ID = '14-open-questions-and-design-assumptions'
  const PBI_IMPLEMENTATION_SECTION_ID = '13-pbi-implementation-plan'
  const initialViewerState = useMemo(() => getInitialViewerState(), [])
  const initialBookletId = initialViewerState.booklet
  const initialSectionId = initialViewerState.section
  const [themeMode, setThemeMode] = useState(getInitialThemeMode)
  const [booklets, setBooklets] = useState([])
  const [selectedId, setSelectedId] = useState(initialBookletId)
  const [selectedBooklet, setSelectedBooklet] = useState(null)
  const [activeSectionId, setActiveSectionId] = useState(initialSectionId)
  const [loadingList, setLoadingList] = useState(true)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [notes, setNotes] = useState([])
  const [loadingNotes, setLoadingNotes] = useState(false)
  const [questions, setQuestions] = useState([])
  const [loadingQuestions, setLoadingQuestions] = useState(false)
  const [questionDrafts, setQuestionDrafts] = useState({})
  const [noteModalOpen, setNoteModalOpen] = useState(false)
  const [noteCategory, setNoteCategory] = useState('requirement')
  const [noteText, setNoteText] = useState('')
  const [savingNote, setSavingNote] = useState(false)
  const [deletingNoteId, setDeletingNoteId] = useState('')
  const [savingQuestionId, setSavingQuestionId] = useState('')
  const [ignoringQuestionId, setIgnoringQuestionId] = useState('')
  const [error, setError] = useState('')
  const markdownSurfaceRef = useRef(null)

  const selectedSummary = useMemo(
    () => booklets.find((booklet) => booklet.id === selectedId) ?? null,
    [booklets, selectedId],
  )

  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') {
      return
    }

    document.documentElement.dataset.theme = themeMode
    window.localStorage.setItem(THEME_STORAGE_KEY, themeMode)
  }, [themeMode])

  useEffect(() => {
    let active = true

    async function loadBooklets() {
      setLoadingList(true)
      setError('')

      try {
        const response = await fetch('/api/booklets')
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error ?? 'Unable to load booklet library.')
        }

        if (!active) {
          return
        }

        setBooklets(data.booklets ?? [])
        setSelectedId((current) => {
          const requestedBooklet = initialBookletId
          const matchedBooklet = requestedBooklet
            ? data.booklets?.find((booklet) => booklet.id === requestedBooklet)
            : null

          return current || matchedBooklet?.id || data.booklets?.[0]?.id || ''
        })
      }
      catch (loadError) {
        if (active) {
          setError(loadError.message)
        }
      }
      finally {
        if (active) {
          setLoadingList(false)
        }
      }
    }

    loadBooklets()

    return () => {
      active = false
    }
  }, [initialBookletId])

  useEffect(() => {
    if (!selectedId) {
      setSelectedBooklet(null)
      setNotes([])
      setQuestions([])
      return
    }

    let active = true

    async function loadDetail() {
      setLoadingDetail(true)
      setError('')

      try {
        const response = await fetch(`/api/booklets/${encodeURIComponent(selectedId)}`)
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error ?? 'Unable to load the selected booklet.')
        }

        if (active) {
          setSelectedBooklet(data.booklet)
        }
      }
      catch (loadError) {
        if (active) {
          setError(loadError.message)
        }
      }
      finally {
        if (active) {
          setLoadingDetail(false)
        }
      }
    }

    loadDetail()

    return () => {
      active = false
    }
  }, [selectedId])

  useEffect(() => {
    if (!selectedId) {
      setNotes([])
      return
    }

    let active = true

    async function loadNotes() {
      setLoadingNotes(true)

      try {
        const response = await fetch(`/api/booklet-notes?bookletId=${encodeURIComponent(selectedId)}`)
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error ?? 'Unable to load booklet notes.')
        }

        if (active) {
          setNotes(data.notes ?? [])
        }
      }
      catch (loadError) {
        if (active) {
          setError(loadError.message)
        }
      }
      finally {
        if (active) {
          setLoadingNotes(false)
        }
      }
    }

    loadNotes()

    return () => {
      active = false
    }
  }, [selectedId])

  useEffect(() => {
    if (!selectedId) {
      setQuestions([])
      return
    }

    let active = true

    async function loadQuestions() {
      setLoadingQuestions(true)

      try {
        const response = await fetch(`/api/booklet-questions?bookletId=${encodeURIComponent(selectedId)}`)
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error ?? 'Unable to load booklet questions.')
        }

        if (active) {
          setQuestions(data.questions ?? [])
        }
      }
      catch (loadError) {
        if (active) {
          setError(loadError.message)
        }
      }
      finally {
        if (active) {
          setLoadingQuestions(false)
        }
      }
    }

    loadQuestions()

    return () => {
      active = false
    }
  }, [selectedId])

  const sections = useMemo(
    () => (selectedBooklet?.markdown ? splitMarkdownSections(selectedBooklet.markdown) : []),
    [selectedBooklet],
  )

  const activeSection =
    sections.find((section) => section.id === activeSectionId) ?? sections[0] ?? null

  useEffect(() => {
    if (sections.length === 0) {
      return
    }

    setActiveSectionId((current) => {
      if (sections.some((section) => section.id === current)) {
        return current
      }

      if (initialSectionId && sections.some((section) => section.id === initialSectionId)) {
        return initialSectionId
      }

      return sections[0].id
    })
  }, [initialSectionId, sections])

  useEffect(() => {
    if (typeof window === 'undefined' || !selectedId || !activeSectionId) {
      return
    }

    const params = new URLSearchParams(window.location.search)
    params.set('booklet', selectedId)
    params.set('section', activeSectionId)
    window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}`)
  }, [activeSectionId, selectedId])

  useEffect(() => {
    markdownSurfaceRef.current?.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }, [activeSectionId, selectedId])

  useEffect(() => {
    setQuestionDrafts((current) => {
      if (!questions.length) {
        return {}
      }

      return Object.fromEntries(
        questions.map((question) => [
          question.id,
          Object.prototype.hasOwnProperty.call(current, question.id)
            ? current[question.id]
            : (question.answer ?? ''),
        ]),
      )
    })
  }, [questions])

  useEffect(() => {
    setNoteModalOpen(false)
    setNoteCategory('requirement')
    setNoteText('')
  }, [activeSectionId, selectedId])

  const activeSectionNotes = useMemo(
    () => notes.filter((note) => note.sectionId === activeSection?.id),
    [activeSection?.id, notes],
  )
  const activeSectionQuestions = useMemo(
    () => questions.filter((question) => question.sectionId === activeSection?.id),
    [activeSection?.id, questions],
  )
  const isQuestionsSection = activeSection?.id === OPEN_QUESTIONS_SECTION_ID
  const isPbiImplementationSection = activeSection?.id === PBI_IMPLEMENTATION_SECTION_ID
  const activeSectionMarkdown = useMemo(() => {
    if (!activeSection) {
      return selectedBooklet?.markdown ?? ''
    }

    return removeLeadingSectionTitle(activeSection.markdown)
  }, [activeSection, selectedBooklet])
  const questionsSectionContent = useMemo(() => {
    if (!isQuestionsSection) {
      return {
        intro: '',
        markdown: activeSectionMarkdown,
      }
    }

    const { leadingParagraph, remainingMarkdown } = splitLeadingParagraph(activeSectionMarkdown)
    return {
      intro: leadingParagraph,
      markdown: remainingMarkdown,
    }
  }, [activeSectionMarkdown, isQuestionsSection])

  function handleQuestionDraftChange(questionId, value) {
    setQuestionDrafts((current) => ({
      ...current,
      [questionId]: value,
    }))
  }

  async function handleSaveNote() {
    if (!selectedId || !activeSection || !noteText.trim()) {
      return
    }

    setSavingNote(true)
    setError('')

    try {
      const response = await fetch('/api/booklet-notes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bookletId: selectedId,
          sectionId: activeSection.id,
          sectionTitle: activeSection.title,
          category: noteCategory,
          text: noteText.trim(),
        }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error ?? 'Unable to save note.')
      }

      setNotes((current) => [data.note, ...current])
      setNoteModalOpen(false)
      setNoteCategory('requirement')
      setNoteText('')
    }
    catch (saveError) {
      setError(saveError.message)
    }
    finally {
      setSavingNote(false)
    }
  }

  async function handleDeleteNote(noteId) {
    setDeletingNoteId(noteId)
    setError('')

    try {
      const response = await fetch(`/api/booklet-notes/${encodeURIComponent(noteId)}`, {
        method: 'DELETE',
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error ?? 'Unable to delete note.')
      }

      setNotes((current) => current.filter((note) => note.id !== noteId))
    }
    catch (deleteError) {
      setError(deleteError.message)
    }
    finally {
      setDeletingNoteId('')
    }
  }

  async function handleSaveQuestion(questionId) {
    const answer = String(questionDrafts[questionId] ?? '').trim()
    setSavingQuestionId(questionId)
    setError('')

    try {
      const response = await fetch(`/api/booklet-questions/${encodeURIComponent(questionId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ answer }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error ?? 'Unable to save question response.')
      }

      setQuestions((current) =>
        current.map((question) => (question.id === questionId ? data.question : question)),
      )
      setQuestionDrafts((current) => ({
        ...current,
        [questionId]: data.question.answer ?? '',
      }))
    }
    catch (saveError) {
      setError(saveError.message)
    }
    finally {
      setSavingQuestionId('')
    }
  }

  async function handleIgnoreQuestion(questionId) {
    setIgnoringQuestionId(questionId)
    setError('')

    try {
      const response = await fetch(`/api/booklet-questions/${encodeURIComponent(questionId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bypassed: true,
          answer: '',
        }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error ?? 'Unable to bypass question.')
      }

      setQuestions((current) =>
        current.map((question) => (question.id === questionId ? data.question : question)),
      )
      setQuestionDrafts((current) => ({
        ...current,
        [questionId]: '',
      }))
    }
    catch (ignoreError) {
      setError(ignoreError.message)
    }
    finally {
      setIgnoringQuestionId('')
    }
  }

  return (
    <div className="viewer-shell">
      <header className="hero-panel">
        <div className="hero-topbar">
          <div className="hero-copy-block">
            <p className="eyebrow">Codex Booklet Viewer</p>
            <h1>Browse saved architecture and logic booklets.</h1>
            <p className="hero-copy">
              Open Codex-authored booklets, switch between major sections, and read Mermaid diagrams
              inline without generating anything in the browser.
            </p>
          </div>

          <label className="theme-switch" htmlFor="theme-toggle">
            <span className="theme-switch-label">Dark Mode</span>
            <input
              id="theme-toggle"
              type="checkbox"
              className="theme-switch-input"
              checked={themeMode === 'dark'}
              onChange={(event) => setThemeMode(event.target.checked ? 'dark' : 'light')}
            />
            <span
              aria-hidden="true"
              className={themeMode === 'dark' ? 'theme-switch-toggle active' : 'theme-switch-toggle'}
            >
              <span className="theme-switch-knob" />
            </span>
          </label>
        </div>
      </header>

      <section className="subheader-bar">
        <div className="hero-select-block">
          <label className="field-label" htmlFor="booklet-select">
            Select booklet
          </label>
          <select
            id="booklet-select"
            className="booklet-select"
            disabled={loadingList || booklets.length === 0}
            value={selectedId}
            onChange={(event) => setSelectedId(event.target.value)}
          >
            {booklets.length === 0 ? (
              <option value="">No booklets found</option>
            ) : (
              booklets.map((booklet) => (
                <option key={booklet.id} value={booklet.id}>
                  {booklet.title}
                </option>
              ))
            )}
          </select>
        </div>

        <div className="hero-summary-card">
          <p className="sidebar-title">Current booklet</p>
          {selectedSummary ? (
            <>
              <div className="hero-summary-title">{selectedSummary.title}</div>
              <div className="hero-summary-meta">
                <span>{selectedSummary.relativePath}</span>
                <span>{formatDate(selectedSummary.updatedAt)}</span>
                <span>{formatFileSize(selectedSummary.size)}</span>
              </div>
            </>
          ) : (
            <p className="empty-copy">Select a booklet to see its details.</p>
          )}
        </div>
      </section>

      {error && <div className="flash flash-error">{error}</div>}

      <main className="document-panel document-panel-full">
          {loadingList ? (
            <div className="empty-state">
              <p>Loading booklet library...</p>
            </div>
          ) : !selectedId ? (
            <div className="empty-state">
              <p>No booklets are available yet in the viewer library.</p>
            </div>
          ) : loadingDetail || !selectedBooklet ? (
            <div className="empty-state">
              <p>Loading booklet...</p>
            </div>
          ) : (
            <>
              <div className="document-header">
                <div>
                  <p className="eyebrow">Selected booklet</p>
                  <h2>{selectedBooklet.title}</h2>
                  {selectedBooklet.description && (
                    <p className="document-description">{selectedBooklet.description}</p>
                  )}
                </div>
              </div>

              <div className="document-body">
                {sections.length > 0 && (
                  <nav className="section-tabs-rail" role="tablist" aria-label="Booklet sections">
                    {sections.map((section) => (
                      <button
                        key={section.id}
                        type="button"
                        role="tab"
                        aria-selected={section.id === activeSectionId}
                        className={section.id === activeSectionId ? 'section-tab active' : 'section-tab'}
                        onClick={() => setActiveSectionId(section.id)}
                      >
                        {section.title}
                      </button>
                    ))}
                  </nav>
                )}

                <article ref={markdownSurfaceRef} className="markdown-surface">
                  {activeSection && (
                    <div className="section-top-header">
                      <div className="section-top-header-row">
                        <MarkdownHeading level={2}>{activeSection.title}</MarkdownHeading>
                        <button
                          type="button"
                          className="primary-button"
                          onClick={() => setNoteModalOpen(true)}
                        >
                          Add note
                        </button>
                      </div>
                      {isQuestionsSection && questionsSectionContent.intro && (
                        <p className="section-top-copy">{questionsSectionContent.intro}</p>
                      )}
                    </div>
                  )}
                  {isQuestionsSection && (
                    <QuestionsPanel
                      questions={activeSectionQuestions}
                      drafts={questionDrafts}
                      loading={loadingQuestions}
                      savingQuestionId={savingQuestionId}
                      ignoringQuestionId={ignoringQuestionId}
                      onDraftChange={handleQuestionDraftChange}
                      onSaveQuestion={handleSaveQuestion}
                      onIgnoreQuestion={handleIgnoreQuestion}
                    />
                  )}
                  {isPbiImplementationSection ? (
                    <PbiImplementationPlanPanel markdown={activeSectionMarkdown} themeMode={themeMode} />
                  ) : (
                    <MarkdownDocument
                      markdown={isQuestionsSection ? questionsSectionContent.markdown : activeSectionMarkdown}
                      themeMode={themeMode}
                    />
                  )}
                  {!loadingNotes && activeSectionNotes.length > 0 && (
                    <NotesTable
                      notes={activeSectionNotes}
                      deletingNoteId={deletingNoteId}
                      onDeleteNote={handleDeleteNote}
                    />
                  )}
                </article>
              </div>
            </>
          )}
      </main>

      <NoteModal
        isOpen={noteModalOpen}
        sectionTitle={activeSection?.title ?? 'this section'}
        category={noteCategory}
        text={noteText}
        onCategoryChange={setNoteCategory}
        onTextChange={setNoteText}
        onClose={() => {
          if (!savingNote) {
            setNoteModalOpen(false)
          }
        }}
        onSubmit={handleSaveNote}
        isSaving={savingNote}
      />
    </div>
  )
}

export default App
