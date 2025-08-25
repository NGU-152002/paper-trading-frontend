import React from 'react';
import { useQuery } from '@tanstack/react-query';
import Layout from '../Layout/Layout';
import PositionsList from './PositionsList';
import { portfolioAPI } from '../../services/api';
import { TrendingUp, TrendingDown, Wallet, Target, Activity } from 'lucide-react';

const Portfolio: React.FC = () => {
  const { data: portfolioSummary, isLoading: summaryLoading } = useQuery({
    queryKey: ['portfolioSummary'],
    queryFn: portfolioAPI.getSummary,
    refetchInterval: 5000
  });

  const { data: positions, isLoading: positionsLoading } = useQuery({
    queryKey: ['positions'],
    queryFn: portfolioAPI.getPositions,
    refetchInterval: 5000
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-IN').format(num);
  };

  const getPnlColor = (amount: number) => {
    return amount >= 0 ? 'text-green-600' : 'text-red-600';
  };

  const getPnlIcon = (amount: number) => {
    return amount >= 0 ? <TrendingUp size={20} /> : <TrendingDown size={20} />;
  };

  if (summaryLoading) {
    return (
      <Layout>
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="card p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Portfolio Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Value</p>
                <p className="text-2xl font-bold text-gray-900">
                  {portfolioSummary ? formatCurrency(portfolioSummary.total_value) : '-'}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Wallet className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Available Balance</p>
                <p className="text-2xl font-bold text-gray-900">
                  {portfolioSummary ? formatCurrency(portfolioSummary.available_balance) : '-'}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Target className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total P&L</p>
                <div className="flex items-center">
                  <p className={`text-2xl font-bold ${portfolioSummary ? getPnlColor(portfolioSummary.total_pnl) : ''}`}>
                    {portfolioSummary ? formatCurrency(portfolioSummary.total_pnl) : '-'}
                  </p>
                  {portfolioSummary && (
                    <div className={`ml-2 ${getPnlColor(portfolioSummary.total_pnl)}`}>
                      {getPnlIcon(portfolioSummary.total_pnl)}
                    </div>
                  )}
                </div>
              </div>
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                portfolioSummary && portfolioSummary.total_pnl >= 0 ? 'bg-green-100' : 'bg-red-100'
              }`}>
                <Activity className={`w-6 h-6 ${
                  portfolioSummary && portfolioSummary.total_pnl >= 0 ? 'text-green-600' : 'text-red-600'
                }`} />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Day P&L</p>
                <div className="flex items-center">
                  <p className={`text-2xl font-bold ${portfolioSummary ? getPnlColor(portfolioSummary.day_pnl) : ''}`}>
                    {portfolioSummary ? formatCurrency(portfolioSummary.day_pnl) : '-'}
                  </p>
                  {portfolioSummary && (
                    <div className={`ml-2 ${getPnlColor(portfolioSummary.day_pnl)}`}>
                      {getPnlIcon(portfolioSummary.day_pnl)}
                    </div>
                  )}
                </div>
              </div>
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                portfolioSummary && portfolioSummary.day_pnl >= 0 ? 'bg-green-100' : 'bg-red-100'
              }`}>
                <TrendingUp className={`w-6 h-6 ${
                  portfolioSummary && portfolioSummary.day_pnl >= 0 ? 'text-green-600' : 'text-red-600'
                }`} />
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Breakdown */}
        {portfolioSummary && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-6">
              <h3 className="text-lg font-semibold mb-4">P&L Breakdown</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Unrealized P&L:</span>
                  <span className={getPnlColor(portfolioSummary.unrealized_pnl)}>
                    {formatCurrency(portfolioSummary.unrealized_pnl)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Realized P&L:</span>
                  <span className={getPnlColor(portfolioSummary.realized_pnl)}>
                    {formatCurrency(portfolioSummary.realized_pnl)}
                  </span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between font-semibold">
                    <span>Total P&L:</span>
                    <span className={getPnlColor(portfolioSummary.total_pnl)}>
                      {formatCurrency(portfolioSummary.total_pnl)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h3 className="text-lg font-semibold mb-4">Investment Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Invested Amount:</span>
                  <span>{formatCurrency(portfolioSummary.invested_amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Available Balance:</span>
                  <span>{formatCurrency(portfolioSummary.available_balance)}</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between font-semibold">
                    <span>Total Value:</span>
                    <span>{formatCurrency(portfolioSummary.total_value)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Positions */}
        <div className="card">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold">Current Positions</h3>
            <p className="text-sm text-gray-600">
              {positions?.length || 0} active position{positions?.length !== 1 ? 's' : ''}
            </p>
          </div>
          <PositionsList positions={positions || []} isLoading={positionsLoading} />
        </div>
      </div>
    </Layout>
  );
};

export default Portfolio;