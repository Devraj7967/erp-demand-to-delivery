import { useEffect, useState } from 'react';
import { FiEdit2, FiKey, FiPlus, FiToggleLeft, FiToggleRight } from 'react-icons/fi';
import {
  createUserRequest,
  fetchUsersRequest,
  resetUserPasswordRequest,
  updateUserRequest,
  updateUserStatusRequest
} from '../api/userApi';
import { USER_ROLE_SELECT_OPTIONS, formatRoleLabel } from '../constants/auth';
import { useAuth } from '../context/AuthContext';
import DataTable from '../components/DataTable';
import FeedbackBanner from '../components/FeedbackBanner';
import FormField from '../components/FormField';
import Loader from '../components/Loader';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import SelectField from '../components/SelectField';

const emptyUserForm = {
  name: '',
  email: '',
  password: '',
  role: USER_ROLE_SELECT_OPTIONS[0]?.value || ''
};

const UserForm = ({ mode, initialValues, onSubmit, saving, isSelf }) => {
  const [formState, setFormState] = useState(
    initialValues
      ? {
          name: initialValues.name,
          email: initialValues.email,
          password: '',
          role: initialValues.role
        }
      : emptyUserForm
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(formState);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <FormField label="Name">
          <input
            className="field"
            name="name"
            value={formState.name}
            onChange={handleChange}
            required
          />
        </FormField>
        <FormField label="Email">
          <input
            className="field"
            type="email"
            name="email"
            value={formState.email}
            onChange={handleChange}
            required
          />
        </FormField>
        {mode === 'create' ? (
          <FormField label="Password" hint="Minimum 6 characters.">
            <input
              className="field"
              type="password"
              name="password"
              value={formState.password}
              onChange={handleChange}
              required
            />
          </FormField>
        ) : null}
        <SelectField
          label="Role"
          value={formState.role}
          name="role"
          onChange={handleChange}
          disabled={isSelf}
          hint={isSelf ? 'You cannot change your own role.' : 'Assigned by the company admin.'}
        >
          {USER_ROLE_SELECT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
      </div>

      <div className="flex justify-end">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Saving...' : mode === 'create' ? 'Create User' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
};

const ResetPasswordForm = ({ user, onSubmit, saving }) => {
  const [password, setPassword] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(password);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
        Reset password for <span className="font-semibold text-slate-900">{user.name}</span>.
      </div>
      <FormField label="New Password">
        <input
          className="field"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </FormField>
      <div className="flex justify-end">
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Resetting...' : 'Reset Password'}
        </button>
      </div>
    </form>
  );
};

const UserManagementPage = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await fetchUsersRequest();
      setUsers(response);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleSaveUser = async (formValues) => {
    try {
      setSaving(true);

      if (selectedUser) {
        await updateUserRequest(selectedUser._id, {
          name: formValues.name,
          email: formValues.email,
          role: formValues.role
        });
        setMessage('User updated successfully.');
      } else {
        await createUserRequest(formValues);
        setMessage('User created successfully.');
      }

      setShowUserModal(false);
      setSelectedUser(null);
      await loadUsers();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to save user.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (targetUser) => {
    try {
      await updateUserStatusRequest(targetUser._id, !targetUser.active);
      setMessage(
        `${targetUser.name} has been ${targetUser.active ? 'deactivated' : 'activated'} successfully.`
      );
      await loadUsers();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to update user status.');
    }
  };

  const handleResetPassword = async (password) => {
    try {
      setSaving(true);
      const response = await resetUserPasswordRequest(selectedUser._id, password);
      setMessage(response.message || 'Password reset successfully.');
      setShowPasswordModal(false);
      setSelectedUser(null);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to reset password.');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Employee'
    },
    {
      key: 'email',
      header: 'Email'
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) => formatRoleLabel(row.role)
    },
    {
      key: 'active',
      header: 'Status',
      render: (row) => (
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
            row.active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
          }`}
        >
          {row.active ? 'Active' : 'Inactive'}
        </span>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => {
        const isSelf = row._id === user?._id;

        return (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn-secondary gap-2 px-3 py-2"
              onClick={() => {
                setSelectedUser(row);
                setShowUserModal(true);
              }}
            >
              <FiEdit2 />
              Edit
            </button>
            <button
              type="button"
              className="btn-secondary gap-2 px-3 py-2"
              onClick={() => {
                setSelectedUser(row);
                setShowPasswordModal(true);
              }}
            >
              <FiKey />
              Reset Password
            </button>
            <button
              type="button"
              className="btn-secondary gap-2 px-3 py-2"
              disabled={isSelf}
              onClick={() => handleToggleStatus(row)}
            >
              {row.active ? <FiToggleRight /> : <FiToggleLeft />}
              {row.active ? 'Deactivate' : 'Activate'}
            </button>
          </div>
        );
      }
    }
  ];

  return (
    <div>
      <PageHeader
        title="User Management"
        description="Create employees, maintain role assignments, control activation status, and reset passwords inside your company workspace."
        stats={[
          {
            label: 'Total Users',
            value: users.length,
            description: 'Employees provisioned in the company workspace'
          },
          {
            label: 'Active Users',
            value: users.filter((entry) => entry.active).length,
            description: 'Currently able to access the ERP'
          },
          {
            label: 'Inactive Users',
            value: users.filter((entry) => !entry.active).length,
            description: 'Disabled user accounts'
          },
          {
            label: 'Role Types',
            value: new Set(users.map((entry) => entry.role)).size,
            description: 'Distinct role assignments in use'
          }
        ]}
        action={
          <button
            type="button"
            className="btn-primary gap-2"
            onClick={() => {
              setSelectedUser(null);
              setShowUserModal(true);
            }}
          >
            <FiPlus />
            Create User
          </button>
        }
      />

      <FeedbackBanner message={message} title="User Administration Update" />

      {loading ? <Loader label="Loading company users..." /> : <DataTable columns={columns} rows={users} />}

      <Modal
        title={selectedUser ? 'Edit User' : 'Create User'}
        open={showUserModal}
        onClose={() => {
          setShowUserModal(false);
          setSelectedUser(null);
        }}
      >
        <UserForm
          mode={selectedUser ? 'edit' : 'create'}
          initialValues={selectedUser}
          onSubmit={handleSaveUser}
          saving={saving}
          isSelf={selectedUser?._id === user?._id}
        />
      </Modal>

      <Modal
        title="Reset Password"
        open={showPasswordModal}
        onClose={() => {
          setShowPasswordModal(false);
          setSelectedUser(null);
        }}
      >
        {selectedUser ? (
          <ResetPasswordForm
            user={selectedUser}
            onSubmit={handleResetPassword}
            saving={saving}
          />
        ) : null}
      </Modal>
    </div>
  );
};

export default UserManagementPage;
