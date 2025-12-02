import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sale } from '../types';
import { storage } from '../utils/storage';
import { ArrowLeftIcon, TrendingUpIcon, UsersIcon, DollarSignIcon, PackageIcon } from 'lucide-react';
export function History() {
  const navigate = useNavigate();
  const [sales, setSales] = useState<Sale[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const currentUser = storage.getCurrentUser();
  useEffect(() => {
    loadSales();
  }, [selectedDate]);
  const loadSales = () => {
    const allSales = storage.getSales();
    const selected = new Date(selectedDate).setHours(0, 0, 0, 0);
    let filtered = allSales.filter(sale => {
      const saleDate = new Date(sale.checkoutTimestamp).setHours(0, 0, 0, 0);
      return saleDate === selected;
    });
    // If employee, only show their sales
    if (currentUser?.role === 'employee') {
      filtered = filtered.filter(sale => sale.employeeId === currentUser.employeeId);
    }
    setSales(filtered.reverse());
  };
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.totalAmount, 0);
  const salesByEmployee = sales.reduce((acc, sale) => {
    const key = sale.employeeId;
    if (!acc[key]) {
      acc[key] = {
        name: sale.employeeName,
        total: 0,
        count: 0
      };
    }
    acc[key].total += sale.totalAmount;
    acc[key].count += 1;
    return acc;
  }, {} as Record<string, {
    name: string;
    total: number;
    count: number;
  }>);
  const allItems = sales.flatMap(sale => sale.items);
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
  const topProductsList = Object.values(topProducts).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  return <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
              <ArrowLeftIcon className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                {currentUser?.role === 'admin' ? 'Relatório de Vendas' : 'Minhas Vendas'}
              </h1>
              <p className="text-sm text-gray-600">
                Histórico de vendas finalizadas
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        {/* Date Selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Selecionar data
          </label>
          <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-green-100 rounded-lg">
                <DollarSignIcon className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Faturamento Total</p>
                <p className="text-2xl font-bold text-gray-800">
                  R$ {totalRevenue.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-100 rounded-lg">
                <TrendingUpIcon className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total de Vendas</p>
                <p className="text-2xl font-bold text-gray-800">
                  {sales.length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-purple-100 rounded-lg">
                {currentUser?.role === 'admin' ? <UsersIcon className="w-6 h-6 text-purple-600" /> : <PackageIcon className="w-6 h-6 text-purple-600" />}
              </div>
              <div>
                <p className="text-sm text-gray-600">
                  {currentUser?.role === 'admin' ? 'Vendedores Ativos' : 'Itens Vendidos'}
                </p>
                <p className="text-2xl font-bold text-gray-800">
                  {currentUser?.role === 'admin' ? Object.keys(salesByEmployee).length : allItems.reduce((sum, item) => sum + item.quantity, 0)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sales by Employee (Admin only) */}
        {currentUser?.role === 'admin' && Object.keys(salesByEmployee).length > 0 && <div className="bg-white rounded-xl shadow-md p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Vendas por Funcionário
              </h2>
              <div className="space-y-3">
                {Object.values(salesByEmployee).map((employee, index) => <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-semibold text-gray-800">
                        {employee.name}
                      </p>
                      <p className="text-sm text-gray-600">
                        {employee.count} vendas
                      </p>
                    </div>
                    <p className="text-lg font-bold text-green-600">
                      R$ {employee.total.toFixed(2)}
                    </p>
                  </div>)}
              </div>
            </div>}

        {/* Top Products */}
        {topProductsList.length > 0 && <div className="bg-white rounded-xl shadow-md p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Produtos Mais Vendidos
            </h2>
            <div className="space-y-3">
              {topProductsList.map((product, index) => <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-bold text-gray-400">
                      #{index + 1}
                    </span>
                    <div>
                      <p className="font-semibold text-gray-800">
                        {product.name}
                      </p>
                      <p className="text-sm text-gray-600">
                        {product.count} unidades
                      </p>
                    </div>
                  </div>
                  <p className="text-lg font-bold text-green-600">
                    R$ {product.revenue.toFixed(2)}
                  </p>
                </div>)}
            </div>
          </div>}

        {/* All Sales List */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Todas as Vendas
          </h2>
          {sales.length === 0 ? <p className="text-gray-500 text-center py-4">
              Nenhuma venda registrada nesta data
            </p> : <div className="space-y-4">
              {sales.map(sale => {
            const time = new Date(sale.checkoutTimestamp).toLocaleTimeString('pt-BR', {
              hour: '2-digit',
              minute: '2-digit'
            });
            return <div key={sale.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-semibold text-gray-800">
                          Venda #{sale.id.slice(-6)}
                        </p>
                        <p className="text-sm text-gray-600">
                          {sale.employeeName} • {time}
                        </p>
                      </div>
                      <p className="text-xl font-bold text-green-600">
                        R$ {sale.totalAmount.toFixed(2)}
                      </p>
                    </div>
                    <div className="space-y-1 border-t border-gray-100 pt-2">
                      {sale.items.map(item => <div key={item.id} className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">
                            {item.quantity}x {item.productName}
                          </span>
                          <span className="text-gray-800 font-medium">
                            R$ {(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>)}
                    </div>
                  </div>;
          })}
            </div>}
        </div>
      </div>
    </div>;
}