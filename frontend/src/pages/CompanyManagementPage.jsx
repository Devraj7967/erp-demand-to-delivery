import { useEffect, useMemo, useState } from 'react';
import { FiActivity, FiBriefcase, FiPauseCircle, FiPlayCircle } from 'react-icons/fi';
import { fetchCompaniesRequest, updateCompanyStatusRequest } from '../api/companyApi';
import { formatCompanyStatus } from '../constants/auth';
import DataTable from '../components/DataTable';
import FeedbackBanner from '../components/FeedbackBanner';
import Loader from '../components/Loader';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';

const CompanyManagementPage = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadCompanies = async () => {
    try {
      setLoading(true);
      const response = await fetchCompaniesRequest();
      setCompanies(response);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  const summary = useMemo(() => {
    const active = companies.filter((company) => company.status === 'ACTIVE').length;
    const suspended = companies.filter((company) => company.status === 'SUSPENDED').length;

    return {
      total: companies.length,
      active,
      suspended
    };
  }, [companies]);

  const handleStatusChange = async (company, status) => {
    try {
      await updateCompanyStatusRequest(company._id, status);
      setMessage(`${company.name} is now ${status === 'ACTIVE' ? 'active' : 'suspended'}.`);
      await loadCompanies();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to update company status.');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Company'
    },
    {
      key: 'email',
      header: 'Email'
    },
    {
      key: 'phone',
      header: 'Phone'
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
            row.status === 'ACTIVE'
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-amber-50 text-amber-700'
          }`}
        >
          {formatCompanyStatus(row.status)}
        </span>
      )
    },
    {
      key: 'stats',
      header: 'Statistics',
      render: (row) => (
        <div className="text-sm text-slate-600">
          {row.stats?.users || 0} users, {row.stats?.products || 0} products,{' '}
          {row.stats?.salesOrders || 0} sales orders
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) =>
        row.status === 'ACTIVE' ? (
          <button
            type="button"
            className="btn-secondary gap-2 px-3 py-2"
            onClick={() => handleStatusChange(row, 'SUSPENDED')}
          >
            <FiPauseCircle />
            Suspend
          </button>
        ) : (
          <button
            type="button"
            className="btn-secondary gap-2 px-3 py-2"
            onClick={() => handleStatusChange(row, 'ACTIVE')}
          >
            <FiPlayCircle />
            Activate
          </button>
        )
    }
  ];

  return (
    <div>
      <PageHeader
        title="Company Administration"
        description="Monitor every tenant, review operational footprint, and activate or suspend company workspaces."
      />

      <div className="grid gap-5 md:grid-cols-3">
        <StatCard
          title="Total Companies"
          value={summary.total}
          subtitle="Registered ERP tenants"
          icon={FiBriefcase}
        />
        <StatCard
          title="Active Companies"
          value={summary.active}
          subtitle="Allowed to access ERP"
          icon={FiPlayCircle}
        />
        <StatCard
          title="Suspended Companies"
          value={summary.suspended}
          subtitle="Operational access blocked"
          icon={FiActivity}
          accent="orange"
        />
      </div>

      <div className="mt-6">
        <FeedbackBanner message={message} title="Tenant Status Update" />
      </div>

      <div className="mt-6">
        {loading ? (
          <Loader label="Loading companies..." />
        ) : (
          <DataTable columns={columns} rows={companies} emptyMessage="No companies registered yet." />
        )}
      </div>
    </div>
  );
};

export default CompanyManagementPage;
