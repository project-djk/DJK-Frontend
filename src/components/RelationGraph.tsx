import {
  forceCollide,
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
const HEIGHT = 360
const EDGE_PADDING = 6
const HORIZONTAL_STRETCH = 1.6

/**
 * 노드 색 (기본 팔레트 8색, 고정 순서). 이름이 글자로 표시되므로 색은 노드 구분용이다.
 * 글자색은 배경과의 대비가 더 큰 쪽(흰색/검정)으로 미리 계산해 두었다.
 */
const NODE_COLORS = [
  'bg-[#2a78d6] text-white',
  'bg-[#eb6834] text-zinc-900',
  'bg-[#1baf7a] text-zinc-900',
  'bg-[#eda100] text-zinc-900',
  'bg-[#e87ba4] text-zinc-900',
  'bg-[#008300] text-white',
  'bg-[#4a3aa7] text-white',
  'bg-[#e34948] text-zinc-900',
]

interface GraphNode extends SimulationNodeDatum {
  id: number
  name: string
  /** 기준 키워드는 null */
  relevanceScore: number | null
  width: number
  height: number
  fontSize: number
  paddingX: number
}

/** 연관도가 높을수록 글자와 여백이 커진다 (기준 키워드가 가장 크다). 한글 한 글자 폭 ≈ 글자 크기 */
function measureNode(name: string, relevanceScore: number | null) {
  const weight = relevanceScore ?? 1.2
  const fontSize = Math.round(11 + weight * 4)
  const paddingX = Math.round(8 + weight * 6)
  const textWidth = [...name].reduce((sum, char) => sum + (char === ' ' ? 0.3 : 1) * fontSize, 0)
  return { fontSize, paddingX, width: textWidth + paddingX * 2, height: fontSize * 1.4 + 10 }
}

/** d3-force로 한 번만 배치를 계산한다. 기준 키워드는 가운데 고정, 연관도가 높을수록 가깝게 */
function computeLayout({ nodes, edges }: RelationGraphData, centerId: number) {
  const relevanceById = new Map(edges.map((edge) => [edge.targetKeywordId, edge.relevanceScore]))
  const graphNodes: GraphNode[] = nodes.map((node) => {
    const isCenter = node.id === centerId
    const relevanceScore = isCenter ? null : (relevanceById.get(node.id) ?? 0)
    return {
      id: node.id,
      name: node.name,
      relevanceScore,
      ...measureNode(node.name, relevanceScore),
      ...(isCenter && { fx: WIDTH / 2, fy: HEIGHT / 2 }),
    }
  })
  const links = edges.map((edge) => ({
    source: edge.sourceKeywordId,
    target: edge.targetKeywordId,
    relevanceScore: edge.relevanceScore,
  }))

  forceSimulation(graphNodes)
    .force(
      'link',
      forceLink<GraphNode, (typeof links)[number]>(links)
        .id((node) => node.id)
        .distance((link) => 90 + (1 - link.relevanceScore) * 120),
    )
    .force('charge', forceManyBody().strength(-450))
    .force('collide', forceCollide<GraphNode>((node) => node.width / 2 + 8))
    .force('x', forceX(WIDTH / 2).strength(0.04))
    .force('y', forceY(HEIGHT / 2).strength(0.08))
    .stop()
    .tick(300)

  for (const node of graphNodes) {
    // 카드가 가로로 넓어 가로 방향으로만 펼친다. 가로 간격만 늘어나므로 겹침이 새로 생기지 않는다.
    node.x = WIDTH / 2 + (node.x! - WIDTH / 2) * HORIZONTAL_STRETCH
    node.x = Math.min(WIDTH - node.width / 2 - EDGE_PADDING, Math.max(node.width / 2 + EDGE_PADDING, node.x))
    node.y = Math.min(HEIGHT - node.height / 2 - EDGE_PADDING, Math.max(node.height / 2 + EDGE_PADDING, node.y!))
  }
  return graphNodes
}

interface RelationGraphProps {
  graph: RelationGraphData
  /** 가운데 놓을 기준 키워드 */
  centerKeywordId: number
}

/** 기준 키워드를 가운데 두고 연관어를 선으로 잇는 그래프. 노드 크기 = 연관도, 노드를 누르면 해당 키워드 상세로 이동 */
export default function RelationGraph({ graph, centerKeywordId }: RelationGraphProps) {
  const nodes = useMemo(() => computeLayout(graph, centerKeywordId), [graph, centerKeywordId])
  const nodeById = new Map(nodes.map((node) => [node.id, node]))
  const center = nodeById.get(centerKeywordId)
  const relatedNodes = nodes.filter((node) => node.id !== centerKeywordId)

  return (
    <div className="relative w-full" style={{ height: HEIGHT }}>
      <svg
        aria-hidden
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        {center &&
          relatedNodes.map((node) => (
            <line
              key={node.id}
              x1={center.x}
              y1={center.y}
              x2={node.x}
              y2={node.y}
              vectorEffect="non-scaling-stroke"
              className="stroke-zinc-300"
            />
          ))}
      </svg>

      {nodes.map((node) => {
        const style = {
          left: `${(node.x! / WIDTH) * 100}%`,
          top: node.y,
          fontSize: node.fontSize,
          paddingInline: node.paddingX,
          transform: 'translate(-50%, -50%)',
        }
        if (node.relevanceScore === null) {
          return (
            <span
              key={node.id}
              style={style}
              className="absolute rounded-full border border-zinc-300 bg-white py-1.5 font-bold whitespace-nowrap shadow-sm"
            >
              {node.name}
            </span>
          )
        }
        const index = relatedNodes.indexOf(node)
        return (
          <Link
            key={node.id}
            to={`/keywords/${node.id}`}
            aria-label={`${node.name}, 연관도 ${Math.round(node.relevanceScore * 100)}`}
            style={style}
            className={`absolute rounded-full py-1 font-bold whitespace-nowrap transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 ${NODE_COLORS[index % NODE_COLORS.length]}`}
          >
            {node.name}
          </Link>
        )
      })}
    </div>
  )
}
