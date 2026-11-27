import { useRef } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Rectangle,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { BarShapeProps } from 'recharts'
import { CHART_THEMES } from '../lib/chartTheme'
import { downloadSvgAsPng } from '../lib/exportPng'
import type { Status } from '../api/types'
import type { Theme } from '../lib/theme'

const BAR_ROW_HEIGHT = 44
const CHART_PADDING = 40

export interface StatusCount {
  status: Status
  label: string
  count: number
}

interface StatusChartProps {
  counts: StatusCount[]
  total: number
  theme: Theme
}

function StatusChart({ counts, total, theme }: StatusChartProps) {
  const chartRef = useRef<HTMLDivElement>(null)
  const chart = CHART_THEMES[theme]

  async function handleExport() {
    const svg = chartRef.current?.querySelector('svg.recharts-surface')
    if (svg instanceof SVGSVGElement) {
      await downloadSvgAsPng(svg, 'bewerbungen-nach-status.png', chart.surface)
    }
  }

  return (
    <section className="chart-card">
      <div className="chart-header">
        <h2>Bewerbungen nach Status</h2>
        <button type="button" onClick={handleExport} disabled={total === 0}>
          Als PNG exportieren
        </button>
      </div>

      {total === 0 ? (
        <p>Noch keine Bewerbungen vorhanden.</p>
      ) : (
        <div ref={chartRef} className="chart">
          <ResponsiveContainer
            width="100%"
            height={counts.length * BAR_ROW_HEIGHT + CHART_PADDING}
          >
            <BarChart
              data={counts}
              layout="vertical"
              margin={{ top: 8, right: 40, bottom: 8, left: 8 }}
            >
              <CartesianGrid horizontal={false} stroke={chart.grid} />
              <XAxis
                type="number"
                allowDecimals={false}
                stroke={chart.grid}
                tick={{ fill: chart.muted, fontSize: 12 }}
              />
              <YAxis
                type="category"
                dataKey="label"
                width={170}
                axisLine={false}
                tickLine={false}
                tick={{ fill: chart.text, fontSize: 14 }}
              />
              <Tooltip
                cursor={{ fill: chart.cursor, stroke: 'none' }}
                separator=": "
                formatter={(value) => [value, 'Bewerbungen']}
                contentStyle={{
                  background: chart.surface,
                  border: `1px solid ${chart.grid}`,
                  borderRadius: 8,
                  color: chart.text,
                }}
                labelStyle={{ color: chart.text, fontWeight: 600 }}
                itemStyle={{ color: chart.text }}
              />
              <Bar
                dataKey="count"
                barSize={24}
                radius={[0, 4, 4, 0]}
                isAnimationActive={false}
                shape={(props: BarShapeProps) => (
                  <Rectangle
                    {...props}
                    fill={chart.bars[counts[props.index].status]}
                  />
                )}
              >
                <LabelList
                  dataKey="count"
                  position="right"
                  fill={chart.text}
                  fontSize={14}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}

export default StatusChart
