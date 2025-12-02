import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Product, CartItem, Sale } from '../types';
import { storage } from '../utils/storage';
import { ProductCard } from '../components/ProductCard';
import { Cart } from '../components/Cart';
import { CheckoutModal } from '../components/CheckoutModal';
import { LogOutIcon, BarChart3Icon, ShoppingCartIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
export function Sales() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(storage.getCurrentUser());
  const [products] = useState<Product[]>(storage.getProducts());
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  useEffect(() => {
    if (!currentUser || currentUser.role !== 'employee') {
      navigate('/');
      return;
    }
    loadCart();
  }, [currentUser, navigate]);
  const loadCart = () => {
    if (currentUser?.employeeId) {
      const savedCart = storage.getCart(currentUser.employeeId);
      setCart(savedCart);
    }
  };
  const saveCart = (newCart: CartItem[]) => {
    if (currentUser?.employeeId) {
      storage.saveCart(currentUser.employeeId, newCart);
      setCart(newCart);
    }
  };
  const handleProductSelect = (product: Product) => {
    const existingItem = cart.find(item => item.productId === product.id);
    let newCart: CartItem[];
    if (existingItem) {
      newCart = cart.map(item => item.productId === product.id ? {
        ...item,
        quantity: item.quantity + 1
      } : item);
    } else {
      const newItem: CartItem = {
        id: Date.now().toString(),
        productId: product.id,
        productName: product.name,
        price: product.price,
        quantity: 1
      };
      newCart = [...cart, newItem];
    }
    saveCart(newCart);
    setIsCartOpen(true);
  };
  const handleUpdateQuantity = (id: string, quantity: number) => {
    const newCart = cart.map(item => item.id === id ? {
      ...item,
      quantity
    } : item);
    saveCart(newCart);
  };
  const handleRemoveItem = (id: string) => {
    const newCart = cart.filter(item => item.id !== id);
    saveCart(newCart);
  };
  const handleCheckout = () => {
    setShowCheckout(true);
  };
  const handleConfirmCheckout = () => {
    if (!currentUser?.employeeId) return;
    const sale: Sale = {
      id: Date.now().toString(),
      items: cart,
      totalAmount: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
      employeeId: currentUser.employeeId,
      employeeName: currentUser.name,
      timestamp: Date.now(),
      checkoutTimestamp: Date.now()
    };
    storage.addSale(sale);
    storage.clearCart(currentUser.employeeId);
    setCart([]);
    setShowCheckout(false);
    setIsCartOpen(false);
  };
  const handleLogout = () => {
    storage.setCurrentUser(null);
    navigate('/');
  };
  const categories = ['Todos', ...Array.from(new Set(products.map(p => p.category)))];
  const filteredProducts = selectedCategory === 'Todos' ? products : products.filter(p => p.category === selectedCategory);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  if (!currentUser) return null;
  return <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                Água na Boca IF
              </h1>
              <p className="text-sm text-gray-600">
                Vendedor:{' '}
                <span className="font-semibold">{currentUser.name}</span>
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => navigate('/my-sales')} className="p-2 rounded-lg bg-purple-50 text-purple-600 hover:bg-purple-100 transition-colors" title="Minhas Vendas">
                <BarChart3Icon className="w-5 h-5" />
              </button>
              <motion.button whileHover={{
              scale: 1.05
            }} whileTap={{
              scale: 0.95
            }} onClick={() => setIsCartOpen(true)} className="relative p-2 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors">
                <ShoppingCartIcon className="w-5 h-5" />
                <AnimatePresence>
                  {cartItemCount > 0 && <motion.span initial={{
                  scale: 0
                }} animate={{
                  scale: 1
                }} exit={{
                  scale: 0
                }} className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                      {cartItemCount}
                    </motion.span>}
                </AnimatePresence>
              </motion.button>
              <button onClick={handleLogout} className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors">
                <LogOutIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 pb-24">
        {/* Category Filter */}
        <div className="mb-6 overflow-x-auto">
          <div className="flex gap-2 pb-2">
            {categories.map(category => <motion.button key={category} whileHover={{
            scale: 1.05
          }} whileTap={{
            scale: 0.95
          }} onClick={() => setSelectedCategory(category)} className={`px-4 py-2 rounded-full whitespace-nowrap font-medium transition-colors ${selectedCategory === category ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`}>
                {category}
              </motion.button>)}
          </div>
        </div>

        {/* Products Grid */}
        <div>
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Produtos</h2>
          <motion.div layout className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map((product, index) => <motion.div key={product.id} initial={{
            opacity: 0,
            y: 20
          }} animate={{
            opacity: 1,
            y: 0
          }} transition={{
            delay: index * 0.05
          }}>
                <ProductCard product={product} onSelect={handleProductSelect} />
              </motion.div>)}
          </motion.div>
        </div>
      </div>

      {/* Cart Sidebar */}
      <Cart items={cart} isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} onUpdateQuantity={handleUpdateQuantity} onRemove={handleRemoveItem} onCheckout={handleCheckout} />

      {/* Checkout Modal */}
      <AnimatePresence>
        {showCheckout && <CheckoutModal items={cart} total={cart.reduce((sum, item) => sum + item.price * item.quantity, 0)} employeeName={currentUser.name} onConfirm={handleConfirmCheckout} onClose={() => setShowCheckout(false)} />}
      </AnimatePresence>
    </div>;
}