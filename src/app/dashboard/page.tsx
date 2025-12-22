'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import StockChart from '@/components/charts/StockChart';
import { getProducts } from '@/lib/api/products';
import { getCategories } from '@/lib/api/categories';
import { getRecentMovements, getStockFlowData } from '@/lib/api/movements';
import { Movement, StockFlowData } from '@/types';
import { Package, FolderTree, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function DashboardPage() {
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalCategories, setTotalCategories] = useState(0);
  const [lowStockAlerts, setLowStockAlerts] = useState(0);
  const [recentMovements, setRecentMovements] = useState<Movement[]>([]);
  const [stockFlowData, setStockFlowData] = useState<StockFlowData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    async function loadDashboardData() {
      // Vérifier si l'utilisateur est connecté
      const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
      if (!token) {
        window.location.href = '/login';
        return;
      }
      
      try {
        const [products, categories, movements, flowData] = await Promise.all([
          getProducts(),
          getCategories(),
          getRecentMovements(8),
          getStockFlowData(),
        ]);

        console.log('Dashboard data loaded:', { 
          productsCount: products.length, 
          categoriesCount: categories.length,
          movementsCount: movements.length,
          flowData: flowData
        });

        // Transformer les données du flux de stock pour le graphique
        let chartData: StockFlowData[] = [];
        if (flowData && flowData.dates && Array.isArray(flowData.dates)) {
          chartData = flowData.dates.map((date: string, index: number) => ({
            month: date,
            entries: flowData.entries[index] || 0,
            exits: flowData.exits[index] || 0,
          }));
        }

        setTotalProducts(products.length);
        setTotalCategories(categories.length);
        setLowStockAlerts(products.filter((p) => p.quantity < 10).length);
        setRecentMovements(movements);
        setStockFlowData(chartData);
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
        // L'erreur 401 sera gérée automatiquement par apiCall qui redirige vers login
      } finally {
        setIsLoading(false);
      }
    }

    if (mounted) {
      loadDashboardData();
    }
  }, [mounted]);

  const stats = [
    {
      name: 'Total Products',
      value: totalProducts,
      icon: Package,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      name: 'Categories',
      value: totalCategories,
      icon: FolderTree,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      name: 'Low Stock Alerts',
      value: lowStockAlerts,
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
  ];

  return (
    <DashboardLayout>
      <div className={cn("space-y-6", mounted && "animate-in fade-in duration-700")}>
        <div className="animate-in slide-in-from-top duration-500">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-sm text-gray-600">
            Overview of your warehouse inventory and recent activity
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card 
                key={stat.name} 
                className={cn(
                  "animate-in slide-in-from-bottom duration-500",
                  mounted && `animation-delay-${index * 100}`
                )}
              >
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-700">
                    {stat.name}
                  </CardTitle>
                  <div className={`flex h-10 w-10 items-center justify-center rounded-full ${stat.bgColor}`}>
                    <Icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-gray-900">{stat.value}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="animate-in slide-in-from-left duration-700 delay-300">
          <CardHeader>
            <CardTitle>Inventory Movement Analytics</CardTitle>
            <CardDescription>Entry and exit trends over the last month</CardDescription>
          </CardHeader>
          <CardContent>
            <StockChart data={stockFlowData} />
          </CardContent>
        </Card>

        <Card className="animate-in slide-in-from-right duration-700 delay-300">
          <CardHeader>
            <CardTitle>Recent Movements</CardTitle>
            <CardDescription>Latest stock entries and exits</CardDescription>
          </CardHeader>
          <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead className="text-right">Quantity</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentMovements.map((movement, index) => (
                      <TableRow 
                        key={movement.id}
                        className={cn(
                          "animate-in fade-in duration-500",
                          `animation-delay-${(index + 1) * 100}`
                        )}
                      >
                        <TableCell className="font-medium">{movement.productName}</TableCell>
                        <TableCell className="text-right">{movement.quantity}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {movement.type === 'entry' ? (
                              <>
                                <TrendingUp className="h-4 w-4 text-green-600" />
                                <span className="font-medium text-green-600">Entry</span>
                              </>
                            ) : (
                              <>
                                <TrendingDown className="h-4 w-4 text-red-600" />
                                <span className="font-medium text-red-600">Exit</span>
                              </>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-gray-600">
                          {new Date(movement.date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
