import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { X } from 'lucide-react';
import type { OptionChainData, OrderRequest } from '../../types';
import { NIFTY_LOT_SIZE, BANK_NIFTY_LOT_SIZE } from '../../types';
import { tradingAPI } from '../../services/api';

interface OrderFormProps {
  option: OptionChainData;
  side: 'BUY' | 'SELL';
  onClose: () => void;
}

interface OrderFormData {
  order_type: 'MARKET' | 'LIMIT';
  quantity: number;
  price?: number;
}

const OrderForm: React.FC<OrderFormProps> = ({ option, side, onClose }) => {
  const queryClient = useQueryClient();
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT'>('MARKET');
  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm<OrderFormData>({
    defaultValues: {
      order_type: 'MARKET',
      quantity: option.symbol === 'NIFTY' ? NIFTY_LOT_SIZE : BANK_NIFTY_LOT_SIZE,
      price: option.ltp
    }
  });

  const watchedQuantity = watch('quantity');
  const watchedPrice = watch('price');

  const placeOrderMutation = useMutation({
    mutationFn: tradingAPI.placeOrder,
    onSuccess: () => {
      toast.success('Order placed successfully!');
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['portfolio'] });
      onClose();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to place order');
    }
  });

  const onSubmit = (data: OrderFormData) => {
    const orderRequest: OrderRequest = {
      symbol: option.symbol,
      strike_price: option.strike_price,
      expiry_date: option.expiry_date,
      option_type: option.option_type,
      order_type: data.order_type,
      side,
      quantity: data.quantity,
      ...(data.order_type === 'LIMIT' && { price: data.price })
    };

    placeOrderMutation.mutate(orderRequest);
  };

  const lotSize = option.symbol === 'NIFTY' ? NIFTY_LOT_SIZE : BANK_NIFTY_LOT_SIZE;
  const orderValue = watchedQuantity * (orderType === 'LIMIT' ? (watchedPrice || 0) : option.ltp);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">
            {side} {option.symbol} {option.option_type}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        <div className="mb-4 p-3 bg-gray-50 rounded">
          <div className="text-sm text-gray-600">
            <p><strong>Strike:</strong> {option.strike_price}</p>
            <p><strong>Expiry:</strong> {new Date(option.expiry_date).toLocaleDateString()}</p>
            <p><strong>LTP:</strong> ₹{option.ltp.toFixed(2)}</p>
            <p><strong>Bid/Ask:</strong> ₹{option.bid.toFixed(2)} / ₹{option.ask.toFixed(2)}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Order Type
            </label>
            <select
              {...register('order_type')}
              onChange={(e) => setOrderType(e.target.value as 'MARKET' | 'LIMIT')}
              className="input w-full"
            >
              <option value="MARKET">Market</option>
              <option value="LIMIT">Limit</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantity (Lot Size: {lotSize})
            </label>
            <input
              type="number"
              step={lotSize}
              min={lotSize}
              {...register('quantity', {
                required: 'Quantity is required',
                min: { value: lotSize, message: `Minimum quantity is ${lotSize}` },
                validate: (value) => 
                  value % lotSize === 0 || `Quantity must be in multiples of ${lotSize}`
              })}
              className="input w-full"
            />
            {errors.quantity && (
              <p className="text-red-600 text-sm mt-1">{errors.quantity.message}</p>
            )}
          </div>

          {orderType === 'LIMIT' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price (₹)
              </label>
              <input
                type="number"
                step="0.05"
                min="0.05"
                {...register('price', {
                  required: orderType === 'LIMIT' ? 'Price is required for limit orders' : false,
                  min: { value: 0.05, message: 'Minimum price is ₹0.05' }
                })}
                className="input w-full"
              />
              {errors.price && (
                <p className="text-red-600 text-sm mt-1">{errors.price.message}</p>
              )}
            </div>
          )}

          <div className="p-3 bg-blue-50 rounded">
            <div className="text-sm">
              <p><strong>Order Value:</strong> ₹{orderValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
              <p><strong>Side:</strong> <span className={side === 'BUY' ? 'text-green-600' : 'text-red-600'}>{side}</span></p>
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={placeOrderMutation.isLoading}
              className={`btn flex-1 ${side === 'BUY' ? 'btn-success' : 'btn-danger'}`}
            >
              {placeOrderMutation.isLoading ? 'Placing...' : `${side} Order`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrderForm;