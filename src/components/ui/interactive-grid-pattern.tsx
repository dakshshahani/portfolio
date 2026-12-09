"use client"

import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { motion } from "motion/react"

import { cn } from "@/lib/utils"

/**
 * InteractiveGridPattern is a component that renders a grid pattern with interactive squares.
 *
 * @param width - The width of each square.
 * @param height - The height of each square.
 * @param squares - The number of squares in the grid. The first element is the number of horizontal squares, and the second element is the number of vertical squares.
 * @param className - The class name of the grid.
 * @param squaresClassName - The class name of the squares.
 */
interface InteractiveGridPatternProps extends React.SVGProps<SVGSVGElement> {
  width?: number
  height?: number
  squares?: [number, number] // [horizontal, vertical]
  className?: string
  squaresClassName?: string
  rowOffset?: number
  colOffset?: number
  animate?: boolean
  emojis?: string[] // Customizable emoji array
  emojiProbability?: number // Probability of showing emoji on hover (0-1)
  /** Text embedded in the grid, line 1 (defaults to the portfolio title). */
  line1?: string
  /** Text embedded in the grid, line 2. */
  line2?: string
}

// Letters to embed in the grid, centered
const LINE1 = "Daksh Shahani's"
const LINE2 = "Portfolio"
// Each entry must be a single grapheme so it stays inside one square.
// "Man technologist" is joined with a zero-width joiner (U+200D).
const DEFAULT_EMOJIS = ["👨‍💻", "🚀", "💻", "🏎", "🍵", "🎥", "📸"]

interface GridSquareProps {
  index: number
  x: number
  y: number
  width: number
  height: number
  hovered: boolean
  emoji: string | undefined
  letter: { letter: string; charIndex: number } | undefined
  animate: boolean
  rectClassName: string
  hoveredRectClassName: string
  onEnter: (index: number) => void
  onLeave: () => void
}

// Memoized so a hover change re-renders only the squares whose props changed,
// instead of all horizontal * vertical squares.
const GridSquare = memo(function GridSquare({
  index,
  x,
  y,
  width,
  height,
  hovered,
  emoji,
  letter,
  animate,
  rectClassName,
  hoveredRectClassName,
  onEnter,
  onLeave,
}: GridSquareProps) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        className={hovered ? hoveredRectClassName : rectClassName}
        onMouseEnter={() => onEnter(index)}
        onMouseLeave={onLeave}
      />
      {emoji && (
        <text
          x={x + width / 2}
          y={y + height / 2}
          textAnchor="middle"
          dominantBaseline="middle"
          className="pointer-events-none select-none fill-foreground"
          style={{ fontSize: `${Math.min(width, height) * 0.7}px` }}
        >
          {emoji}
        </text>
      )}
      {letter && (
        animate ? (
           <motion.text
             x={x + width / 2}
             y={y + height / 2}
             textAnchor="middle"
             dominantBaseline="middle"
             className="pointer-events-none select-none fill-foreground"
             style={{ fontSize: `${Math.min(width, height) * 0.90}px`, fontWeight: 500 }}
            initial={{ opacity: 0, translateY: 15 }}
            animate={{ opacity: 1, translateY: 5 }}
            transition={{ delay: letter.charIndex * 0.04, duration: 0.4, ease: "easeOut" }}
          >
            {letter.letter}
          </motion.text>
        ) : (
           <text
             x={x + width / 2}
             y={y + height / 2}
             textAnchor="middle"
             dominantBaseline="middle"
             className="pointer-events-none select-none fill-foreground"
             style={{ fontSize: `${Math.min(width, height) * 1.00}px`, fontWeight: 500 }}
          >
            {letter.letter}
          </text>
        )
      )}
    </g>
  )
})

/**
 * The InteractiveGridPattern component.
 *
 * @see InteractiveGridPatternProps for the props interface.
 * @returns A React component.
 */
export function InteractiveGridPattern({
  width = 40,
  height = 40,
  squares = [24, 24],
  className,
  squaresClassName,
  rowOffset = 0,
  colOffset = 0,
  animate = true,
  emojis = DEFAULT_EMOJIS,
  emojiProbability = 0.10,
  line1 = LINE1,
  line2 = LINE2,
  ...props
}: InteractiveGridPatternProps) {
  const [horizontal, vertical] = squares
  const [hoveredSquare, setHoveredSquare] = useState<number | null>(null)
  const [visibleEmojis, setVisibleEmojis] = useState<Map<number, string>>(() => new Map())

  // Mirror emoji state in refs so the hover handler can stay referentially
  // stable (a changing handler would re-render every memoized square).
  const visibleEmojisRef = useRef(visibleEmojis)
  visibleEmojisRef.current = visibleEmojis
  const emojiIndexRef = useRef(0)
  const emojisRef = useRef(emojis)
  emojisRef.current = emojis
  const emojiProbabilityRef = useRef(emojiProbability)
  emojiProbabilityRef.current = emojiProbability
  const timeoutsRef = useRef(new Set<ReturnType<typeof setTimeout>>())

  useEffect(() => {
    const timeouts = timeoutsRef.current
    return () => {
      timeouts.forEach(clearTimeout)
      timeouts.clear()
    }
  }, [])

  const handleMouseEnter = useCallback((index: number) => {
    setHoveredSquare(index)

    // Show emoji in sequence from the array
    if (Math.random() < emojiProbabilityRef.current && !visibleEmojisRef.current.has(index)) {
      const list = emojisRef.current
      const nextEmoji = list[emojiIndexRef.current % list.length]
      emojiIndexRef.current += 1
      setVisibleEmojis(prev => new Map(prev).set(index, nextEmoji))

      // Remove emoji after 1.5 seconds
      const timeout = setTimeout(() => {
        timeoutsRef.current.delete(timeout)
        setVisibleEmojis(prev => {
          const next = new Map(prev)
          next.delete(index)
          return next
        })
      }, 1500)
      timeoutsRef.current.add(timeout)
    }
  }, [])

  const handleMouseLeave = useCallback(() => {
    setHoveredSquare(null)
  }, [])

  // Build a set of { squareIndex -> letter } for the two centered lines
  const letterMap = useMemo(() => {
    const map = new Map<number, { letter: string; charIndex: number }>()

    const centerRow1 = Math.floor(vertical / 2) - 1 + rowOffset
    const centerRow2 = Math.floor(vertical / 2) + 1 + rowOffset

    const startCol1 = Math.floor((horizontal - line1.length) / 2) + colOffset
    const startCol2 = Math.floor((horizontal - line2.length) / 2) + colOffset

    for (let i = 0; i < line1.length; i++) {
      const col = startCol1 + i
      if (col >= 0 && col < horizontal) {
        map.set(centerRow1 * horizontal + col, { letter: line1[i], charIndex: i })
      }
    }

    for (let i = 0; i < line2.length; i++) {
      const col = startCol2 + i
      if (col >= 0 && col < horizontal) {
        map.set(centerRow2 * horizontal + col, { letter: line2[i], charIndex: line1.length + i })
      }
    }
    return map
  }, [horizontal, vertical, rowOffset, colOffset, line1, line2])

  const [rectClassName, hoveredRectClassName] = useMemo(() => {
    const base = "stroke-gray-400/30 transition-all duration-100 ease-in-out [&:not(:hover)]:duration-1000"
    return [
      cn(base, "fill-transparent", squaresClassName),
      cn(base, "fill-gray-500/60", squaresClassName),
    ]
  }, [squaresClassName])

  const squareIndices = useMemo(
    () => Array.from({ length: horizontal * vertical }, (_, i) => i),
    [horizontal, vertical]
  )

  return (
    <svg
      viewBox={`0 0 ${width * horizontal} ${height * vertical}`}
      preserveAspectRatio="xMidYMid meet"
      className={cn(
        "absolute inset-0 h-full w-full border border-border-subtle",
        className
      )}
      {...props}
    >
      {squareIndices.map((index) => (
        <GridSquare
          key={index}
          index={index}
          x={(index % horizontal) * width}
          y={Math.floor(index / horizontal) * height}
          width={width}
          height={height}
          hovered={hoveredSquare === index}
          emoji={visibleEmojis.get(index)}
          letter={letterMap.get(index)}
          animate={animate}
          rectClassName={rectClassName}
          hoveredRectClassName={hoveredRectClassName}
          onEnter={handleMouseEnter}
          onLeave={handleMouseLeave}
        />
      ))}
    </svg>
  )
}
