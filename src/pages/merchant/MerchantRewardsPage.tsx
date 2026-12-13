import React, { useState } from 'react';
import {
  Gift,
  Plus,
  Edit3,
  PauseCircle,
  PlayCircle,
  TicketCheck,
  Camera,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { MerchantLayout } from '../../layouts/MerchantLayout';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { useStamphy } from '../../store/StamphyContext';
import {
  formatRewardDateLabel,
  getEffectiveRewardStatus,
  isRewardExpired,
} from '../../utils/rewards';
import {
  CustomerReward,
  RewardProgram,
  RewardStatus,
  RewardType,
} from '../../types/stamphy';

type MainTab = 'redeem' | 'programs' | 'history';

const REWARD_TYPE_LABELS: Record<RewardType, string> = {
  free_item: 'Free item',
  fixed_discount: 'Fixed discount',
  percentage_discount: 'Percentage discount',
  custom: 'Custom reward',
};

export const MerchantRewardsPage: React.FC = () => {
  const {
    state,
    currentShop,
    validateRewardCode,
    redeemReward,
    createRewardProgram,
    updateRewardProgram,
    toggleRewardProgramStatus,
  } = useStamphy();

  const [tab, setTab] = useState<MainTab>('redeem');
  const [historyFilter, setHistoryFilter] = useState<RewardStatus>('available');

  // Redeem flow state
  const [codeInput, setCodeInput] = useState('');
  const [validatedReward, setValidatedReward] = useState<CustomerReward | null>(null);
  const [redeemError, setRedeemError] = useState('');
  const [justRedeemedCode, setJustRedeemedCode] = useState<string | null>(null);

  // Create / Edit Program Modal
  const [programModalOpen, setProgramModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<RewardProgram | null>(null);
  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState<RewardType>('free_item');
  const [formHeadline, setFormHeadline] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formStamps, setFormStamps] = useState(5);
  const [formValidity, setFormValidity] = useState(30);
  const [formTerms, setFormTerms] = useState('');

  if (!currentShop) return null;

  const shopPrograms = state.rewardPrograms.filter((p) => p.shopId === currentShop.id);
  const shopRewards = state.rewards.filter((r) => r.shopId === currentShop.id);
  const availableCodes = shopRewards.filter(
    (r) => getEffectiveRewardStatus(r) === 'available'
  );
  const filteredHistory = shopRewards.filter(
    (r) => getEffectiveRewardStatus(r) === historyFilter
  );

  const openCreateModal = () => {
    setEditingProgram(null);
    setFormName('');
    setFormType('free_item');
    setFormHeadline('');
    setFormDesc('');
    setFormStamps(5);
    setFormValidity(30);
    setFormTerms('One stamp per billing visit. Show one-time voucher code at counter.');
    setProgramModalOpen(true);
  };

  const openEditModal = (prog: RewardProgram) => {
    setEditingProgram(prog);
    setFormName(prog.name);
    setFormType(prog.type);
    setFormHeadline(prog.offerHeadline);
    setFormDesc(prog.description);
    setFormStamps(prog.requiredStamps);
    setFormValidity(prog.validityDays);
    setFormTerms(prog.terms);
    setProgramModalOpen(true);
  };

  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formHeadline.trim()) return;

    const payload = {
      name: formName,
      type: formType,
      offerHeadline: formHeadline,
      description: formDesc || formHeadline,
      requiredStamps: Number(formStamps) || 5,
      validityDays: Number(formValidity) || 30,
      terms: formTerms,
    };

    if (editingProgram) {
      await updateRewardProgram(editingProgram.id, payload);
    } else {
      await createRewardProgram(currentShop.id, payload);
    }
    setProgramModalOpen(false);
  };

  const handleValidate = async (e: React.FormEvent) => {
    e.preventDefault();
    setRedeemError('');
    setJustRedeemedCode(null);
    const res = await validateRewardCode(codeInput, currentShop.id);
    if (!res.ok || !res.reward) {
      setValidatedReward(null);
      setRedeemError(res.error || 'Invalid reward code.');
      return;
    }
    setValidatedReward(res.reward);
  };

  const handleConfirmRedeem = async () => {
    if (!validatedReward) return;
    const res = await redeemReward(validatedReward.id, currentShop.id);
    if (!res.ok) {
      setRedeemError(res.error || 'Could not redeem code.');
      return;
    }
    setJustRedeemedCode(validatedReward.code);
    setValidatedReward(null);
    setCodeInput('');
  };

  return (
    <MerchantLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#171A18]">
              Rewards &amp; Redemption
            </h1>
            <p className="text-sm text-[#777F79] mt-0.5">
              Validate customer reward codes at the counter and manage your loyalty reward rules.
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={openCreateModal}>
            <Plus size={15} />
            Create Reward
          </Button>
        </div>

        {/* Top Main Sub-Tabs */}
        <div className="bg-white border border-[#E1E5E2] rounded-xl p-1.5 inline-flex flex-wrap gap-1">
          {[
            { key: 'redeem' as const, label: 'Redeem Reward' },
            { key: 'programs' as const, label: `Reward Programs (${shopPrograms.length})` },
            { key: 'history' as const, label: `Reward History (${shopRewards.length})` },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition ${
                tab === item.key
                  ? 'bg-[#171A18] text-white'
                  : 'text-[#777F79] hover:text-[#171A18] hover:bg-[#F1F3F2]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* TAB 1: REDEEM REWARD */}
        {tab === 'redeem' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white border border-[#E1E5E2] rounded-xl p-5 sm:p-6 shadow-xs space-y-5">
              <div>
                <h2 className="text-base font-semibold text-[#171A18]">
                  Redeem Customer Reward Code
                </h2>
                <p className="text-xs text-[#777F79] mt-0.5">
                  Ask the customer for the one-time code shown in their My Rewards screen.
                </p>
              </div>

              <form onSubmit={handleValidate} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                  placeholder="Enter code (e.g. SC-9041)"
                  className="flex-1 h-11 px-4 rounded-lg border border-[#E1E5E2] text-sm font-mono font-semibold uppercase tracking-wider focus:outline-none focus:border-[#3F8F62]"
                />
                <Button type="submit" variant="primary" size="lg">
                  <TicketCheck size={16} />
                  Validate Code
                </Button>
              </form>

              {availableCodes.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#777F79]">Active codes at {currentShop.name}:</span>
                  {availableCodes.map((rw) => (
                    <button
                      key={rw.id}
                      type="button"
                      onClick={() => {
                        setCodeInput(rw.code);
                        setRedeemError('');
                        setJustRedeemedCode(null);
                      }}
                      className="px-2 py-0.5 rounded bg-[#F1F3F2] border border-[#E1E5E2] font-mono font-semibold text-[#171A18] hover:border-[#3F8F62]"
                    >
                      {rw.code}
                    </button>
                  ))}
                </div>
              )}

              {redeemError && (
                <div className="p-3.5 rounded-xl bg-[#F9EAEA] border border-[#EFCFCF] flex items-start gap-2.5 text-xs text-[#D65B5B]">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{redeemError}</span>
                </div>
              )}

              {justRedeemedCode && (
                <div className="p-4 rounded-xl bg-[#E8F2EB] border border-[#C9E2D2] flex items-start gap-2.5">
                  <CheckCircle2 size={18} className="text-[#3F8F62] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-[#171A18]">
                      Reward {justRedeemedCode} Redeemed!
                    </p>
                    <p className="text-xs text-[#777F79] mt-0.5">
                      Voucher marked as Redeemed in both merchant and customer records and locked against reuse.
                    </p>
                  </div>
                </div>
              )}

              {validatedReward && (
                <div className="p-5 rounded-xl bg-[#F1F3F2] border border-[#E1E5E2] space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#3F8F62]">
                        Valid Voucher Matched
                      </span>
                      <h3 className="text-base font-bold text-[#171A18] mt-0.5">
                        {validatedReward.title}
                      </h3>
                      <p className="text-xs text-[#777F79] mt-0.5">
                        {validatedReward.description}
                      </p>
                    </div>
                    <StatusBadge status="available" />
                  </div>

                  <div className="grid sm:grid-cols-3 gap-3 bg-white p-3.5 rounded-lg border border-[#E1E5E2] text-xs">
                    <div>
                      <span className="text-[#777F79] block">Customer</span>
                      <span className="font-semibold text-[#171A18]">
                        {validatedReward.customerName}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#777F79] block">Mobile</span>
                      <span className="font-medium text-[#171A18]">
                        {validatedReward.customerMobileMasked}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#777F79] block">
                        {isRewardExpired(validatedReward) ? 'Expired' : 'Expires'}
                      </span>
                      <span className="font-medium text-[#171A18]">
                        {validatedReward.expiresAt}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2.5">
                    <Button
                      variant="secondary"
                      onClick={() => setValidatedReward(null)}
                    >
                      Cancel
                    </Button>
                    <Button variant="primary" onClick={handleConfirmRedeem}>
                      <CheckCircle2 size={15} />
                      Confirm Redemption
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Optional Future Camera Scanner Placeholder */}
            <div className="lg:col-span-5 bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#171A18]">
                  Camera Voucher Scanner
                </h3>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#F1F3F2] text-[#777F79]">
                  Optional / Future
                </span>
              </div>
              <p className="text-xs text-[#777F79] mt-1">
                Manual code entry is recommended for fast counter checkout. Camera voucher scanning will be supported in a future release.
              </p>
              <div className="mt-4 h-44 rounded-xl bg-[#F1F3F2] border border-dashed border-[#C9D0CB] flex flex-col items-center justify-center text-center p-4">
                <Camera size={26} className="text-[#777F79]" />
                <p className="mt-2 text-xs font-medium text-[#171A18]">
                  Optional Camera Scanner Placeholder
                </p>
                <p className="text-[11px] text-[#777F79] mt-0.5">
                  Use manual code validation on the left for v1 redemption
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: REWARD PROGRAMS */}
        {tab === 'programs' && (
          <div className="grid md:grid-cols-2 gap-4">
            {shopPrograms.map((prog) => (
              <div
                key={prog.id}
                className="bg-white border border-[#E1E5E2] rounded-xl p-5 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#F1F3F2] text-[#777F79]">
                        {REWARD_TYPE_LABELS[prog.type]}
                      </span>
                      <h3 className="mt-2 text-base font-semibold text-[#171A18]">
                        {prog.name}
                      </h3>
                      <p className="text-xs font-semibold text-[#3F8F62] mt-0.5">
                        {prog.offerHeadline}
                      </p>
                    </div>
                    <StatusBadge status={prog.status} />
                  </div>

                  <p className="mt-3 text-xs text-[#777F79] leading-relaxed">
                    {prog.description}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-2 p-3 rounded-lg bg-[#F1F3F2]/70 text-xs">
                    <div>
                      <span className="text-[#777F79] block">Required Stamps</span>
                      <span className="font-semibold text-[#171A18] tabular-nums">
                        {prog.requiredStamps} stamps
                      </span>
                    </div>
                    <div>
                      <span className="text-[#777F79] block">Validity</span>
                      <span className="font-semibold text-[#171A18] tabular-nums">
                        {prog.validityDays} days
                      </span>
                    </div>
                  </div>
                  <p className="mt-2.5 text-[11px] text-[#777F79]">
                    Terms: {prog.terms}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#E1E5E2] flex items-center justify-end gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openEditModal(prog)}
                  >
                    <Edit3 size={14} />
                    Edit
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => toggleRewardProgramStatus(prog.id)}
                  >
                    {prog.status === 'active' ? (
                      <>
                        <PauseCircle size={14} />
                        Pause
                      </>
                    ) : (
                      <>
                        <PlayCircle size={14} />
                        Activate
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: REWARD HISTORY */}
        {tab === 'history' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(['available', 'redeemed', 'expired'] as RewardStatus[]).map((st) => {
                const count = shopRewards.filter(
                  (r) => getEffectiveRewardStatus(r) === st
                ).length;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setHistoryFilter(st)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition capitalize ${
                      historyFilter === st
                        ? 'bg-[#171A18] text-white border-[#171A18]'
                        : 'bg-white text-[#777F79] border-[#E1E5E2] hover:text-[#171A18]'
                    }`}
                  >
                    {st} ({count})
                  </button>
                );
              })}
            </div>

            {filteredHistory.length === 0 ? (
              <EmptyState
                icon={<Gift size={22} />}
                title={`No ${historyFilter} rewards`}
                description="Customer rewards issued by your shop will appear under their respective status filter."
              />
            ) : (
              <div className="bg-white border border-[#E1E5E2] rounded-xl divide-y divide-[#E1E5E2] shadow-xs">
                {filteredHistory.map((rw) => (
                  <div
                    key={rw.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#171A18]">
                          {rw.customerName}
                        </span>
                        <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#F1F3F2] text-[#171A18]">
                          {rw.code}
                        </span>
                      </div>
                      <p className="text-xs text-[#171A18] mt-1">{rw.title}</p>
                      <p className="text-xs text-[#777F79] mt-0.5">
                        Unlocked {rw.unlockedAt} · {formatRewardDateLabel(rw, ' ')}
                      </p>
                    </div>
                    <StatusBadge status={getEffectiveRewardStatus(rw)} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create / Edit Reward Modal */}
      <Modal
        open={programModalOpen}
        onClose={() => setProgramModalOpen(false)}
        title={editingProgram ? 'Edit Reward Program' : 'Create Reward Program'}
        subtitle="Configure the reward offer, stamp threshold, and voucher validity"
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSaveProgram} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#171A18] mb-1.5">
              Reward Name
            </label>
            <input
              type="text"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="e.g. 50% OFF Voucher"
              className="w-full h-10 px-3 rounded-lg border border-[#E1E5E2] text-sm focus:outline-none focus:border-[#3F8F62]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#171A18] mb-1.5">
                Reward Type
              </label>
              <select
                value={formType}
                onChange={(e) => setFormType(e.target.value as RewardType)}
                className="w-full h-10 px-3 rounded-lg border border-[#E1E5E2] bg-white text-sm focus:outline-none focus:border-[#3F8F62]"
              >
                <option value="free_item">Free item</option>
                <option value="fixed_discount">Fixed discount</option>
                <option value="percentage_discount">Percentage discount</option>
                <option value="custom">Custom reward</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#171A18] mb-1.5">
                Short Offer Headline
              </label>
              <input
                type="text"
                required
                value={formHeadline}
                onChange={(e) => setFormHeadline(e.target.value)}
                placeholder="e.g. Buy 5, Get 1 Free"
                className="w-full h-10 px-3 rounded-lg border border-[#E1E5E2] text-sm focus:outline-none focus:border-[#3F8F62]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#171A18] mb-1.5">
              Reward Description
            </label>
            <textarea
              rows={2}
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              placeholder="Explain what the customer gets once they complete their stamps..."
              className="w-full px-3 py-2 rounded-lg border border-[#E1E5E2] text-sm focus:outline-none focus:border-[#3F8F62]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#171A18] mb-1.5">
                Required Stamp Count
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={formStamps}
                onChange={(e) => setFormStamps(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-[#E1E5E2] text-sm focus:outline-none focus:border-[#3F8F62]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#171A18] mb-1.5">
                Validity (Days after issue)
              </label>
              <input
                type="number"
                min={1}
                max={365}
                value={formValidity}
                onChange={(e) => setFormValidity(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-[#E1E5E2] text-sm focus:outline-none focus:border-[#3F8F62]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#171A18] mb-1.5">
              Terms and Conditions
            </label>
            <textarea
              rows={2}
              value={formTerms}
              onChange={(e) => setFormTerms(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E1E5E2] text-sm focus:outline-none focus:border-[#3F8F62]"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              variant="secondary"
              onClick={() => setProgramModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingProgram ? 'Save Changes' : 'Create Reward'}
            </Button>
          </div>
        </form>
      </Modal>
    </MerchantLayout>
  );
};
