import { useEffect, useRef, useState } from 'react'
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
import { getJobs } from '../api/client'
import { CHART_THEMES } from '../lib/chartTheme'
import { downloadSvgAsPng } from '../lib/exportPng'
import { STATUS_ICONS, STATUS_LABELS, STATUSES } from '../lib/status'
import type { Job } from '../api/types'
import type { Theme } from '../hooks/useTheme'

interface StatisticsPageProps {
  theme: Theme
}

function StatisticsPage({ theme }: StatisticsPageProps) {
  const [jobs, setJobs] = useState<Job[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const chartRef = useRef<HTMLDivElement>(null)
  const chart = CHART_THEMES[theme]

  useEffect(() => {
    getJobs()
      .then(setJobs)
      .catch(() => setError('Backend nicht erreichbar'))
  }, [])

  if (error) {
    return <p role="alert">{error}</p>
  }

  if (jobs === null) {
    return <p>Wird geladen</p>
  }

  const total = jobs.length
  const counts = STATUSES.map((status) => ({
    status,
    label: STATUS_LABELS[status],
    count: jobs.filter((job) => job.status === status).length,
  }))
  const interviews = counts.find((entry) => entry.status === 'interview')
  const interviewRate =
    total === 0 ? 0 : Math.round(((interviews?.count ?? 0) / total) * 100)

  async function handleExport() {
    const svg = chartRef.current?.querySelector('svg.recharts-surface')
    if (svg instanceof SVGSVGElement) {
      await downloadSvgAsPng(svg, 'bewerbungen-nach-status.png', chart.surface)
    }
  }

  return (
    <>
      <h1>Statistik</h1>

      <div className="stat-tiles">
        <div className="stat-tile">
          <span className="stat-value">{total}</span>
          <span className="stat-label">Bewerbungen gesamt</span>
        </div>
        <div className="stat-tile">
          <span className="stat-value">{interviewRate} %</span>
          <span className="stat-label">mit Vorstellungsgespräch</span>
        </div>
      </div>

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
            <ResponsiveContainer width="100%" height={220}>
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

      <table>
        <caption>Werte als Tabelle</caption>
        <thead>
          <tr>
            <th>Status</th>
            <th>Anzahl</th>
            <th>Anteil</th>
          </tr>
        </thead>
        <tbody>
          {counts.map((entry) => (
            <tr key={entry.status}>
              <td>
                <span aria-hidden="true">{STATUS_ICONS[entry.status]} </span>
                {entry.label}
              </td>
              <td>{entry.count}</td>
              <td>
                {total === 0 ? 0 : Math.round((entry.count / total) * 100)} %
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

export default StatisticsPage
