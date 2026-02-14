import React from 'react'
import ReactECharts from 'echarts-for-react'

interface GaugeChartProps {
  score: number
  label: string
  color?: string
}

const GaugeChart: React.FC<GaugeChartProps> = ({ score, label, color = '#3349ff' }) => {
  const option = {
    series: [
      {
        type: 'gauge',
        startAngle: 180,
        endAngle: 0,
        min: 0,
        max: 100,
        splitNumber: 5,
        itemStyle: {
          color: color,
        },
        progress: {
          show: true,
          roundCap: true,
          width: 8,
        },
        pointer: {
          show: false,
        },
        axisLine: {
          roundCap: true,
          lineStyle: {
            width: 8,
            color: [[1, '#f1f5f9']],
          },
        },
        axisTick: {
          show: false,
        },
        splitLine: {
          show: false,
        },
        axisLabel: {
          show: false,
        },
        title: {
          show: false,
        },
        detail: {
          backgroundColor: '#fff',
          width: '60%',
          lineHeight: 40,
          height: 40,
          borderRadius: 8,
          offsetCenter: [0, '0%'],
          valueAnimation: true,
          formatter: function (value: number) {
            return '{value|' + value.toFixed(0) + '}{unit|分}'
          },
          rich: {
            value: {
              fontSize: 24,
              fontWeight: 'bolder',
              color: '#1A1A1A',
            },
            unit: {
              fontSize: 12,
              color: '#64748b',
              padding: [0, 0, -8, 4],
            },
          },
        },
        data: [
          {
            value: score,
          },
        ],
      },
    ],
  }

  return (
    <div className="flex flex-col items-center">
      <ReactECharts option={option} style={{ height: '140px', width: '100%' }} />
      <span className="text-sm font-bold text-slate-500 mt-[-20px]">{label}</span>
    </div>
  )
}

export default GaugeChart
