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
import { getCategories } from '@/lib/api/categories';
import { Product, Category } from '@/types';
import { Plus, Search, Edit, Trash2, AlertCircle, Download, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Toast from '@/components/ui/Toast';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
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
      // Trier les produits par ordre alphabétique (A-Z)
      const sortedData = [...data].sort((a, b) => 
        a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' })
      );
      setProducts(sortedData);
      setFilteredProducts(sortedData);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSearch() {
    if (!searchQuery.trim()) {
      setFilteredProducts(products);
      setCurrentPage(1);
      return;
    }

    try {
      // Recherche locale pour une meilleure performance
      const query = searchQuery.toLowerCase();
      const results = products.filter(product => 
        product.name.toLowerCase().includes(query) ||
        (product.categoryName && product.categoryName.toLowerCase().includes(query)) ||
        (product.supplier && product.supplier.toLowerCase().includes(query))
      );
      
      // Trier les résultats alphabétiquement
      const sortedResults = [...results].sort((a, b) => 
        a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' })
      );
      
      setFilteredProducts(sortedResults);
      setCurrentPage(1);
    } catch (error) {
      console.error('Search failed:', error);
    }
  }

  async function handleSaveProduct(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) {
    try {
      if (editingProduct) {
        await updateProduct(String(editingProduct.id), productData);
        setToast({ message: 'Product updated successfully!', type: 'success' });
      } else {
        await createProduct(productData);
        setToast({ message: 'Product added successfully!', type: 'success' });
      }
      await loadProducts();
      setIsModalOpen(false);
      setEditingProduct(null);
    } catch (error) {
      console.error('Failed to save product:', error);
      const errorMsg = error instanceof Error ? error.message : 'Failed to save product';
      setToast({ message: errorMsg, type: 'error' });
      throw error; // Re-throw pour que le modal puisse aussi gérer l'erreur
    }
  }

  async function handleDelete(productId: string) {
    setProductToDelete(productId);
    setDeleteConfirmOpen(true);
  }

  async function confirmDelete() {
    if (!productToDelete) return;
    
    try {
      await deleteProduct(productToDelete);
      await loadProducts();
      setToast({ message: 'Product deleted successfully', type: 'success' });
    } catch (error: any) {
      console.error('Failed to delete product:', error);
      
      // Si le produit n'existe déjà plus (404), recharger la liste quand même
      if (error?.message?.includes('not found') || error?.message?.includes('404')) {
        await loadProducts();
        setToast({ message: 'Product was already deleted', type: 'error' });
      } else {
        setToast({ message: 'Failed to delete product', type: 'error' });
      }
    } finally {
      setDeleteConfirmOpen(false);
      setProductToDelete(null);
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
  async function handleImportCSV(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const text = e.target?.result as string;
        const lines = text.split('\n').filter(line => line.trim());
        
        if (lines.length < 2) {
          setToast({ message: 'CSV file is empty or invalid', type: 'error' });
          return;
        }

        // Load categories to map names to IDs
        const categoriesData = await getCategories();
        const categoryMap = new Map(
          categoriesData.map((cat: Category) => [cat.name.toLowerCase(), cat.id])
        );

        let importedCount = 0;
        let failedCount = 0;

        // Skip header row (index 0), start from 1
        for (let i = 1; i < lines.length; i++) {
          if (!lines[i].trim()) continue;

          const values = lines[i].split(',').map(v => v.replace(/^"|"$/g, '').trim());
          
          // CSV format: Product Name, Category, Quantity, Supplier, Unit Price, Date Entry
          const categoryName = values[1]?.toLowerCase() || '';
          const categoryId = categoryMap.get(categoryName) || 1; // Default to first category if not found

          const newProduct = {
            name: values[0] || `Product ${i}`,
            categoryId: categoryId,
            quantity: parseInt(values[2]) || 0,
            supplier: values[3] || '',
            unitPrice: parseFloat(values[4]) || 0
          };

          try {
            await createProduct(newProduct);
            importedCount++;
          } catch (error) {
            console.error('Failed to import product:', error);
            failedCount++;
          }
        }

        await loadProducts();
        
        if (failedCount === 0) {
          setToast({ 
            message: `${importedCount} product(s) imported successfully!`, 
            type: 'success' 
          });
        } else {
          setToast({ 
            message: `Imported ${importedCount} product(s). ${failedCount} failed.`, 
            type: 'error' 
          });
        }
      } catch (error) {
        console.error('Import error:', error);
        setToast({ message: 'Failed to import CSV file', type: 'error' });
      }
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
                              {product.categoryName || product.category || 'N/A'}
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
                          <TableCell className="text-gray-600">{product.supplier || 'N/A'}</TableCell>
                          <TableCell className="font-medium">
                            {product.unitPrice ? Number(product.unitPrice).toFixed(2) : '0.00'} MAD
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
                                onClick={() => handleDelete(product.id)}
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

      <ConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title="Delete Product"
        description="Are you sure you want to permanently delete this product? This action cannot be undone and will remove all associated data."
        onConfirm={confirmDelete}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </DashboardLayout>
  );
}
