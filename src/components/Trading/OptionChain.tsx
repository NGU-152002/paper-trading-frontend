import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { OptionChainData } from '../../types';
import { NIFTY_LOT_SIZE, BANK_NIFTY_LOT_SIZE } from '../../types';
import { marketAPI } from '../../services/api';
import { useMarketStore } from '../../stores/marketStore';
import OrderForm from './OrderForm';

interface OptionChainProps {
  symbol: string;
}

const OptionChain: React.FC<OptionChainProps> = ({ symbol }) => {
  const [selectedOption, setSelectedOption] = useState<OptionChainData | null>(null);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [orderSide, setOrderSide] = useState<'BUY' | 'SELL'>('BUY');
  
  const { niftyOptionChain, bankNiftyOptionChain } = useMarketStore();

  const { data: optionChainData, isLoading, error } = useQuery({
    queryKey: ['optionChain', symbol],
    queryFn: () => marketAPI.getOptionChain(symbol),
    refetchInterval: 5000,
    enabled: true
  });

  const optionChain = symbol === 'NIFTY' ? niftyOptionChain : bankNiftyOptionChain;
  const displayData = optionChain.length > 0 ? optionChain : optionChainData || [];

  const lotSize = symbol === 'NIFTY' ? NIFTY_LOT_SIZE : BANK_NIFTY_LOT_SIZE;

  const groupedOptions = displayData.reduce((acc, option) => {
    const key = option.strike_price;
    if (!acc[key]) {
      acc[key] = { CALL: null, PUT: null };
    }
    acc[key][option.option_type] = option;
    return acc;
  }, {} as Record<number, { CALL: OptionChainData | null; PUT: OptionChainData | null }>);

  const sortedStrikes = Object.keys(groupedOptions)
    .map(Number)
    .sort((a, b) => a - b);

  const handleOptionClick = (option: OptionChainData, side: 'BUY' | 'SELL') => {
    setSelectedOption(option);
    setOrderSide(side);
    setShowOrderForm(true);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-IN').format(num);
  };

  const getChangeColor = (change: number) => {
    return change >= 0 ? 'text-green-600' : 'text-red-600';
  };

  if (isLoading) {
    return (
      <div className="card p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-3">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card p-6">
        <div className="text-center text-red-600">
          <p>Error loading option chain</p>
          <button className="btn btn-primary mt-2" onClick={() => window.location.reload()}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="card">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold">{symbol} Option Chain</h3>
          <p className="text-sm text-gray-600">Lot Size: {lotSize}</p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th colSpan={7} className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  CALLS
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  STRIKE
                </th>
                <th colSpan={7} className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  PUTS
                </th>
              </tr>
              <tr className="bg-gray-50">
                <th className="px-2 py-2 text-xs font-medium text-gray-500">OI</th>
                <th className="px-2 py-2 text-xs font-medium text-gray-500">Change</th>
                <th className="px-2 py-2 text-xs font-medium text-gray-500">Bid</th>
                <th className="px-2 py-2 text-xs font-medium text-gray-500">LTP</th>
                <th className="px-2 py-2 text-xs font-medium text-gray-500">Ask</th>
                <th className="px-2 py-2 text-xs font-medium text-gray-500">Vol</th>
                <th className="px-2 py-2 text-xs font-medium text-gray-500">IV</th>
                <th className="px-4 py-2 text-xs font-medium text-gray-500">Price</th>
                <th className="px-2 py-2 text-xs font-medium text-gray-500">IV</th>
                <th className="px-2 py-2 text-xs font-medium text-gray-500">Vol</th>
                <th className="px-2 py-2 text-xs font-medium text-gray-500">Ask</th>
                <th className="px-2 py-2 text-xs font-medium text-gray-500">LTP</th>
                <th className="px-2 py-2 text-xs font-medium text-gray-500">Bid</th>
                <th className="px-2 py-2 text-xs font-medium text-gray-500">Change</th>
                <th className="px-2 py-2 text-xs font-medium text-gray-500">OI</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sortedStrikes.map((strike) => {
                const callOption = groupedOptions[strike]?.CALL;
                const putOption = groupedOptions[strike]?.PUT;
                
                return (
                  <tr key={strike} className="hover:bg-gray-50">
                    {/* CALL columns */}
                    <td className="px-2 py-2 text-xs text-center">
                      {callOption?.open_interest ? formatNumber(callOption.open_interest) : '-'}
                    </td>
                    <td className={`px-2 py-2 text-xs text-center ${callOption ? getChangeColor(callOption.change) : ''}`}>
                      {callOption?.change ? callOption.change.toFixed(2) : '-'}
                    </td>
                    <td className="px-2 py-2 text-xs text-center">
                      {callOption?.bid ? callOption.bid.toFixed(2) : '-'}
                    </td>
                    <td className="px-2 py-2 text-xs text-center">
                      {callOption ? (
                        <button
                          onClick={() => handleOptionClick(callOption, 'BUY')}
                          className="text-blue-600 hover:text-blue-800 font-medium"
                        >
                          {callOption.ltp.toFixed(2)}
                        </button>
                      ) : '-'}
                    </td>
                    <td className="px-2 py-2 text-xs text-center">
                      {callOption?.ask ? callOption.ask.toFixed(2) : '-'}
                    </td>
                    <td className="px-2 py-2 text-xs text-center">
                      {callOption?.volume ? formatNumber(callOption.volume) : '-'}
                    </td>
                    <td className="px-2 py-2 text-xs text-center">
                      {callOption?.iv ? (callOption.iv * 100).toFixed(1) + '%' : '-'}
                    </td>
                    
                    {/* STRIKE column */}
                    <td className="px-4 py-2 text-sm text-center font-medium bg-gray-100">
                      {strike}
                    </td>
                    
                    {/* PUT columns */}
                    <td className="px-2 py-2 text-xs text-center">
                      {putOption?.iv ? (putOption.iv * 100).toFixed(1) + '%' : '-'}
                    </td>
                    <td className="px-2 py-2 text-xs text-center">
                      {putOption?.volume ? formatNumber(putOption.volume) : '-'}
                    </td>
                    <td className="px-2 py-2 text-xs text-center">
                      {putOption?.ask ? putOption.ask.toFixed(2) : '-'}
                    </td>
                    <td className="px-2 py-2 text-xs text-center">
                      {putOption ? (
                        <button
                          onClick={() => handleOptionClick(putOption, 'BUY')}
                          className="text-blue-600 hover:text-blue-800 font-medium"
                        >
                          {putOption.ltp.toFixed(2)}
                        </button>
                      ) : '-'}
                    </td>
                    <td className="px-2 py-2 text-xs text-center">
                      {putOption?.bid ? putOption.bid.toFixed(2) : '-'}
                    </td>
                    <td className={`px-2 py-2 text-xs text-center ${putOption ? getChangeColor(putOption.change) : ''}`}>
                      {putOption?.change ? putOption.change.toFixed(2) : '-'}
                    </td>
                    <td className="px-2 py-2 text-xs text-center">
                      {putOption?.open_interest ? formatNumber(putOption.open_interest) : '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showOrderForm && selectedOption && (
        <OrderForm
          option={selectedOption}
          side={orderSide}
          onClose={() => {
            setShowOrderForm(false);
            setSelectedOption(null);
          }}
        />
      )}
    </>
  );
};

export default OptionChain;