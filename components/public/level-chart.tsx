"use client"

import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

export interface LevelPoint {
  label: string
  level: number
}

export function LevelChart({
  data,
  fsl,
  hfl,
  unit,
  labels,
}: {
  data: LevelPoint[]
  fsl: number | null
  hfl: number | null
  unit: string
  labels: { level: string; fsl: string; hfl: string }
}) {
  const values = [...data.map((d) => d.level), fsl, hfl].filter((v): v is number => v != null)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const pad = Math.max((max - min) * 0.1, 0.5)

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="label" tick={{ fontSize: 14 }} minTickGap={24} />
          <YAxis
            domain={[Math.floor(min - pad), Math.ceil(max + pad)]}
            tick={{ fontSize: 14 }}
            width={48}
            unit={` ${unit}`}
          />
          <Tooltip
            formatter={(value) => [`${value} ${unit}`, labels.level]}
            contentStyle={{ borderRadius: 10, border: "1px solid var(--border)", fontSize: 15 }}
          />
          {fsl != null && (
            <ReferenceLine
              y={fsl}
              stroke="var(--primary-deep)"
              strokeDasharray="6 4"
              label={{ value: labels.fsl, position: "insideTopLeft", fontSize: 14, fill: "var(--primary-deep)" }}
            />
          )}
          {hfl != null && (
            <ReferenceLine
              y={hfl}
              stroke="var(--critical)"
              strokeDasharray="6 4"
              label={{ value: labels.hfl, position: "insideTopLeft", fontSize: 14, fill: "var(--critical-ink)" }}
            />
          )}
          <Line type="monotone" dataKey="level" stroke="var(--primary)" strokeWidth={3} dot={data.length < 40} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
