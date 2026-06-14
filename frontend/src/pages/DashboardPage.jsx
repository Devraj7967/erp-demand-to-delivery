import {
  FiActivity,
  FiAlertCircle,
  FiArrowUpRight,
  FiBarChart2,
  FiBox,
  FiCheckCircle,
  FiClock,
  FiLayers,
  FiRefreshCcw,
  FiShield,
  FiShoppingCart,
  FiTruck
} from 'react-icons/fi';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import DataTable from '../components/DataTable';
import Loader from '../components/Loader';
import OrderStatusBadge from '../components/OrderStatusBadge';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import { useDashboard } from '../context/DashboardContext';
import { formatCurrency } from '../utils/currency';

const chartColors = ['#2563eb', '#f97316', '#16a34a', '#0f172a', '#0ea5e9'];
const chartCurrencyFormatter = (value) => formatCurrency(value);

const buildTrend = (currentValue, previousValue) => {
  if (!previousValue) {
    return {
      direction: 'neutral',
      value: 'New baseline',
      label: 'vs previous period'
    };
  }

  const delta = ((currentValue - previousValue) / previousValue) * 100;
  const direction = delta > 0 ? 'up' : delta < 0 ? 'down' : 'neutral';

  return {
    direction,
    value: `${delta >= 0 ? '+' : ''}${delta.toFixed(1)}%`,
    label: 'vs previous month'
  };
};

const DashboardPage = () => {
  const { loading, refreshDashboard, summary } = useDashboard();

  if (loading || !summary) {
    return <Loader label="Loading dashboard metrics..." />;
  }

  const movementColumns = [
    {
      key: 'product',
      header: 'Product',
      searchValue: (row) => `${row.product?.productName || ''} ${row.product?.sku || ''}`,
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.product?.productName || 'Unknown Product'}</p>
          <p className="mt-1 text-xs text-slate-500">{row.product?.sku || 'No SKU available'}</p>
        </div>
      )
    },
    {
      key: 'movementType',
      header: 'Type'
    },
    {
      key: 'qty',
      header: 'Qty'
    },
    {
      key: 'afterQty',
      header: 'After Qty'
    },
    {
      key: 'referenceType',
      header: 'Reference'
    },
    {
      key: 'balanceType',
      header: 'Balance'
    },
    {
      key: 'movementType',
      header: 'Status',
      sortable: false,
      render: (row) => <OrderStatusBadge status={row.movementType} />
    }
  ];

  const monthlySales = summary.monthlySales || [];
  const currentMonthSales = monthlySales.at(-1)?.value || 0;
  const previousMonthSales = monthlySales.at(-2)?.value || 0;
  const salesTrend = buildTrend(currentMonthSales, previousMonthSales);
  const approvalQueue = [
    {
      label: 'Sales orders awaiting delivery completion',
      value: summary.pendingDeliveries,
      tone: 'info',
      detail: 'Coordinate fulfillment and inventory release.'
    },
    {
      label: 'Open purchase orders awaiting receipt',
      value: summary.openPurchaseOrders,
      tone: 'warning',
      detail: 'Prioritize inbound follow-up with suppliers.'
    },
    {
      label: 'Manufacturing orders pending workflow action',
      value: summary.manufacturingOrders,
      tone: 'success',
      detail: 'Keep production release and completion moving.'
    }
  ];
  const alertCards = [
    {
      label: 'Low stock alerts',
      value: summary.lowStockAlerts,
      tone: 'critical',
      detail: `Threshold currently set to ${summary.lowStockThreshold} units.`
    },
    {
      label: 'Delayed operational orders',
      value: summary.delayedOrders,
      tone: 'warning',
      detail: 'Open procurement or manufacturing work beyond expected timing.'
    },
    {
      label: 'Inventory movements visible',
      value: (summary.recentMovements || []).length,
      tone: 'info',
      detail: 'Recent stock events available for fast review.'
    }
  ];
  const systemHealth = [
    {
      label: 'Inventory Coverage',
      value: `${Math.max(12, 100 - summary.lowStockAlerts * 6)}%`,
      progress: Math.max(12, 100 - summary.lowStockAlerts * 6),
      detail: 'Available inventory healthy relative to alert load.'
    },
    {
      label: 'Fulfillment Reliability',
      value: `${Math.max(18, 100 - summary.pendingDeliveries * 4)}%`,
      progress: Math.max(18, 100 - summary.pendingDeliveries * 4),
      detail: 'Measures outbound backlog pressure.'
    },
    {
      label: 'Production Throughput',
      value: `${Math.max(20, 100 - summary.manufacturingOrders * 5)}%`,
      progress: Math.max(20, 100 - summary.manufacturingOrders * 5),
      detail: 'Manufacturing flow health based on open order load.'
    }
  ];
  const manufacturingTotal = (summary.manufacturingStatus || []).reduce(
    (total, item) => total + Number(item.value || 0),
    0
  );
  const workflowStages = [
    {
      label: 'Demand to commit',
      value: summary.totalSalesOrders,
      progress: summary.totalSalesOrders
        ? Math.min(100, Math.round(((summary.totalSalesOrders - summary.pendingDeliveries) / summary.totalSalesOrders) * 100))
        : 0,
      detail: `${summary.pendingDeliveries} delivery action${summary.pendingDeliveries === 1 ? '' : 's'} remaining`
    },
    {
      label: 'Procurement execution',
      value: summary.openPurchaseOrders,
      progress: Math.max(20, 100 - summary.openPurchaseOrders * 8),
      detail: 'Open supplier commitments moving toward receipt'
    },
    {
      label: 'Production pipeline',
      value: summary.manufacturingOrders,
      progress: Math.max(20, 100 - summary.manufacturingOrders * 7),
      detail: `${manufacturingTotal} total manufacturing records in status mix`
    }
  ];

  return (
    <div>
      <PageHeader
        title="Executive Dashboard"
        description="Monitor revenue momentum, operational backlog, production readiness, and inventory risk from one ERP command center."
        action={
          <button type="button" className="btn-secondary" onClick={refreshDashboard}>
            <FiRefreshCcw />
            Refresh Dashboard
          </button>
        }
        stats={[
          {
            label: 'Revenue Snapshot',
            value: formatCurrency(currentMonthSales),
            description: 'Current-month booked sales value'
          },
          {
            label: 'Total Orders',
            value: summary.totalSalesOrders,
            description: 'Customer orders captured in ERP'
          },
          {
            label: 'Inventory Value',
            value: formatCurrency(summary.totalInventoryValue),
            description: 'Current stock position'
          },
          {
            label: 'Priority Alerts',
            value: summary.lowStockAlerts + summary.delayedOrders,
            description: 'Items demanding immediate review'
          }
        ]}
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Revenue"
          value={formatCurrency(currentMonthSales)}
          subtitle="Booked customer demand this month."
          icon={FiBarChart2}
          trend={salesTrend}
          progress={Math.min(100, Math.round((currentMonthSales / Math.max(previousMonthSales || currentMonthSales || 1, 1)) * 100))}
        />
        <StatCard
          title="Orders"
          value={summary.totalSalesOrders}
          subtitle="Total sales orders currently captured."
          icon={FiShoppingCart}
          accent="brand"
          trend={{
            direction: summary.pendingDeliveries > 0 ? 'neutral' : 'up',
            value: `${summary.pendingDeliveries} pending`,
            label: 'delivery queue'
          }}
        />
        <StatCard
          title="Inventory"
          value={summary.totalProducts}
          subtitle="Active products tracked across operations."
          icon={FiBox}
          accent="slate"
          trend={{
            direction: summary.lowStockAlerts > 0 ? 'down' : 'up',
            value: `${summary.lowStockAlerts} low stock`,
            label: 'stock exceptions'
          }}
        />
        <StatCard
          title="Profit Signal"
          value={formatCurrency(Math.max(0, currentMonthSales - summary.totalInventoryValue * 0.38))}
          subtitle="Estimated margin signal from revenue versus stock carrying base."
          icon={FiArrowUpRight}
          accent="success"
          trend={{
            direction: salesTrend.direction,
            value: salesTrend.value,
            label: 'commercial momentum'
          }}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="panel-surface p-5">
          <div className="flex flex-col gap-1 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="section-kicker">Revenue Analytics</p>
              <h3 className="mt-2 text-xl font-extrabold tracking-tight text-slate-950">Sales Momentum</h3>
              <p className="mt-2 text-sm text-slate-500">
                Recent monthly sales-order value with trend visibility for executive review.
              </p>
            </div>
            <div className="rounded-[22px] border border-white/80 bg-white/80 px-4 py-3 shadow-soft">
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-slate-400">Trend</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">{salesTrend.value}</p>
            </div>
          </div>
          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySales}>
                <defs>
                  <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" tickFormatter={chartCurrencyFormatter} />
                <Tooltip formatter={chartCurrencyFormatter} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#2563eb"
                  strokeWidth={3}
                  fill="url(#salesFill)"
                  activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
          <div className="panel-surface p-5">
            <p className="section-kicker">Approvals</p>
            <h3 className="mt-2 text-xl font-extrabold tracking-tight text-slate-950">Pending Actions</h3>
            <div className="mt-5 space-y-3">
              {approvalQueue.map((item) => (
                <div key={item.label} className="rounded-[24px] border border-slate-200/70 bg-white/70 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                      <p className="mt-1 text-sm text-slate-500">{item.detail}</p>
                    </div>
                    <span className="rounded-full bg-slate-950 px-3 py-1 text-xs font-bold text-white">
                      {item.value}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel-surface p-5">
            <p className="section-kicker">System Health</p>
            <h3 className="mt-2 text-xl font-extrabold tracking-tight text-slate-950">Performance Widgets</h3>
            <div className="mt-5 space-y-4">
              {systemHealth.map((item) => (
                <div key={item.label} className="rounded-[24px] border border-slate-200/70 bg-white/70 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                      <p className="mt-1 text-sm text-slate-500">{item.detail}</p>
                    </div>
                    <span className="text-sm font-bold text-slate-900">{item.value}</span>
                  </div>
                  <div className="mt-4 h-2 rounded-full bg-slate-100">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-brand-500 via-sky-500 to-emerald-500"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="panel-surface p-5">
          <p className="section-kicker">Capital Visibility</p>
          <h3 className="mt-2 text-xl font-extrabold tracking-tight text-slate-950">Inventory Value Mix</h3>
          <p className="mt-2 text-sm text-slate-500">
            Current inventory value totals {formatCurrency(summary.totalInventoryValue)} across product types.
          </p>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.inventoryValue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" tickFormatter={chartCurrencyFormatter} />
                <Tooltip formatter={chartCurrencyFormatter} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {summary.inventoryValue.map((entry, index) => (
                    <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel-surface p-5">
          <p className="section-kicker">Production Pipeline</p>
          <h3 className="mt-2 text-xl font-extrabold tracking-tight text-slate-950">Manufacturing Status</h3>
          <p className="mt-2 text-sm text-slate-500">Live split of production orders by workflow stage.</p>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={summary.manufacturingStatus}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={68}
                  outerRadius={104}
                  paddingAngle={4}
                >
                  {summary.manufacturingStatus.map((entry, index) => (
                    <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-2">
            {(summary.manufacturingStatus || []).map((item, index) => (
              <div key={item.name} className="flex items-center justify-between rounded-2xl bg-white/75 px-3 py-2 text-sm">
                <div className="flex items-center gap-3">
                  <span
                    className="inline-flex h-3 w-3 rounded-full"
                    style={{ backgroundColor: chartColors[index % chartColors.length] }}
                  />
                  <span className="font-medium text-slate-700">{item.name}</span>
                </div>
                <span className="font-semibold text-slate-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_1fr_1.1fr]">
        <div className="panel-surface p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-[22px] bg-rose-50 p-3 text-rose-700">
              <FiAlertCircle />
            </div>
            <div>
              <p className="section-kicker">Alerts</p>
              <h3 className="mt-2 text-xl font-extrabold tracking-tight text-slate-950">Risk Panel</h3>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            {alertCards.map((item) => (
              <div key={item.label} className="rounded-[24px] border border-slate-200/70 bg-white/70 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                    <p className="mt-1 text-sm text-slate-500">{item.detail}</p>
                  </div>
                  <span className="rounded-full bg-slate-950 px-3 py-1 text-xs font-bold text-white">
                    {item.value}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel-surface p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-[22px] bg-brand-50 p-3 text-brand-700">
              <FiActivity />
            </div>
            <div>
              <p className="section-kicker">Workflow</p>
              <h3 className="mt-2 text-xl font-extrabold tracking-tight text-slate-950">Progress Tracker</h3>
            </div>
          </div>
          <div className="mt-5 space-y-4">
            {workflowStages.map((stage) => (
              <div key={stage.label} className="rounded-[24px] border border-slate-200/70 bg-white/70 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{stage.label}</p>
                    <p className="mt-1 text-sm text-slate-500">{stage.detail}</p>
                  </div>
                  <span className="text-sm font-bold text-slate-900">{stage.value}</span>
                </div>
                <div className="mt-4 h-2 rounded-full bg-slate-100">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-brand-500 to-brand-700"
                    style={{ width: `${Math.max(4, Math.min(100, stage.progress))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel-surface p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-[22px] bg-emerald-50 p-3 text-emerald-700">
              <FiShield />
            </div>
            <div>
              <p className="section-kicker">Activity Feed</p>
              <h3 className="mt-2 text-xl font-extrabold tracking-tight text-slate-950">Recent Movement</h3>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            {(summary.recentMovements || []).map((movement, index) => (
              <div key={`${movement._id || index}-${movement.referenceId || movement.referenceType}`} className="rounded-[24px] border border-slate-200/70 bg-white/70 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {movement.product?.productName || 'Unknown product'}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {movement.referenceType || 'Reference'} • Qty {movement.qty} • After {movement.afterQty}
                    </p>
                  </div>
                  <OrderStatusBadge status={movement.movementType} />
                </div>
                <div className="mt-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                  <span>Balance {movement.balanceType}</span>
                  <span className="status-dot bg-slate-300" />
                  <span>{new Date(movement.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6">
        <DataTable
          columns={movementColumns}
          rows={summary.recentMovements || []}
          title="Inventory Movement Ledger"
          description="Latest stock changes captured across the ERP for fast exception review and traceability."
        />
      </div>
    </div>
  );
};

export default DashboardPage;
