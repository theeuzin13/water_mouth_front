import React from 'react';
import { CartItem as CartItemType } from '../types';
import { CartItem } from './CartItem';
import { ShoppingCartIcon, XIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
interface CartProps {
  items: CartItemType[];
  isOpen: boolean;
  onClose: () => void;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
  onCheckout: () => void;
}
export function Cart({
  items,
  isOpen,
  onClose,
  onUpdateQuantity,
  onRemove,
  onCheckout
}: CartProps) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  return <>
      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && <motion.div initial={{
        opacity: 0
      }} animate={{
        opacity: 1
      }} exit={{
        opacity: 0
      }} onClick={onClose} className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden" />}
      </AnimatePresence>

      {/* Cart Sidebar */}
      <motion.div initial={{
      x: '100%'
    }} animate={{
      x: isOpen ? 0 : '100%'
    }} transition={{
      type: 'spring',
      damping: 30,
      stiffness: 300
    }} className="fixed right-0 top-0 h-full w-full max-w-md bg-gray-50 shadow-2xl z-50 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShoppingCartIcon className="w-6 h-6 text-blue-600" />
              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  Carrinho
                </h2>
                <p className="text-xs text-gray-500">
                  {itemCount} {itemCount === 1 ? 'item' : 'itens'}
                </p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <XIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4">
          <AnimatePresence mode="popLayout">
            {items.length === 0 ? <motion.div initial={{
            opacity: 0
          }} animate={{
            opacity: 1
          }} exit={{
            opacity: 0
          }} className="flex flex-col items-center justify-center h-full text-center">
                <ShoppingCartIcon className="w-16 h-16 text-gray-300 mb-4" />
                <p className="text-gray-500 font-medium">Carrinho vazio</p>
                <p className="text-sm text-gray-400 mt-1">
                  Adicione produtos para começar
                </p>
              </motion.div> : <div className="space-y-3">
                {items.map(item => <CartItem key={item.id} item={item} onUpdateQuantity={onUpdateQuantity} onRemove={onRemove} />)}
              </div>}
          </AnimatePresence>
        </div>

        {/* Footer */}
        {items.length > 0 && <div className="bg-white border-t border-gray-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-600 font-medium">Total</span>
              <span className="text-2xl font-bold text-green-600">
                R$ {total.toFixed(2)}
              </span>
            </div>
            <motion.button whileHover={{
          scale: 1.02
        }} whileTap={{
          scale: 0.98
        }} onClick={onCheckout} className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg">
              Finalizar Compra
            </motion.button>
          </div>}
      </motion.div>
    </>;
}