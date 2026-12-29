import React, { useMemo, useState } from 'react';
import { AlertCircle, Eye, Plus, X } from 'lucide-react';
import type { CustomRole } from '../../data/demoData';

interface RolesModuleProps {
  roles: CustomRole[];
  activeRolePreviewId: string;
  onSelectPreviewRole: (roleId: string) => void;
  onCreateRole: (role: CustomRole) => void;
  onToggleRoleStatus: (roleId: string, status: CustomRole['status']) => void;
}

export function RolesModule({
  roles,
  activeRolePreviewId,
  onSelectPreviewRole,
  onCreateRole,
  onToggleRoleStatus,
}: RolesModuleProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | CustomRole['status']>('All');
  const [modalOpen, setModalOpen] = useState(false);

  // Create Custom Role form
  const [roleName, setRoleName] = useState('');
  const [permissionBundle, setPermissionBundle] =
    useState<CustomRole['permissionBundle']>('Site Supervisor');
  const [aadhaar, setAadhaar] = useState(false);
  const [pan, setPan] = useState(false);
  const [bankAccount, setBankAccount] = useState(false);
  const [salary, setSalary] = useState(false);
  const [medicalRecords, setMedicalRecords] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const filteredRoles = useMemo(() => {
    return roles.filter((r) => statusFilter === 'All' || r.status === statusFilter);
  }, [roles, statusFilter]);

  const activePreviewRole = roles.find((r) => r.id === activeRolePreviewId) ?? roles[0];

  const handleSaveRole = (targetStatus: 'Draft' | 'Active') => {
    setFormError(null);
    if (!roleName.trim()) {
      setFormError('Role name is required.');
      return;
    }

    onCreateRole({
      id: `ROLE-${roles.length + 1}`,
      name: roleName.trim(),
      permissionBundle,
      status: targetStatus,
      sensitiveAccess: {
        aadhaar,
        pan,
        bankAccount,
        salary,
        medicalRecords,
      },
      assignedCount: 0,
    });

    setRoleName('');
    setAadhaar(false);
    setPan(false);
    setBankAccount(false);
    setSalary(false);
    setMedicalRecords(false);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-[12px] font-medium text-[#6ee7b7] mb-1">
            DEMO DATA &middot; Role-Based Access &amp; Sensitive Field Scopes
          </div>
          <h1 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-white">
            Roles &amp; Access
          </h1>
          <p className="mt-1 text-[14px] text-[#8ba898]">
            Create custom roles, manage sensitive PII access, filter drafts, and preview permissions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormError(null);
            setModalOpen(true);
          }}
          className="mint-glow-btn h-9 px-4 rounded-full text-[13px] font-semibold text-[#03170d] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Create Custom Role</span>
        </button>
      </div>

      {/* Controls: View as Role, Filter Drafts, Status Filter */}
      <div className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 text-[13px] text-[#b9d2c4]">
            <Eye className="w-4 h-4 text-[#c4b5fd]" aria-hidden="true" />
            <span>View as Role:</span>
          </div>
          <select
            aria-label="View as Role"
            value={activePreviewRole?.id ?? ''}
            onChange={(e) => onSelectPreviewRole(e.target.value)}
            className="h-9 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13px] text-white"
          >
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.status})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setStatusFilter((prev) => (prev === 'Draft' ? 'All' : 'Draft'))}
            className={`h-9 px-3.5 rounded-xl text-[13px] font-medium border transition-colors cursor-pointer ${
              statusFilter === 'Draft'
                ? 'bg-[#8b5cf6]/28 border-[#a78bfa]/45 text-white'
                : 'bg-[#040b07] border-white/10 text-[#9eb9aa] hover:text-white'
            }`}
          >
            Filter Drafts
          </button>

          <select
            aria-label="Status filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | CustomRole['status'])}
            className="h-9 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13px] text-white"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Draft">Draft</option>
            <option value="Archived">Archived</option>
          </select>
        </div>
      </div>

      {/* Role Table */}
      <div className="rounded-2xl bg-[#08130d]/85 border border-white/[0.08] overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/[0.08] text-[12px] font-medium text-[#6e8c7b]">
              <th className="py-3 px-5">Role Name</th>
              <th className="py-3 px-4">Permissions</th>
              <th className="py-3 px-4">Sensitive Data Access</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06] text-[13px]">
            {filteredRoles.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 px-5 text-center text-[#8ba898]">
                  No roles match the selected status filter.
                </td>
              </tr>
            ) : (
              filteredRoles.map((r) => {
                const scopes = [
                  r.sensitiveAccess.aadhaar && 'Aadhaar',
                  r.sensitiveAccess.pan && 'PAN',
                  r.sensitiveAccess.bankAccount && 'Bank Account',
                  r.sensitiveAccess.salary && 'Salary',
                  r.sensitiveAccess.medicalRecords && 'Medical Records',
                ].filter(Boolean) as string[];

                return (
                  <tr key={r.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 px-5">
                      <div className="font-medium text-white">{r.name}</div>
                      <div className="font-mono text-[12px] text-[#6e8c7b] tabular-nums">
                        {r.assignedCount} assigned
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-[#cde5d7]">{r.permissionBundle}</td>
                    <td className="py-3.5 px-4 text-[#8ba898]">
                      {scopes.length > 0 ? scopes.join(' · ') : 'None (Masked)'}
                    </td>
                    <td className="py-3.5 px-4 font-medium">
                      <span
                        className={
                          r.status === 'Active'
                            ? 'text-[#6ee7b7]'
                            : r.status === 'Draft'
                              ? 'text-[#c4b5fd]'
                              : 'text-[#738e80]'
                        }
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right space-x-2">
                      {r.status === 'Draft' ? (
                        <button
                          type="button"
                          onClick={() => onToggleRoleStatus(r.id, 'Active')}
                          className="text-[12.5px] font-medium text-[#6ee7b7] hover:underline cursor-pointer"
                        >
                          Activate
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onToggleRoleStatus(r.id, 'Draft')}
                          className="text-[12.5px] font-medium text-[#9eb9aa] hover:text-white cursor-pointer"
                        >
                          Move to Draft
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Create Custom Role Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#08130d] border border-white/[0.12] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[18px] font-semibold text-white">
                Create Custom Role
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#8ba898] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-400/25 bg-red-500/10 px-3 py-2 text-[12.5px] text-red-200"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <div className="space-y-3.5">
              <div>
                <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                  Role Name
                </label>
                <input
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                  placeholder="e.g. Regional HR Auditor"
                  className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] text-white"
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-medium text-[#b9d2c4] mb-1">
                  Permissions
                </label>
                <select
                  value={permissionBundle}
                  onChange={(e) =>
                    setPermissionBundle(e.target.value as CustomRole['permissionBundle'])
                  }
                  className="w-full h-10 rounded-xl bg-[#040b07] border border-white/10 px-3 text-[13.5px] text-white"
                >
                  <option value="Operations Full">Operations Full</option>
                  <option value="Site Supervisor">Site Supervisor</option>
                  <option value="Payroll & Finance">Payroll &amp; Finance</option>
                  <option value="Compliance Auditor">Compliance Auditor</option>
                  <option value="Read-Only Viewer">Read-Only Viewer</option>
                </select>
              </div>

              <div className="space-y-2 pt-1">
                <div className="text-[12.5px] font-medium text-[#b9d2c4]">
                  Sensitive Data Permissions
                </div>
                {(
                  [
                    ['Aadhaar', aadhaar, setAadhaar],
                    ['PAN', pan, setPan],
                    ['Bank Account', bankAccount, setBankAccount],
                    ['Salary', salary, setSalary],
                    ['Medical Records', medicalRecords, setMedicalRecords],
                  ] as [string, boolean, React.Dispatch<React.SetStateAction<boolean>>][]
                ).map(([label, checked, setter]) => (
                  <label key={label} className="flex items-center gap-2.5 text-[13px] text-[#cde5d7] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => setter(e.target.checked)}
                      className="w-4 h-4 accent-[#8b5cf6] cursor-pointer"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => handleSaveRole('Draft')}
                className="h-10 px-4 rounded-xl bg-[#8b5cf6]/28 border border-[#a78bfa]/45 text-[13px] font-medium text-white hover:bg-[#8b5cf6]/40 cursor-pointer"
              >
                Save as Draft
              </button>
              <button
                type="button"
                onClick={() => handleSaveRole('Active')}
                className="mint-glow-btn h-10 px-5 rounded-full text-[13px] font-semibold text-[#03170d] cursor-pointer"
              >
                Save &amp; Activate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
