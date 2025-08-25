import React, { useState, useEffect } from 'react';
import Layout from '../Layout/Layout';
import TradingChart from '../Charts/TradingChart';
import OptionChain from './OptionChain';
import { useMarketStore } from '../../stores/marketStore';
import { Activity, TrendingUp, TrendingDown } from 'lucide-react';

const Trading: React.FC = () => {
  const [selectedSymbol, setSelectedSymbol] = useState<'NIFTY' | 'BANKNIFTY'>('NIFTY');
  const { 
    niftyData, 
    bankNiftyData, 
    subscribeToRealTimeUpdates, 
    unsubscribeFromRealTimeUpdates,
    fetchNiftyPrice,
    fetchBankNiftyPrice
  } = useMarketStore();

  useEffect(() => {
    fetchNiftyPrice();
    fetchBankNiftyPrice();
    subscribeToRealTimeUpdates();
    
    return () => {
      unsubscribeFromRealTimeUpdates();
    };
  }, [fetchNiftyPrice, fetchBankNiftyPrice, subscribeToRealTimeUpdates, unsubscribeFromRealTimeUpdates]);

  const getCurrentData = () => {
    return selectedSymbol === 'NIFTY' ? niftyData : bankNiftyData;
  };

  const currentData = getCurrentData();

  const formatChange = (change: number, changePercent: number) => {
    const isPositive = change >= 0;
    const icon = isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />;
    const colorClass = isPositive ? 'text-green-600' : 'text-red-600';
    
    return (
      <div className={`flex items-center ${colorClass}`}>
        {icon}
        <span className="ml-1">
          {isPositive ? '+' : ''}{change.toFixed(2)} ({isPositive ? '+' : ''}{changePercent.toFixed(2)}%)
        </span>
      </div>
    );
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Symbol Selection and Market Data */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div className="flex space-x-4 mb-4 lg:mb-0">
            <button
              onClick={() => setSelectedSymbol('NIFTY')}
              className={`btn ${selectedSymbol === 'NIFTY' ? 'btn-primary' : 'btn-secondary'}`}
            >
              NIFTY 50
            </button>
            <button
              onClick={() => setSelectedSymbol('BANKNIFTY')}
              className={`btn ${selectedSymbol === 'BANKNIFTY' ? 'btn-primary' : 'btn-secondary'}`}
            >
              BANK NIFTY
            </button>
          </div>
          
          {currentData && (
            <div className="card p-4">
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  <Activity className="h-5 w-5 text-blue-600 mr-2" />
                  <span className="text-sm text-gray-600">Live</span>
                </div>
                <div>
                  <div className="text-2xl font-bold">₹{currentData.price.toFixed(2)}</div>
                  {formatChange(currentData.change, currentData.change_percent)}
                </div>
                <div className="text-xs text-gray-500">
                  {new Date(currentData.timestamp).toLocaleTimeString()}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Charts and Option Chain */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Chart */}
          <div className="xl:col-span-1">
            <TradingChart
              data={[]}
              symbol={selectedSymbol}
              height={400}
            />
          </div>
          
          {/* Option Chain */}
          <div className="xl:col-span-2">
            <OptionChain symbol={selectedSymbol} />
          </div>
        </div>

        {/* Market Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card p-4">
            <h4 className="text-sm font-medium text-gray-600 mb-2">Nifty 50</h4>
            {niftyData ? (
              <div>
                <div className="text-lg font-bold">₹{niftyData.price.toFixed(2)}</div>
                <div className="text-sm">
                  {formatChange(niftyData.change, niftyData.change_percent)}
                </div>
              </div>
            ) : (
              <div className="animate-pulse">
                <div className="h-6 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
              </div>
            )}
          </div>
          
          <div className="card p-4">
            <h4 className="text-sm font-medium text-gray-600 mb-2">Bank Nifty</h4>
            {bankNiftyData ? (
              <div>
                <div className="text-lg font-bold">₹{bankNiftyData.price.toFixed(2)}</div>
                <div className="text-sm">
                  {formatChange(bankNiftyData.change, bankNiftyData.change_percent)}
                </div>
              </div>
            ) : (
              <div className="animate-pulse">
                <div className="h-6 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
              </div>
            )}
          </div>
          
          <div className="card p-4">
            <h4 className="text-sm font-medium text-gray-600 mb-2">Market Status</h4>
            <div className="flex items-center">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
              <span className="text-sm">Live (Simulated)</span>
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Real-time paper trading
            </div>
          </div>
          
          <div className="card p-4">
            <h4 className="text-sm font-medium text-gray-600 mb-2">Session Info</h4>
            <div className="text-sm">
              <div>Pre-market: 9:00-9:15 AM</div>
              <div>Regular: 9:15 AM-3:30 PM</div>
              <div>Post-market: 3:40-4:00 PM</div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Trading;