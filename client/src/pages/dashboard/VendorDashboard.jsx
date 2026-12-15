import { useEffect, useState, useCallback } from 'react';
import {
  LayoutDashboard,
  Package,
  Plus,
  ShoppingCart,
  IndianRupee,
  Edit3,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Boxes,
} from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatCard from '../../components/dashboard/StatCard';
import DashboardTable from '../../components/dashboard/DashboardTable';
import {
  fetchVendorDashboard,
  createVendorProduct,
  updateVendorProduct,
  deleteVendorProduct,
} from '../../services/dashboardService';
import { updateVendorOrderStatus } from '../../services/orderService';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Product Listings', icon: Package },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'earnings', label: 'Earnings', icon: IndianRupee },
];

const PRODUCT_CATEGORIES = [
  'Indoor Plants',
  'Outdoor Plants',
  'Flowering Plants',
  'Seeds',
  'Pots & Planters',
  'Gardening Tools',
];

const EMPTY_FORM = {
  name: '',
  category: 'Indoor Plants',
  price: '',
  stock: '',
  description: '',
  imageUrl: '',
  isActive: true,
};

function VendorDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const loadVendorData = useCallback(async () => {
    try {
      const data = await fetchVendorDashboard();
      setDashboardData(data);
      setError('');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load vendor dashboard.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVendorData();
  }, [loadVendorData]);

  const openAddModal = () => {
    setEditingProductId(null);
    setProductForm(EMPTY_FORM);
    setShowForm(true);
    setFeedback(null);
  };

  const openEditModal = (product) => {
    setEditingProductId(product._id);
    setProductForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock),
      description: product.description || '',
      imageUrl: product.imageUrl || '',
      isActive: product.isActive,
    });
    setShowForm(true);
    setFeedback(null);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (productForm.name.trim().length < 2) {
      setFeedback({
        type: 'error',
        text: 'Product name must be at least 2 characters.',
      });
      return;
    }

    if (Number(productForm.price) < 1) {
      setFeedback({
        type: 'error',
        text: 'Price must be at least ₹1.',
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: productForm.name.trim(),
        category: productForm.category,
        price: Number(productForm.price),
        stock: Number(productForm.stock || 0),
        description: productForm.description.trim(),
        imageUrl: productForm.imageUrl.trim(),
        isActive: productForm.isActive,
      };

      if (editingProductId) {
        await updateVendorProduct(editingProductId, payload);
        setFeedback({ type: 'success', text: 'Product updated successfully.' });
      } else {
        await createVendorProduct(payload);
        setFeedback({ type: 'success', text: 'Product added successfully.' });
      }

      setShowForm(false);
      setEditingProductId(null);
      setProductForm(EMPTY_FORM);
      await loadVendorData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to save product.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await deleteVendorProduct(id);
      setConfirmDeleteId(null);
      setFeedback({ type: 'success', text: 'Product deleted.' });
      await loadVendorData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to delete product.',
      });
    }
  };

  const handleOrderStatusChange = async (orderId, nextStatus) => {
    setFeedback(null);
    try {
      const res = await updateVendorOrderStatus(orderId, nextStatus);
      setFeedback({ type: 'success', text: res.message });
      await loadVendorData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to update order status.',
      });
    }
  };

  const stats = dashboardData?.stats || {
    totalProducts: 0,
    activeProducts: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalEarnings: 0,
  };

  const productColumns = [
    { key: 'name', label: 'Product' },
    { key: 'category', label: 'Category' },
    {
      key: 'price',
      label: 'Price',
      render: (row) => `₹${Number(row.price).toLocaleString('en-IN')}`,
    },
    { key: 'stock', label: 'Stock' },
    {
      key: 'isActive',
      label: 'Status',
      render: (row) => (
        <span
          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
            row.isActive
              ? 'bg-emerald-50 text-leaf border border-emerald-200'
              : 'bg-slate-100 text-ink/60'
          }`}
        >
          {row.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openEditModal(row)}
            aria-label={`Edit ${row.name}`}
            className="p-1.5 rounded-md border border-sage/50 text-forest hover:bg-cream"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          {confirmDeleteId === row._id ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleDeleteProduct(row._id)}
                className="px-2 py-1 rounded bg-red-600 text-white text-xs font-medium"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="px-2 py-1 rounded border border-sage/50 text-xs"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDeleteId(row._id)}
              aria-label={`Delete ${row.name}`}
              className="p-1.5 rounded-md border border-red-200 text-red-700 hover:bg-red-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Nursery Vendor Dashboard"
      subtitle="Manage nursery inventory, product listings, orders, and earnings"
      roleLabel="Approved Vendor"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {loading ? (
        <div className="bg-white border border-sage/35 rounded-xl p-12 flex items-center justify-center gap-3 text-forest">
          <Loader2 className="w-5 h-5 animate-spin text-leaf" />
          <span className="text-sm font-medium">Loading vendor workspace...</span>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-800 text-sm">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          {feedback && (
            <div
              role="status"
              className={`flex items-center gap-2 p-3.5 rounded-md text-sm border ${
                feedback.type === 'error'
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              {feedback.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-leaf" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Overview Metrics */}
          {(activeTab === 'overview' || activeTab === 'earnings') && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <StatCard
                label="Total Products"
                value={stats.totalProducts}
                icon={Package}
              />
              <StatCard
                label="Active Products"
                value={stats.activeProducts}
                icon={Boxes}
              />
              <StatCard
                label="Pending Orders"
                value={stats.pendingOrders}
                subtitle="Orders module upcoming"
                icon={ShoppingCart}
              />
              <StatCard
                label="Completed Orders"
                value={stats.completedOrders}
                icon={CheckCircle2}
              />
              <StatCard
                label="Earnings"
                value={`₹${stats.totalEarnings.toLocaleString('en-IN')}`}
                subtitle="No completed payouts yet"
                icon={IndianRupee}
              />
            </div>
          )}

          {/* Add / Edit Product Form */}
          {showForm && (
            <div className="bg-white border border-sage/40 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-forest">
                  {editingProductId ? 'Edit Nursery Product' : 'Add New Product'}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="text-xs font-medium text-ink/60 hover:text-forest"
                >
                  Close
                </button>
              </div>

              <form
                onSubmit={handleSaveProduct}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-forest mb-1">
                    Product Name
                  </label>
                  <input
                    type="text"
                    value={productForm.name}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    placeholder="e.g. Fiddle Leaf Fig"
                    required
                    className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest mb-1">
                    Category
                  </label>
                  <select
                    value={productForm.category}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        category: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest mb-1">
                    Price (INR)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={productForm.price}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        price: e.target.value,
                      }))
                    }
                    placeholder="599"
                    required
                    className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-forest mb-1">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={productForm.stock}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        stock: e.target.value,
                      }))
                    }
                    placeholder="25"
                    required
                    className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-forest mb-1">
                    Product Image URL (optional)
                  </label>
                  <input
                    type="url"
                    value={productForm.imageUrl}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        imageUrl: e.target.value,
                      }))
                    }
                    placeholder="https://example.com/plant.jpg"
                    className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-forest mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={productForm.description}
                    onChange={(e) =>
                      setProductForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Care instructions and plant details..."
                    className="w-full px-3 py-2 rounded-md border border-sage/60 bg-cream/30 text-sm focus:outline-none focus:border-forest"
                  />
                </div>

                <div className="sm:col-span-2 flex items-center justify-between pt-2">
                  <label className="inline-flex items-center gap-2 text-sm text-forest cursor-pointer">
                    <input
                      type="checkbox"
                      checked={productForm.isActive}
                      onChange={(e) =>
                        setProductForm((prev) => ({
                          ...prev,
                          isActive: e.target.checked,
                        }))
                      }
                      className="rounded border-sage text-forest"
                    />
                    <span>Active listing</span>
                  </label>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-md bg-forest text-white text-sm font-semibold hover:bg-leaf disabled:opacity-60"
                  >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>
                      {editingProductId ? 'Update Product' : 'Save Product'}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Inventory & Product Listing Management */}
          {(activeTab === 'overview' || activeTab === 'products') && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-forest">
                    Inventory &amp; Product Listings
                  </h2>
                  <p className="text-xs text-ink/65">
                    Real-time nursery inventory stored in MongoDB.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openAddModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-forest text-white text-sm font-medium hover:bg-leaf transition-colors self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Product</span>
                </button>
              </div>

              <DashboardTable
                columns={productColumns}
                data={dashboardData?.products || []}
                emptyTitle="No products in your nursery inventory"
                emptyDescription="Add your first plant, seed, planter, or gardening tool to start building your catalog."
                emptyAction={
                  <button
                    type="button"
                    onClick={openAddModal}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-forest text-white text-xs font-medium hover:bg-leaf"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add First Product</span>
                  </button>
                }
              />
            </div>
          )}

          {/* Orders Management */}
          {(activeTab === 'overview' || activeTab === 'orders') && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-forest">
                Order Management
              </h2>
              <DashboardTable
                columns={[
                  { key: 'orderNumber', label: 'Order #' },
                  {
                    key: 'customer',
                    label: 'Customer',
                    render: (row) => row.shippingAddress?.fullName || 'Customer',
                  },
                  {
                    key: 'items',
                    label: 'Your Items',
                    render: (row) =>
                      row.items
                        ?.map((i) => `${i.productName} (x${i.quantity})`)
                        .join(', '),
                  },
                  {
                    key: 'vendorSubtotal',
                    label: 'Subtotal',
                    render: (row) =>
                      `₹${Number(row.vendorSubtotal).toLocaleString('en-IN')}`,
                  },
                  {
                    key: 'vendorStatus',
                    label: 'Status',
                    render: (row) => (
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-cream border border-sage/40 text-forest">
                        {row.vendorStatus}
                      </span>
                    ),
                  },
                  {
                    key: 'actions',
                    label: 'Fulfillment',
                    render: (row) => (
                      <div className="flex flex-wrap gap-1.5">
                        {row.vendorStatus === 'Pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                handleOrderStatusChange(row._id, 'Confirmed')
                              }
                              className="px-2.5 py-1 rounded bg-forest text-white text-xs font-medium hover:bg-leaf"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleOrderStatusChange(row._id, 'Cancelled')
                              }
                              className="px-2.5 py-1 rounded border border-red-200 text-red-700 text-xs font-medium hover:bg-red-50"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {row.vendorStatus === 'Confirmed' && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                handleOrderStatusChange(row._id, 'Shipped')
                              }
                              className="px-2.5 py-1 rounded bg-forest text-white text-xs font-medium hover:bg-leaf"
                            >
                              Mark Shipped
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleOrderStatusChange(row._id, 'Cancelled')
                              }
                              className="px-2.5 py-1 rounded border border-red-200 text-red-700 text-xs font-medium hover:bg-red-50"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {row.vendorStatus === 'Shipped' && (
                          <button
                            type="button"
                            onClick={() =>
                              handleOrderStatusChange(row._id, 'Delivered')
                            }
                            className="px-2.5 py-1 rounded bg-leaf text-white text-xs font-medium hover:bg-forest"
                          >
                            Mark Delivered
                          </button>
                        )}
                        {(row.vendorStatus === 'Delivered' ||
                          row.vendorStatus === 'Cancelled') && (
                          <span className="text-xs text-ink/50">Closed</span>
                        )}
                      </div>
                    ),
                  },
                ]}
                data={dashboardData?.orders || []}
                emptyTitle="No vendor orders yet"
                emptyDescription="Incoming customer orders for your nursery products will appear here."
              />
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}

export default VendorDashboard;
