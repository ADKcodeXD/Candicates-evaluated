import React from 'react'
import ReactECharts from 'echarts-for-react'
import type { SixDimensionScore } from '@candidate-scoring/shared'

interface RadarChartProps {
  score?: SixDimensionScore | null
}

const defaultScore: SixDimensionScore = {
  salary: 0,
  education: 0,
  experience: 0,
  jobRequirement: 0,
  capability: 0,
  growthPotential: 0,
  jobMatch: 0,
}

const indicators = [
  { name: '薪资匹配', max: 100, key: 'salary' as const },
  { name: '学历适配', max: 100, key: 'education' as const },
  { name: '经验匹配', max: 100, key: 'experience' as const },
  { name: '职业要求', max: 100, key: 'jobRequirement' as const },
  { name: '能力对口', max: 100, key: 'capability' as const },
  { name: '增长潜力', max: 100, key: 'growthPotential' as const },
  { name: '工作匹配', max: 100, key: 'jobMatch' as const },
]

const RadarChart: React.FC<RadarChartProps> = ({ score }) => {
  const s = score ?? defaultScore
  const values = indicators.map((ind) => (s[ind.key] ?? 0))
  const option = {
    radar: {
      indicator: indicators.map(({ name, max }) => ({ name, max })),
      shape: 'circle',
      splitNumber: 4,
      axisName: {
        color: '#64748b',
        fontSize: 12,
        fontWeight: 'bold',
      },
      splitLine: {
        lineStyle: {
          color: ['#f1f5f9'],
        },
      },
      splitArea: {
        show: false,
      },
      axisLine: {
        lineStyle: {
          color: '#f1f5f9',
        },
      },
    },
    series: [
      {
        name: '适配度评估',
        type: 'radar',
        data: [
          {
            value: values,
            name: '候选人得分',
            symbol: 'none',
            itemStyle: {
              color: '#3349ff',
            },
            areaStyle: {
              color: 'rgba(51, 73, 255, 0.2)',
            },
            lineStyle: {
              width: 2,
              color: '#3349ff',
            },
          },
        ],
      },
    ],
  }

  return <ReactECharts option={option} style={{ height: '350px', width: '100%' }} />
}

export default RadarChart
