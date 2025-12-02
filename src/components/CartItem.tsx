import React from 'react';
import { CartItem as CartItemType } from '../types';
import { MinusIcon, PlusIcon, TrashIcon } from 'lucide-react';
import { motion } from 'framer-motion';
interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}
export function CartItem({
  item,
  onUpdateQuantity,
  onRemove
}: CartItemProps) {
  return <motion.div layout initial={{
    opacity: 0,
    x: 20
  }} animate={{
    opacity: 1,
    x: 0
  }} exit={{
    opacity: 0,
    x: -20
  }} className="bg-white rounded-lg p-3 border border-gray-200">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <h4 className="font-medium text-gray-800 text-sm">
            {item.productName}
          </h4>
          <p className="text-xs text-gray-500">
            R$ {item.price.toFixed(2)} cada
          </p>
        </div>
        <button onClick={() => onRemove(item.id)} className="p-1 hover:bg-red-50 rounded text-red-600 transition-colors">
          <TrashIcon className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))} className="p-1 hover:bg-gray-100 rounded transition-colors">
            <MinusIcon className="w-4 h-4" />
          </button>
          <span className="w-8 text-center font-medium text-sm">
            {item.quantity}
          </span>
          <button onClick={() => onUpdateQuantity(item.id, item.quantity + 1)} className="p-1 hover:bg-gray-100 rounded transition-colors">
            <PlusIcon className="w-4 h-4" />
          </button>
        </div>
        <p className="font-semibold text-green-600 text-sm">
          R$ {(item.price * item.quantity).toFixed(2)}
        </p>
      </div>
    </motion.div>;
}