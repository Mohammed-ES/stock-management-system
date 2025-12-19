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
import ProductModal from '@/components/modals/ProductModal';
import { getProducts, createProduct, updateProduct, deleteProduct, searchProducts } from '@/lib/api/products';
import { Product } from '@/types';
import { Plus, Search, Edit, Trash2, AlertCircle, Download, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    handleSearch();
  }, [searchQuery, products]);

  async function loadProducts() {
    try {
      const data = await getProducts();
      setProducts(data);
      setFilteredProducts(data);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSearch() {
    if (!searchQuery.trim()) {
      setFilteredProducts(products);
      return;
    }

    try {
      const results = await searchProducts(searchQuery);
      setFilteredProducts(results);
      setCurrentPage(1);
    } catch (error) {
      console.error('Search failed:', error);
    }
  }

  async function handleSaveProduct(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) {
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, productData);
      } else {
        await createProduct(productData);
      }
      await loadProducts();
      setEditingProduct(null);
    } catch (error) {
      console.error('Failed to save product:', error);
    }
  }

  async function handleDelete(productId: string) {
    if (confirm('⚠️ Delete Product - Are you sure you want to permanently delete this product? This action cannot be undone.')) {
      try {
        await deleteProduct(id);
        await loadProducts();
      } catch (error) {
        console.error('Failed to delete product:', error);
      }
    }
  }

  function handleAddProduct() {
    setEditingProduct(null);
    setIsModalOpen(true);
  }

  function handleEditProduct(product: Product) {
    setEditingProduct(product);
    setIsModalOpen(true);
  }

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProducts = filteredProducts.slice(startIndex, endIndex);

  // Export to CSV
  function exportToCSV() {
    const headers = ['Product Name', 'Category', 'Quantity', 'Supplier', 'Unit Price', 'Date Entry'];
    const csvData = products.map(product => [
      product.name,
      product.categoryName || '',
      product.quantity,
      product.supplier || '',
      product.price,
      new Date().toLocaleDateString('en-US')
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `products_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Import from CSV
  function handleImportCSV(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n');
      const headers = lines[0].split(',');

      for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue;

        const values = lines[i].split(',').map(v => v.replace(/^"|"$/g, '').trim());
        
        const newProduct = {
          name: values[0],
          categoryId: 1, // Default category
          quantity: parseInt(values[2]) || 0,
          supplier: values[3] || '',
          price: parseFloat(values[4]) || 0,
          description: '',
          sku: `SKU-${Date.now()}-${i}`
        };

        try {
          await createProduct(newProduct);
        } catch (error) {
          console.error('Failed to import product:', error);
        }
      }

      loadProducts();
      alert('Import completed successfully!');
    };

    reader.readAsText(file);
    event.target.value = '';
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Products</h1>
            <p className="mt-2 text-sm text-gray-600">
              Manage your inventory products
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={exportToCSV} variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
            <Button 
              variant="outline" 
              className="gap-2 relative"
              onClick={() => document.getElementById('csv-upload')?.click()}
            >
              <Upload className="h-4 w-4" />
              Import CSV
              <input
                id="csv-upload"
                type="file"
                accept=".csv"
                onChange={handleImportCSV}
                className="hidden"
              />
            </Button>
            <Button onClick={handleAddProduct} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Product
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Products</CardTitle>
            <CardDescription>
              A comprehensive list of all products in your warehouse
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Search Bar */}
            <div className="mb-6 flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Search products by name, category, or supplier..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Products Table */}
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-16 animate-pulse rounded bg-gray-100"></div>
                ))}
              </div>
            ) : currentProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <AlertCircle className="h-12 w-12 text-gray-400" />
                <p className="mt-4 text-lg font-medium text-gray-900">No products found</p>
                <p className="mt-1 text-sm text-gray-500">
                  {searchQuery ? 'Try a different search query' : 'Get started by adding your first product'}
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Supplier</TableHead>
                        <TableHead>Unit Price</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {currentProducts.map((product) => (
                        <TableRow key={product.id}>
                          <TableCell className="font-medium">{product.name}</TableCell>
                          <TableCell>
                            <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">
                              {product.category}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span
                              className={cn(
                                'font-medium',
                                product.quantity < 10
                                  ? 'text-red-600'
                                  : product.quantity < 20
                                  ? 'text-yellow-600'
                                  : 'text-green-600'
                              )}
                            >
                              {product.quantity}
                            </span>
                          </TableCell>
                          <TableCell className="text-gray-600">{product.supplier}</TableCell>
                          <TableCell className="font-medium">
                            {product.unitPrice ? product.unitPrice.toFixed(2) : '0.00'} MAD
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEditProduct(product)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteProduct(product.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-4 flex items-center justify-between">
                    <p className="text-sm text-gray-600">
                      Showing {startIndex + 1} to {Math.min(endIndex, filteredProducts.length)} of{' '}
                      {filteredProducts.length} products
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        disabled={currentPage === 1}
                      >
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        disabled={currentPage === totalPages}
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

      {/* Product Modal */}
      <ProductModal
        open={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingProduct(null);
        }}
        onSave={handleSaveProduct}
        product={editingProduct}
      />
    </DashboardLayout>
  );
}
