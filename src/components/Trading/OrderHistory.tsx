import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import Layout from '../Layout/Layout';
import { tradingAPI } from '../../services/api';
import type { Order } from '../../types';
import { X, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

const OrderHistory: React.FC = () => {
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'FILLED' | 'CANCELLED' | 'REJECTED'>('ALL');
  const queryClient = useQueryClient();

  const { data: orders, isLoading } = useQuery({
    queryKey: ['allOrders'],
    queryFn: () => tradingAPI.getOrderHistory(100, 0),
    refetchInterval: 5000
  });

  const { data: statistics } = useQuery({
    queryKey: ['tradingStatistics'],
    queryFn: tradingAPI.getStatistics
  });

  const cancelOrderMutation = useMutation({
    mutationFn: tradingAPI.cancelOrder,
    onSuccess: () => {
      toast.success('Order cancelled successfully');
      queryClient.invalidateQueries({ queryKey: ['allOrders'] });
      queryClient.invalidateQueries({ queryKey: ['tradingStatistics'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to cancel order');
    }
  });

  const filteredOrders = orders?.filter(order => {
    if (filter === 'ALL') return true;
    return order.status === filter;
  }) || [];

  const handleCancelOrder = (orderId: string) => {
    cancelOrderMutation.mutate(orderId);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(amount);
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-IN');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Clock size={16} className="text-yellow-600" />;
      case 'FILLED':
        return <CheckCircle size={16} className="text-green-600" />;
      case 'CANCELLED':
        return <XCircle size={16} className="text-red-600" />;
      case 'REJECTED':
        return <AlertCircle size={16} className="text-red-600" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'text-yellow-600 bg-yellow-100';
      case 'FILLED':
        return 'text-green-600 bg-green-100';
      case 'CANCELLED':
        return 'text-red-600 bg-red-100';
      case 'REJECTED':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="space-y-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded mb-4"></div>
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header and Statistics */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Order History</h1>
            <p className="text-gray-600">Track all your trading orders and their status</p>
          </div>
          
          {statistics && (
            <div className="mt-4 lg:mt-0 grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-lg font-bold">{statistics.totalOrders}</div>
                <div className="text-sm text-gray-600">Total</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-green-600">{statistics.filledOrders}</div>
                <div className="text-sm text-gray-600">Filled</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-red-600">{statistics.cancelledOrders}</div>
                <div className="text-sm text-gray-600">Cancelled</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-blue-600">{statistics.successRate}%</div>
                <div className="text-sm text-gray-600">Success Rate</div>
              </div>
            </div>
          )}
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2">
          {['ALL', 'PENDING', 'FILLED', 'CANCELLED', 'REJECTED'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status as any)}
              className={`btn ${filter === status ? 'btn-primary' : 'btn-secondary'}`}
            >
              {status}
              {status !== 'ALL' && orders && (
                <span className="ml-1 bg-white bg-opacity-20 px-1 rounded text-xs">
                  {orders.filter(o => o.status === status).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Orders Table */}
        <div className="card">
          {filteredOrders.length === 0 ? (
            <div className="p-6 text-center">
              <div className="text-gray-400 mb-2">
                <Clock size={48} className="mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-1">
                No {filter === 'ALL' ? '' : filter.toLowerCase()} orders
              </h3>
              <p className="text-gray-600">
                {filter === 'ALL' 
                  ? 'Start trading to see your orders here' 
                  : `No ${filter.toLowerCase()} orders found`
                }
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Order Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type & Side
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Quantity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date/Time
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {order.symbol} {order.strike_price} {order.option_type}
                          </div>
                          <div className="text-sm text-gray-500">
                            Exp: {new Date(order.expiry_date).toLocaleDateString()}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm text-gray-900">{order.order_type}</div>
                          <div className={`text-sm font-medium ${
                            order.side === 'BUY' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {order.side}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{order.quantity}</div>
                        {order.filled_quantity && order.filled_quantity !== order.quantity && (
                          <div className="text-xs text-gray-500">
                            Filled: {order.filled_quantity}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          {order.price && (
                            <div className="text-sm text-gray-900">
                              Limit: {formatCurrency(order.price)}
                            </div>
                          )}
                          {order.filled_price && (
                            <div className="text-sm text-gray-600">
                              Filled: {formatCurrency(order.filled_price)}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                          {getStatusIcon(order.status)}
                          <span className="ml-1">{order.status}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {formatDateTime(order.created_at)}
                        </div>
                        {order.updated_at !== order.created_at && (
                          <div className="text-xs text-gray-500">
                            Updated: {formatDateTime(order.updated_at)}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        {order.status === 'PENDING' && (
                          <button
                            onClick={() => handleCancelOrder(order.id)}
                            disabled={cancelOrderMutation.isLoading}
                            className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-red-700 bg-red-100 hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {cancelOrderMutation.isLoading ? (
                              <>
                                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-red-700 mr-1"></div>
                                Cancelling...
                              </>
                            ) : (
                              <>
                                <X size={12} className="mr-1" />
                                Cancel
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default OrderHistory;