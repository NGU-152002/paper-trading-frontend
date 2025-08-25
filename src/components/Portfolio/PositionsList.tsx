import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import type { Position } from '../../types';
import { portfolioAPI } from '../../services/api';
import { TrendingUp, TrendingDown, X } from 'lucide-react';

interface PositionsListProps {
  positions: Position[];
  isLoading: boolean;
}

const PositionsList: React.FC<PositionsListProps> = ({ positions, isLoading }) => {
  const [closingPosition, setClosingPosition] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const closePositionMutation = useMutation({
    mutationFn: ({ positionId, exitPrice }: { positionId: string; exitPrice: number }) =>
      portfolioAPI.closePosition(positionId, exitPrice),
    onSuccess: (data) => {
      toast.success(`Position closed! Realized P&L: ₹${data.realizedPnl.toFixed(2)}`);
      queryClient.invalidateQueries({ queryKey: ['positions'] });
      queryClient.invalidateQueries({ queryKey: ['portfolioSummary'] });
      setClosingPosition(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to close position');
      setClosingPosition(null);
    }
  });

  const handleClosePosition = (position: Position) => {
    const exitPrice = position.current_price;
    setClosingPosition(position.id);
    closePositionMutation.mutate({ positionId: position.id, exitPrice });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  const getPnlColor = (amount: number) => {
    return amount >= 0 ? 'text-green-600' : 'text-red-600';
  };

  const getPnlIcon = (amount: number) => {
    return amount >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />;
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-16 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (positions.length === 0) {
    return (
      <div className="p-6 text-center">
        <div className="text-gray-400 mb-2">
          <TrendingUp size={48} className="mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-1">No positions yet</h3>
        <p className="text-gray-600">Start trading to see your positions here</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Symbol
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Strike & Type
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Quantity
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Entry Price
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Current Price
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              P&L
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Expiry
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {positions.map((position) => (
            <tr key={position.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">{position.symbol}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900">
                  {position.strike_price} {position.option_type}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900">
                  {position.quantity > 0 ? '+' : ''}{position.quantity}
                </div>
                <div className="text-xs text-gray-500">
                  {position.quantity > 0 ? 'Long' : 'Short'}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900">
                  {formatCurrency(position.entry_price)}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900">
                  {formatCurrency(position.current_price)}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className={`flex items-center text-sm font-medium ${getPnlColor(position.unrealized_pnl)}`}>
                  {getPnlIcon(position.unrealized_pnl)}
                  <span className="ml-1">{formatCurrency(position.unrealized_pnl)}</span>
                </div>
                <div className="text-xs text-gray-500">
                  {((position.unrealized_pnl / (Math.abs(position.quantity) * position.entry_price)) * 100).toFixed(2)}%
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900">
                  {formatDate(position.expiry_date)}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button
                  onClick={() => handleClosePosition(position)}
                  disabled={closingPosition === position.id}
                  className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-red-700 bg-red-100 hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {closingPosition === position.id ? (
                    <>
                      <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-red-700 mr-1"></div>
                      Closing...
                    </>
                  ) : (
                    <>
                      <X size={12} className="mr-1" />
                      Close
                    </>
                  )}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PositionsList;