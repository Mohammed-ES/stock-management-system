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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getMovements, createMovement } from '@/lib/api/movements';
import { getProducts } from '@/lib/api/products';
import { Movement, Product } from '@/types';
import { Plus, TrendingUp, TrendingDown, ArrowLeftRight, Download, BarChart3, PieChart, Search } from 'lucide-react';
import { BarChart, Bar, PieChart as RePieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function MovementsPage() {
  const [movements, setMovements] = useState<Movement[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const itemsPerPage = 10;
  const [formData, setFormData] = useState({
    productId: '',
    productName: '',
    quantity: 0,
    type: 'entry' as 'entry' | 'exit',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [movementsData, productsData] = await Promise.all([
        getMovements(),
        getProducts(),
      ]);
      // Normaliser les types IN/OUT vers entry/exit
      const normalizedMovements = movementsData.map(m => ({
        ...m,
        type: (m.type === 'IN' || m.type === 'entry') ? 'entry' : 'exit'
      }));
      
      // Dédupliquer les mouvements basé sur id
      const uniqueMovements = Array.from(
        new Map(normalizedMovements.map(m => [m.id, m])).values()
      );
      
      // Trier par nom de produit (A-Z)
      const sortedMovements = uniqueMovements.sort((a, b) => {
        const nameCompare = a.productName.localeCompare(b.productName, 'fr', { sensitivity: 'base' });
        // Si même nom, trier par date (plus récent d'abord)
        if (nameCompare === 0) {
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        }
        return nameCompare;
      });
      
      setMovements(sortedMovements);
      
      // Trier les produits par ordre alphabétique (A-Z)
      const sortedProducts = [...productsData].sort((a, b) => 
        a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' })
      );
      setProducts(sortedProducts);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSaveMovement(e: React.FormEvent) {
    e.preventDefault();
    try {
      const selectedProduct = products.find((p) => p.id === formData.productId);
      if (!selectedProduct) return;

      await createMovement({
        ...formData,
        productName: selectedProduct.name,
        date: new Date(formData.date),
      });

      await loadData();
      setIsModalOpen(false);
      setFormData({
        productId: '',
        productName: '',
        quantity: 0,
        type: 'entry',
        date: new Date().toISOString().split('T')[0],
        notes: '',
      });
    } catch (error) {
      console.error('Failed to save movement:', error);
    }
  }

  function handleAddMovement() {
    setFormData({
      productId: '',
      productName: '',
      quantity: 0,
      type: 'entry',
      date: new Date().toISOString().split('T')[0],
      notes: '',
    });
    setIsModalOpen(true);
  }

  // Calculate statistics
  const totalEntries = movements
    .filter((m) => m.type === 'entry')
    .reduce((sum, m) => sum + m.quantity, 0);
  const totalExits = movements
    .filter((m) => m.type === 'exit')
    .reduce((sum, m) => sum + m.quantity, 0);
  const netFlow = totalEntries - totalExits;
  const entriesCount = movements.filter((m) => m.type === 'entry').length;
  const exitsCount = movements.filter((m) => m.type === 'exit').length;

  // Filter movements based on search query
  const filteredMovements = movements.filter(movement => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      movement.productName.toLowerCase().includes(query) ||
      movement.type.toLowerCase().includes(query) ||
      (movement.notes && movement.notes.toLowerCase().includes(query)) ||
      movement.quantity.toString().includes(query) ||
      new Date(movement.date).toLocaleDateString('en-US').toLowerCase().includes(query)
    );
  });

  // Export to CSV
  function exportToCSV() {
    const headers = ['Date', 'Product Name', 'Type', 'Quantity', 'Notes', 'Status'];
    const csvData = movements.map(movement => [
      new Date(movement.date).toLocaleDateString('en-US'),
      movement.productName,
      movement.type === 'entry' ? 'Entry' : 'Exit',
      movement.quantity,
      movement.notes || '',
      movement.type === 'entry' ? 'Stock In' : 'Stock Out'
    ]);

    // Add summary statistics
    csvData.push([]);
    csvData.push(['SUMMARY STATISTICS']);
    csvData.push(['Total Entries', totalEntries.toString()]);
    csvData.push(['Total Exits', totalExits.toString()]);
    csvData.push(['Net Flow', netFlow.toString()]);
    csvData.push(['Number of Entry Transactions', entriesCount.toString()]);
    csvData.push(['Number of Exit Transactions', exitsCount.toString()]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `movements_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Data for charts
  const pieData = [
    { name: 'Entries', value: totalEntries, color: '#10b981' },
    { name: 'Exits', value: totalExits, color: '#ef4444' }
  ];

  const barData = [
    { name: 'Entries', count: entriesCount, quantity: totalEntries },
    { name: 'Exits', count: exitsCount, quantity: totalExits }
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Stock Movements</h1>
            <p className="mt-2 text-sm text-gray-600">
              Track all entries and exits of products
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={exportToCSV} variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
            <Button onClick={handleAddMovement} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Movement
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Entries</p>
                  <p className="mt-2 text-3xl font-bold text-green-600">{totalEntries}</p>
                </div>
                <div className="rounded-full bg-green-50 p-3">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Exits</p>
                  <p className="mt-2 text-3xl font-bold text-red-600">{totalExits}</p>
                </div>
                <div className="rounded-full bg-red-50 p-3">
                  <TrendingDown className="h-6 w-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Net Flow</p>
                  <p className="mt-2 text-3xl font-bold text-blue-600">{netFlow}</p>
                </div>
                <div className="rounded-full bg-blue-50 p-3">
                  <ArrowLeftRight className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Movement Distribution
              </CardTitle>
              <CardDescription>Total quantity by movement type</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RePieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </RePieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Transactions Overview
              </CardTitle>
              <CardDescription>Number of transactions and quantities</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#3b82f6" name="Transactions" />
                  <Bar dataKey="quantity" fill="#8b5cf6" name="Total Quantity" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Movements Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Movements</CardTitle>
            <CardDescription>Complete history of stock entries and exits</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Search Bar */}
            <div className="mb-6 flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Search by product name, type, date, or notes..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1); // Reset to first page on search
                  }}
                  className="pl-10"
                />
              </div>
            </div>

            {isLoading ? (
              <div className="space-y-3">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="h-16 animate-pulse rounded bg-gray-100"></div>
                ))}
              </div>
            ) : (
              <>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Notes</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredMovements.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((movement) => (
                      <TableRow key={movement.id}>
                        <TableCell className="font-medium">{movement.productName}</TableCell>
                        <TableCell className="font-semibold">{movement.quantity}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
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
                        <TableCell className="text-sm text-gray-500">
                          {movement.notes || '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              
              {/* Pagination */}
              {filteredMovements.length > itemsPerPage && (
                <div className="mt-4 flex items-center justify-between">
                  <p className="text-sm text-gray-600">
                    Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredMovements.length)} of {filteredMovements.length} movements
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.min(Math.ceil(filteredMovements.length / itemsPerPage), p + 1))}
                      disabled={currentPage >= Math.ceil(filteredMovements.length / itemsPerPage)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add Movement Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <form onSubmit={handleSaveMovement}>
            <DialogHeader>
              <DialogTitle>Add Stock Movement</DialogTitle>
              <DialogDescription>
                Record a new entry or exit of products in your warehouse.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="product">Product</Label>
                <Select
                  value={formData.productId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, productId: value })
                  }
                  required
                >
                  <SelectTrigger id="product">
                    <SelectValue placeholder="Select a product" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((product) => (
                      <SelectItem key={product.id} value={String(product.id)}>
                        {product.name} (Stock: {product.quantity})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="type">Movement Type</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value: 'entry' | 'exit') =>
                    setFormData({ ...formData, type: value })
                  }
                  required
                >
                  <SelectTrigger id="type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="entry">Entry (Stock In)</SelectItem>
                    <SelectItem value="exit">Exit (Stock Out)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  value={formData.quantity}
                  onChange={(e) =>
                    setFormData({ ...formData, quantity: parseInt(e.target.value) })
                  }
                  placeholder="0"
                  min="1"
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Input
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Additional information..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Add Movement</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
