import React, { useEffect, useRef } from 'react';
import { createChart, ColorType } from 'lightweight-charts';
import type { IChartApi, ISeriesApi } from 'lightweight-charts';
import type { ChartData } from '../../types';

interface TradingChartProps {
  data: ChartData[];
  symbol: string;
  height?: number;
  width?: number;
}

const TradingChart: React.FC<TradingChartProps> = ({ 
  data, 
  symbol, 
  height = 400, 
  width 
}) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      width: width || chartContainerRef.current.clientWidth,
      height,
      layout: {
        background: { type: ColorType.Solid, color: '#ffffff' },
        textColor: 'rgba(33, 56, 77, 1)',
      },
      grid: {
        vertLines: { color: 'rgba(197, 203, 206, 0.5)' },
        horzLines: { color: 'rgba(197, 203, 206, 0.5)' },
      },
      crosshair: {
        mode: 1,
      },
      rightPriceScale: {
        borderColor: 'rgba(197, 203, 206, 0.8)',
      },
      timeScale: {
        borderColor: 'rgba(197, 203, 206, 0.8)',
        timeVisible: true,
        secondsVisible: false,
      },
    });

    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderVisible: false,
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
    });

    chartRef.current = chart;
    seriesRef.current = candlestickSeries;

    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: width || chartContainerRef.current.clientWidth,
        });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (chartRef.current) {
        chartRef.current.remove();
      }
    };
  }, [height, width]);

  useEffect(() => {
    if (seriesRef.current && data.length > 0) {
      const chartData = data.map(item => ({
        time: item.time as any,
        open: item.open,
        high: item.high,
        low: item.low,
        close: item.close,
      }));
      
      seriesRef.current.setData(chartData);
    }
  }, [data]);

  const generateMockData = (symbol: string, days: number = 30): ChartData[] => {
    const data: ChartData[] = [];
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;
    
    let basePrice = symbol === 'NIFTY' ? 24000 : 52000;
    
    for (let i = days - 1; i >= 0; i--) {
      const time = Math.floor((now - i * oneDay) / 1000);
      const volatility = 0.02;
      const change = (Math.random() - 0.5) * volatility * basePrice;
      
      const open = basePrice;
      const close = open + change;
      const high = Math.max(open, close) + Math.random() * volatility * basePrice * 0.5;
      const low = Math.min(open, close) - Math.random() * volatility * basePrice * 0.5;
      
      data.push({
        time,
        open,
        high,
        low,
        close,
        volume: Math.floor(Math.random() * 1000000)
      });
      
      basePrice = close;
    }
    
    return data;
  };

  useEffect(() => {
    if (data.length === 0 && seriesRef.current) {
      const mockData = generateMockData(symbol);
      const chartData = mockData.map(item => ({
        time: item.time as any,
        open: item.open,
        high: item.high,
        low: item.low,
        close: item.close,
      }));
      
      seriesRef.current.setData(chartData);
    }
  }, [symbol, data.length]);

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">{symbol} Chart</h3>
        <div className="flex space-x-2">
          <button className="btn btn-secondary text-xs">1D</button>
          <button className="btn btn-secondary text-xs">5D</button>
          <button className="btn btn-secondary text-xs">1M</button>
          <button className="btn btn-primary text-xs">3M</button>
        </div>
      </div>
      <div 
        ref={chartContainerRef} 
        className="w-full border rounded"
        style={{ height: `${height}px` }}
      />
    </div>
  );
};

export default TradingChart;