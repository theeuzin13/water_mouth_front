import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sale } from '../types';
import { storage } from '../utils/storage';
import { ArrowLeftIcon, TrendingUpIcon, DollarSignIcon, PackageIcon, CalendarIcon } from 'lucide-react';
import { motion } from 'framer-motion';
type Period = 'today' | 'week' | 'month' | 'all';
export function MySales() {
  const navigate = useNavigate();
  const currentUser = storage.getCurrentUser();
  const [sales, setSales] = useState<Sale[]>([]);
  const [period, setPeriod] = useState<Period>('today');
  useEffect(() => {
    if (!currentUser || currentUser.role !== 'employee') {
      navigate('/');
      return;
    }
    loadSales();
  }, [currentUser, navigate, period]);
  const loadSales = () => {
    if (!currentUser?.employeeId) return;
    const allSales = storage.getSales();
    const mySales = allSales.filter(sale => sale.employeeId === currentUser.employeeId);
    const now = new Date();
    let filtered: Sale[] = [];
    switch (period) {
      case 'today':
        const today = now.setHours(0, 0, 0, 0);
        filtered = mySales.filter(sale => {
          const saleDate = new Date(sale.checkoutTimestamp).setHours(0, 0, 0, 0);
          return saleDate === today;
        });
        break;
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        filtered = mySales.filter(sale => new Date(sale.checkoutTimestamp) >= weekAgo);
        break;
      case 'month':
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        filtered = mySales.filter(sale => new Date(sale.checkoutTimestamp) >= monthAgo);
        break;
      case 'all':
        filtered = mySales;
        break;
    }
    setSales(filtered.reverse());
  };
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.totalAmount, 0);
  const totalSales = sales.length;
  const allItems = sales.flatMap(sale => sale.items);
  const totalItems = allItems.reduce((sum, item) => sum + item.quantity, 0);
  const topProducts = allItems.reduce((acc, item) => {
    const key = item.productName;
    if (!acc[key]) {
      acc[key] = {
        name: item.productName,
        count: 0,
        revenue: 0
      };
    }
    acc[key].count += item.quantity;
    acc[key].revenue += item.price * item.quantity;
    return acc;
  }, {} as Record<string, {
    name: string;
    count: number;
    revenue: number;
  }>);
  const topProductsList = Object.values(topProducts).sort((a, b) => b.count - a.revenue).slice(0, 5);
  const averageTicket = totalSales > 0 ? totalRevenue / totalSales : 0;
  const periods: {
    value: Period;
    label: string;
  }[] = [{
    value: 'today',
    label: 'Hoje'
  }, {
    value: 'week',
    label: '7 dias'
  }, {
    value: 'month',
    label: '30 dias'
  }, {
    value: 'all',
    label: 'Tudo'
  }];
  if (!currentUser) return null;
  return <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4 mb-4">
            <button onClick={() => navigate('/sales')} className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
              <ArrowLeftIcon className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Minhas Vendas
              </h1>
              <p className="text-sm text-gray-600">{currentUser.name}</p>
            </div>
          </div>

          {/* Period Selector */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {periods.map(p => <button key={p.value} onClick={() => setPeriod(p.value)} className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${period === p.value ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                {p.label}
              </button>)}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-4">
        {/* Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <motion.div initial={{
          opacity: 0,
          y: 20
        }} animate={{
          opacity: 1,
          y: 0
        }} transition={{
          delay: 0
        }} className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-green-50 rounded-lg">
                <DollarSignIcon className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-600 font-medium uppercase tracking-wide">
                  Receita
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  R$ {totalRevenue.toFixed(2)}
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{
          opacity: 0,
          y: 20
        }} animate={{
          opacity: 1,
          y: 0
        }} transition={{
          delay: 0.1
        }} className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-50 rounded-lg">
                <TrendingUpIcon className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-600 font-medium uppercase tracking-wide">
                  Vendas
                </p>
                <p className="text-2xl font-bold text-gray-900">{totalSales}</p>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{
          opacity: 0,
          y: 20
        }} animate={{
          opacity: 1,
          y: 0
        }} transition={{
          delay: 0.2
        }} className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-purple-50 rounded-lg">
                <PackageIcon className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-600 font-medium uppercase tracking-wide">
                  Itens
                </p>
                <p className="text-2xl font-bold text-gray-900">{totalItems}</p>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{
          opacity: 0,
          y: 20
        }} animate={{
          opacity: 1,
          y: 0
        }} transition={{
          delay: 0.3
        }} className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-orange-50 rounded-lg">
                <CalendarIcon className="w-5 h-5 text-orange-600" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-600 font-medium uppercase tracking-wide">
                  Ticket Médio
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  R$ {averageTicket.toFixed(2)}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Top Products */}
        {topProductsList.length > 0 && <motion.div initial={{
        opacity: 0,
        y: 20
      }} animate={{
        opacity: 1,
        y: 0
      }} transition={{
        delay: 0.4
      }} className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              Produtos Mais Vendidos
            </h2>
            <div className="space-y-3">
              {topProductsList.map((product, index) => <div key={index} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-gray-400 w-6">
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-medium text-gray-900">
                        {product.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {product.count} unidades
                      </p>
                    </div>
                  </div>
                  <p className="font-semibold text-gray-900">
                    R$ {product.revenue.toFixed(2)}
                  </p>
                </div>)}
            </div>
          </motion.div>}

        {/* Sales History */}
        <motion.div initial={{
        opacity: 0,
        y: 20
      }} animate={{
        opacity: 1,
        y: 0
      }} transition={{
        delay: 0.5
      }} className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            Histórico de Vendas
          </h2>
          {sales.length === 0 ? <div className="text-center py-12">
              <TrendingUpIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">
                Nenhuma venda no período
              </p>
              <p className="text-sm text-gray-400 mt-1">
                Suas vendas aparecerão aqui
              </p>
            </div> : <div className="space-y-3">
              {sales.map((sale, index) => {
            const date = new Date(sale.checkoutTimestamp);
            const dateString = date.toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: 'short'
            });
            const timeString = date.toLocaleTimeString('pt-BR', {
              hour: '2-digit',
              minute: '2-digit'
            });
            return <motion.div key={sale.id} initial={{
              opacity: 0,
              x: -20
            }} animate={{
              opacity: 1,
              x: 0
            }} transition={{
              delay: index * 0.05
            }} className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {dateString} às {timeString}
                        </p>
                        <p className="text-sm text-gray-500">
                          {sale.items.length}{' '}
                          {sale.items.length === 1 ? 'item' : 'itens'}
                        </p>
                      </div>
                      <p className="text-xl font-bold text-gray-900">
                        R$ {sale.totalAmount.toFixed(2)}
                      </p>
                    </div>
                    <div className="space-y-1 border-t border-gray-100 pt-3">
                      {sale.items.map(item => <div key={item.id} className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">
                            {item.quantity}x {item.productName}
                          </span>
                          <span className="text-gray-900 font-medium">
                            R$ {(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>)}
                    </div>
                  </motion.div>;
          })}
            </div>}
        </motion.div>
      </div>
    </div>;
}