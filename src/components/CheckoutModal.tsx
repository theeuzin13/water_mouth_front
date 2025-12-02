import React, { useState } from 'react';
import { CartItem } from '../types';
import { XIcon, CheckCircleIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
interface CheckoutModalProps {
  items: CartItem[];
  total: number;
  employeeName: string;
  onConfirm: () => void;
  onClose: () => void;
}
export function CheckoutModal({
  items,
  total,
  employeeName,
  onConfirm,
  onClose
}: CheckoutModalProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const handleConfirm = () => {
    setIsConfirming(true);
    setTimeout(() => {
      setShowSuccess(true);
      setTimeout(() => {
        onConfirm();
        onClose();
      }, 1500);
    }, 500);
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <motion.div initial={{
      opacity: 0,
      scale: 0.9
    }} animate={{
      opacity: 1,
      scale: 1
    }} exit={{
      opacity: 0,
      scale: 0.9
    }} className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden">
        <AnimatePresence mode="wait">
          {!showSuccess ? <motion.div key="checkout" initial={{
          opacity: 0
        }} animate={{
          opacity: 1
        }} exit={{
          opacity: 0
        }}>
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold">Finalizar Compra</h3>
                  <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
                    <XIcon className="w-6 h-6" />
                  </button>
                </div>
                <p className="text-blue-100 mt-1">Vendedor: {employeeName}</p>
              </div>

              {/* Items */}
              <div className="p-6 max-h-96 overflow-y-auto">
                <h4 className="font-semibold text-gray-800 mb-3">
                  Itens da compra
                </h4>
                <div className="space-y-2">
                  {items.map(item => <div key={item.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">
                          {item.productName}
                        </p>
                        <p className="text-sm text-gray-500">
                          {item.quantity}x R$ {item.price.toFixed(2)}
                        </p>
                      </div>
                      <p className="font-semibold text-gray-800">
                        R$ {(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>)}
                </div>

                {/* Total */}
                <div className="mt-6 pt-4 border-t-2 border-gray-200">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-gray-800">
                      Total
                    </span>
                    <span className="text-3xl font-bold text-green-600">
                      R$ {total.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="bg-gray-50 p-6 flex gap-3">
                <button onClick={onClose} disabled={isConfirming} className="flex-1 py-3 px-4 bg-white border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50">
                  Cancelar
                </button>
                <button onClick={handleConfirm} disabled={isConfirming} className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50">
                  {isConfirming ? 'Processando...' : 'Confirmar'}
                </button>
              </div>
            </motion.div> : <motion.div key="success" initial={{
          opacity: 0,
          scale: 0.8
        }} animate={{
          opacity: 1,
          scale: 1
        }} className="p-12 text-center">
              <motion.div initial={{
            scale: 0
          }} animate={{
            scale: 1
          }} transition={{
            type: 'spring',
            damping: 10,
            stiffness: 200
          }}>
                <CheckCircleIcon className="w-24 h-24 text-green-500 mx-auto mb-4" />
              </motion.div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">
                Compra Finalizada!
              </h3>
              <p className="text-gray-600">Venda registrada com sucesso</p>
            </motion.div>}
        </AnimatePresence>
      </motion.div>
    </div>;
}