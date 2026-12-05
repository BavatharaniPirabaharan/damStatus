"use client"

import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-4)", "var(--chart-3)", "var(--chart-5)", "#0f766e", "#7c3aed", "#b45309"]
const day = new Intl.DateTimeFormat("en-LK", { day: "numeric", month: "short", timeZone: "Asia/Colombo" })
const full = new Intl.DateTimeFormat("en-LK", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo" })

export interface HistorySeries {
  name: string
  points: { t: number; v: number }[]
}

export function HistoryChart({ series, unit }: { series: HistorySeries[]; unit: string }) {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart margin={{ top: 10, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis
            dataKey="t"
            type="number"
            scale="time"
            domain={["dataMin", "dataMax"]}
            tickFormatter={(t) => day.format(new Date(t))}
            tick={{ fontSize: 14 }}
            allowDuplicatedCategory={false}
          />
          <YAxis dataKey="v" tick={{ fontSize: 14 }} width={56} unit={` ${unit}`} domain={["auto", "auto"]} />
          <Tooltip
            labelFormatter={(t) => full.format(new Date(Number(t)))}
            formatter={(value, name) => [`${value} ${unit}`, name]}
            contentStyle={{ borderRadius: 10, border: "1px solid var(--border)", fontSize: 15 }}
          />
          <Legend wrapperStyle={{ fontSize: 15 }} />
          {series.map((s, i) => (
            <Line
              key={s.name}
              data={s.points}
              dataKey="v"
              name={s.name}
              type="monotone"
              stroke={COLORS[i % COLORS.length]}
              strokeWidth={2.5}
              dot={s.points.length < 40}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
