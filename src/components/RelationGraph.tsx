import {
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type SimulationNodeDatum,
} from 'd3-force'
import { useMemo } from 'react'
import { Link } from 'react-router'
import type { RelationGraph as RelationGraphData } from '@/models/keyword'

/** 배치 계산용 가상 좌표계. 높이는 실제 px과 같고 가로는 컨테이너 너비에 맞춰 비율로 늘어난다. */
const WIDTH = 640
const HEIGHT = 480
const EDGE_PADDING = 6
/** 카드가 가로로 넓어 가로로 늘린다. 배치는 가로를 이만큼 좁힌 좌표에서 계산한 뒤 늘린다. */
const HORIZONTAL_STRETCH = 1.6
/**
 * 이 카드 너비(px)까지는 겹치지 않게 배치한다. 가상 너비(WIDTH)가 이보다 좁은 카드에 맞춰 줄어들어도
 * 노드 크기(px)는 그대로이므로, 노드 폭을 가상 좌표로 바꿀 때 이 비율만큼 넓게 잡는다.
 */
const MIN_CARD_WIDTH = 500
const NODE_WIDTH_SCALE = WIDTH / MIN_CARD_WIDTH
/** 노드 사이 최소 간격 (px) */
const NODE_GAP = 6
/** 단계별 가운데로부터의 목표 거리 (가로를 좁힌 좌표 기준) */
const RING_RADIUS = [0, 85, 150, 205]
/** 단계별 크기. 깊을수록 글자·여백이 작다 */
const DEPTH_STYLE = [
  { fontSize: 17, paddingX: 16, paddingY: 6 },
  { fontSize: 14, paddingX: 12, paddingY: 4 },
  { fontSize: 12, paddingX: 9, paddingY: 3 },
  { fontSize: 11, paddingX: 7, paddingY: 2 },
]
/** 단계별로 1단계 색을 흰색과 섞는 비율. 깊을수록 연하다 */
const DEPTH_LIGHTEN = [0, 0, 0.5, 0.75]

/** 1단계 노드 색 (기본 팔레트 8색, 고정 순서). 2·3단계는 1단계 조상의 색을 연하게 쓴다. */
const NODE_COLORS = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#4a3aa7', '#e34948']

function toRgb(hex: string) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
}

function relativeLuminance(rgb: number[]) {
  const [r, g, b] = rgb.map((value) => {
    const c = value / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** 배경색과 글자색(흰색/검정 중 대비가 큰 쪽). 팔레트 8색 × 단계 모두 대비 4.5:1 이상 */
function nodeColor(branchIndex: number, depth: number) {
  const mix = DEPTH_LIGHTEN[depth] ?? DEPTH_LIGHTEN.at(-1)!
  const rgb = toRgb(NODE_COLORS[branchIndex % NODE_COLORS.length]).map((value) =>
    Math.round(value + (255 - value) * mix),
  )
  const luminance = relativeLuminance(rgb)
  const contrastWithWhite = 1.05 / (luminance + 0.05)
  const contrastWithBlack = (luminance + 0.05) / 0.05
  return {
    backgroundColor: `rgb(${rgb.join(' ')})`,
    color: contrastWithWhite > contrastWithBlack ? '#fff' : '#000',
  }
}

interface GraphNode extends SimulationNodeDatum {
  id: number
  name: string
  depth: number
  /** 트리 부모. 기준 키워드는 null */
  parent: GraphNode | null
  /** 부모와의 연관도 (0~1). 기준 키워드는 null */
  relevanceScore: number | null
  /** 1단계 조상의 순서 (색). 기준 키워드는 -1 */
  branchIndex: number
  width: number
  height: number
  fontSize: number
  paddingX: number
  paddingY: number
}

/** 깊을수록 작고, 같은 단계에서는 연관도가 높을수록 조금 크다. 한글 한 글자 폭 ≈ 글자 크기 */
function measureNode(name: string, depth: number, relevanceScore: number | null) {
  const base = DEPTH_STYLE[Math.min(depth, DEPTH_STYLE.length - 1)]
  const fontSize = base.fontSize + Math.round((relevanceScore ?? 0) * 1.5)
  const textWidth = [...name].reduce((sum, char) => sum + (char === ' ' ? 0.3 : 1) * fontSize, 0)
  return {
    fontSize,
    paddingX: base.paddingX,
    paddingY: base.paddingY,
    width: textWidth + base.paddingX * 2,
    height: fontSize * 1.4 + base.paddingY * 2 + 2,
  }
}

/**
 * 기준 키워드에서 시작하는 트리를 만든다. 노드마다 edges(탐색 순서)에서 target이 그 노드이고
 * source가 한 단계 얕은 첫 엣지의 source가 부모다. 되돌아가는·가로지르는 엣지는 버린다.
 */
function buildTree({ nodes, edges }: RelationGraphData, centerId: number) {
  const depthById = new Map(nodes.map((node) => [node.id, node.id === centerId ? 0 : node.depth]))
  const graphNodes = new Map<number, GraphNode>()
  let branchCount = 0
  for (const node of nodes) {
    const depth = depthById.get(node.id)!
    const treeEdge =
      depth === 0
        ? undefined
        : edges.find((edge) => edge.targetKeywordId === node.id && depthById.get(edge.sourceKeywordId) === depth - 1)
    // 명세상 항상 있다. 없으면 기준 키워드에 붙인다.
    const parent = depth === 0 ? null : (graphNodes.get(treeEdge?.sourceKeywordId ?? centerId) ?? null)
    const relevanceScore = depth === 0 ? null : (treeEdge?.relevanceScore ?? 0)
    graphNodes.set(node.id, {
      id: node.id,
      name: node.name,
      depth,
      parent,
      relevanceScore,
      branchIndex: depth === 0 ? -1 : depth === 1 || !parent ? branchCount++ : parent.branchIndex,
      ...measureNode(node.name, depth, relevanceScore),
    })
  }
  return [...graphNodes.values()]
}

/** 단계별 반지름으로 끌어당긴다 (가로를 좁힌 좌표 기준) */
function forceRing(cx: number, cy: number, strength: number) {
  let nodes: GraphNode[] = []
  const force = (alpha: number) => {
    for (const node of nodes) {
      if (node.depth === 0) continue
      const dx = node.x! - cx
      const dy = node.y! - cy
      const distance = Math.hypot(dx, dy) || 1
      const k = ((RING_RADIUS[node.depth] - distance) / distance) * strength * alpha
      node.vx! += dx * k
      node.vy! += dy * k
    }
  }
  force.initialize = (initNodes: GraphNode[]) => {
    nodes = initNodes
  }
  return force
}

/** 늘린 뒤 기준으로 겹치지 않도록 사각형끼리 밀어낸다 (가로는 좁힌 좌표로 환산) */
function separateRects(nodes: GraphNode[], strength: number) {
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i]
      const b = nodes[j]
      const dx = b.x! - a.x!
      const dy = b.y! - a.y!
      const overlapX = (((a.width + b.width) / 2 + NODE_GAP) * NODE_WIDTH_SCALE) / HORIZONTAL_STRETCH - Math.abs(dx)
      const overlapY = (a.height + b.height) / 2 + NODE_GAP - Math.abs(dy)
      if (overlapX <= 0 || overlapY <= 0) continue
      // 덜 겹친 축으로 민다. 고정된 기준 키워드는 움직이지 않는다.
      const share = a.fx != null ? [0, 1] : b.fx != null ? [1, 0] : [0.5, 0.5]
      if (overlapX * HORIZONTAL_STRETCH < overlapY) {
        const push = overlapX * strength * (dx < 0 ? -1 : 1)
        a.x! -= push * share[0]
        b.x! += push * share[1]
      } else {
        const push = overlapY * strength * (dy < 0 ? -1 : 1)
        a.y! -= push * share[0]
        b.y! += push * share[1]
      }
    }
  }
}

/** 노드가 카드 밖으로 나가지 않게 가둔다 (가로를 좁힌 좌표 기준) */
function clampToBounds(nodes: GraphNode[]) {
  const cx = WIDTH / 2
  for (const node of nodes) {
    if (node.fx != null) continue
    const halfX = (WIDTH / 2 - (node.width / 2 + EDGE_PADDING) * NODE_WIDTH_SCALE) / HORIZONTAL_STRETCH
    node.x = Math.min(cx + halfX, Math.max(cx - halfX, node.x!))
    node.y = Math.min(HEIGHT - node.height / 2 - EDGE_PADDING, Math.max(node.height / 2 + EDGE_PADDING, node.y!))
  }
}

/** d3-force로 한 번만 배치를 계산한다. 기준 키워드는 가운데 고정, 깊을수록 바깥, 자식은 부모 근처 */
function computeLayout(graph: RelationGraphData, centerId: number) {
  const nodes = buildTree(graph, centerId)
  const cx = WIDTH / 2
  const cy = HEIGHT / 2

  // 시작 위치: 1단계는 고르게 둘러 놓고, 자식은 부모 방향 근처에 놓는다.
  const depth1 = nodes.filter((node) => node.depth === 1)
  const angleById = new Map<number, number>()
  for (const node of nodes) {
    if (node.depth === 0) {
      node.fx = node.x = cx
      node.fy = node.y = cy
      continue
    }
    let angle: number
    if (node.depth === 1 || !node.parent) {
      angle = -Math.PI / 2 + (2 * Math.PI * depth1.indexOf(node)) / Math.max(depth1.length, 1)
    } else {
      const siblings = nodes.filter((other) => other.parent === node.parent)
      const spread = 0.5 / node.depth
      angle = angleById.get(node.parent.id)! + (siblings.indexOf(node) - (siblings.length - 1) / 2) * spread
    }
    angleById.set(node.id, angle)
    node.x = cx + Math.cos(angle) * RING_RADIUS[node.depth]
    node.y = cy + Math.sin(angle) * RING_RADIUS[node.depth]
  }

  const links = nodes.filter((node) => node.parent).map((node) => ({ source: node.parent!, target: node }))
  const simulation = forceSimulation(nodes)
    .force(
      'link',
      forceLink<GraphNode, (typeof links)[number]>(links)
        .distance((link) => RING_RADIUS[link.target.depth] - RING_RADIUS[link.target.depth - 1])
        .strength(0.6),
    )
    .force('charge', forceManyBody<GraphNode>().strength(-120))
    .force('ring', forceRing(cx, cy, 0.5))
    .force('x', forceX(cx).strength(0.02))
    .force('y', forceY(cy).strength(0.02))
    .stop()

  // 매 tick 뒤에 겹침을 풀고 카드 안으로 가둔다.
  for (let i = 0; i < 300; i++) {
    simulation.tick()
    separateRects(nodes, 0.5)
    clampToBounds(nodes)
  }
  // 남은 겹침을 마저 푼다.
  for (let i = 0; i < 50; i++) {
    separateRects(nodes, 1)
    clampToBounds(nodes)
  }

  for (const node of nodes) {
    node.x = cx + (node.x! - cx) * HORIZONTAL_STRETCH
  }
  return nodes
}

interface RelationGraphProps {
  graph: RelationGraphData
  /** 가운데 놓을 기준 키워드 */
  centerKeywordId: number
}

/**
 * 기준 키워드를 가운데 두고 연관어를 최대 3단계까지 펼친 트리 그래프.
 * 각 노드는 자기를 처음 발견한 부모와만 선으로 잇는다. 깊을수록 작고 바깥에 놓이며,
 * 색은 1단계 가지별로 같고 깊을수록 연하다. 노드를 누르면 해당 키워드 상세로 이동한다.
 */
export default function RelationGraph({ graph, centerKeywordId }: RelationGraphProps) {
  const nodes = useMemo(() => computeLayout(graph, centerKeywordId), [graph, centerKeywordId])

  return (
    <div className="relative w-full" style={{ height: HEIGHT }}>
      <svg
        aria-hidden
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        {nodes.map(
          (node) =>
            node.parent && (
              <line
                key={node.id}
                x1={node.parent.x}
                y1={node.parent.y}
                x2={node.x}
                y2={node.y}
                vectorEffect="non-scaling-stroke"
                className="stroke-zinc-300"
              />
            ),
        )}
      </svg>

      {nodes.map((node) => {
        const style = {
          left: `${(node.x! / WIDTH) * 100}%`,
          top: node.y,
          fontSize: node.fontSize,
          paddingInline: node.paddingX,
          paddingBlock: node.paddingY,
          transform: 'translate(-50%, -50%)',
        }
        if (node.relevanceScore === null) {
          return (
            <span
              key={node.id}
              style={style}
              className="absolute rounded-full border border-zinc-300 bg-white font-bold whitespace-nowrap shadow-sm"
            >
              {node.name}
            </span>
          )
        }
        return (
          <Link
            key={node.id}
            to={`/keywords/${node.id}`}
            aria-label={`${node.name}, ${node.depth}단계, ${node.parent?.name}의 연관어, 연관도 ${Math.round(node.relevanceScore * 100)}`}
            style={{ ...style, ...nodeColor(node.branchIndex, node.depth) }}
            className="absolute rounded-full font-bold whitespace-nowrap transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
          >
            {node.name}
          </Link>
        )
      })}
    </div>
  )
}
