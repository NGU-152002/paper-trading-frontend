import React, { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import Layout from '../Layout/Layout';
import { portfolioAPI, tradingAPI } from '../../services/api';
import { useMarketStore } from '../../stores/marketStore';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Target, 
  Wallet,
  ArrowRight,
  BarChart3,
  Clock
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { 
    niftyData, 
    bankNiftyData, 
    fetchNiftyPrice, 
    fetchBankNiftyPrice,
    subscribeToRealTimeUpdates,
    unsubscribeFromRealTimeUpdates
  } = useMarketStore();

  const { data: portfolioSummary } = useQuery({
    queryKey: ['portfolioSummary'],
    queryFn: portfolioAPI.getSummary,
    refetchInterval: 10000
  });

  const { data: recentOrders, isLoading: ordersLoading } = useQuery({
    queryKey: ['recentOrders'],
    queryFn: () => tradingAPI.getOrderHistory(5, 0),
    refetchInterval: 10000
  });

  const { data: positions } = useQuery({
    queryKey: ['positions'],
    queryFn: portfolioAPI.getPositions,
    refetchInterval: 10000
  });

  const { data: statistics } = useQuery({
    queryKey: ['tradingStatistics'],
    queryFn: tradingAPI.getStatistics,
    refetchInterval: 30000
  });

  useEffect(() => {
    fetchNiftyPrice();
    fetchBankNiftyPrice();
    subscribeToRealTimeUpdates();
    
    return () => {
      unsubscribeFromRealTimeUpdates();
    };
  }, [fetchNiftyPrice, fetchBankNiftyPrice, subscribeToRealTimeUpdates, unsubscribeFromRealTimeUpdates]);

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
    return amount >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />;
  };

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
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg text-white p-6">
          <h1 className="text-2xl font-bold mb-2">Welcome to Paper Trading</h1>
          <p className="text-blue-100">
            Practice options trading with ₹10 lakh virtual money. Track your performance and learn strategies risk-free.
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Portfolio Value</p>
                <p className="text-2xl font-bold text-gray-900">
                  {portfolioSummary ? formatCurrency(portfolioSummary.total_value) : '-'}
                </p>
                {portfolioSummary && (
                  <div className="text-sm">
                    {formatChange(portfolioSummary.day_pnl, (portfolioSummary.day_pnl / 1000000) * 100)}
                  </div>
                )}
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Wallet className="w-6 h-6 text-blue-600" />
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
                <p className="text-sm font-medium text-gray-600">Active Positions</p>
                <p className="text-2xl font-bold text-gray-900">
                  {positions?.length || 0}
                </p>
                <p className="text-sm text-gray-600">
                  {positions?.filter(p => p.unrealized_pnl > 0).length || 0} profitable
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Target className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Success Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {statistics ? `${statistics.successRate}%` : '-'}
                </p>
                <p className="text-sm text-gray-600">
                  {statistics ? `${statistics.filledOrders}/${statistics.totalOrders}` : 'No orders yet'}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Market Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Market Overview</h3>
              <button 
                onClick={() => navigate('/trading')}
                className="btn btn-primary btn-sm"
              >
                Start Trading
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h4 className="font-medium">NIFTY 50</h4>
                  {niftyData ? (
                    <div>
                      <div className="text-xl font-bold">₹{niftyData.price.toFixed(2)}</div>
                      <div className="text-sm">
                        {formatChange(niftyData.change, niftyData.change_percent)}
                      </div>
                    </div>
                  ) : (
                    <div className="animate-pulse">
                      <div className="h-6 bg-gray-200 rounded mb-1"></div>
                      <div className="h-4 bg-gray-200 rounded"></div>
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <div className="text-xs text-gray-500 mt-1">Live</div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h4 className="font-medium">BANK NIFTY</h4>
                  {bankNiftyData ? (
                    <div>
                      <div className="text-xl font-bold">₹{bankNiftyData.price.toFixed(2)}</div>
                      <div className="text-sm">
                        {formatChange(bankNiftyData.change, bankNiftyData.change_percent)}
                      </div>
                    </div>
                  ) : (
                    <div className="animate-pulse">
                      <div className="h-6 bg-gray-200 rounded mb-1"></div>
                      <div className="h-4 bg-gray-200 rounded"></div>
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <div className="text-xs text-gray-500 mt-1">Live</div>
                </div>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Recent Orders</h3>
              <button 
                onClick={() => navigate('/orders')}
                className="text-blue-600 hover:text-blue-800 text-sm flex items-center"
              >
                View All <ArrowRight size={16} className="ml-1" />
              </button>
            </div>
            {ordersLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-12 bg-gray-200 rounded"></div>
                  </div>
                ))}
              </div>
            ) : recentOrders && recentOrders.length > 0 ? (
              <div className="space-y-3">
                {recentOrders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <div className="text-sm font-medium">
                        {order.symbol} {order.strike_price} {order.option_type}
                      </div>
                      <div className="text-xs text-gray-500">
                        {order.side} • {order.quantity} • {order.order_type}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-medium ${
                        order.status === 'FILLED' ? 'text-green-600' : 
                        order.status === 'CANCELLED' ? 'text-red-600' : 'text-yellow-600'
                      }`}>
                        {order.status}
                      </div>
                      <div className="text-xs text-gray-500">
                        {order.filled_price ? formatCurrency(order.filled_price) : '-'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <Clock size={48} className="mx-auto mb-2 text-gray-300" />
                <p>No orders yet</p>
                <p className="text-sm">Start trading to see your orders here</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button 
              onClick={() => navigate('/trading')}
              className="btn btn-primary flex items-center justify-center"
            >
              <Activity className="w-5 h-5 mr-2" />
              Start Trading
            </button>
            <button 
              onClick={() => navigate('/portfolio')}
              className="btn btn-secondary flex items-center justify-center"
            >
              <Wallet className="w-5 h-5 mr-2" />
              View Portfolio
            </button>
            <button 
              onClick={() => navigate('/orders')}
              className="btn btn-secondary flex items-center justify-center"
            >
              <BarChart3 className="w-5 h-5 mr-2" />
              Order History
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;