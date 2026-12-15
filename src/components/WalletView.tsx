import { ArrowDownLeft, ArrowUpRight, CheckCircle2, Download, RotateCcw, Wallet } from 'lucide-react';
import {
  buildLedgerCsv,
  getMemberLedger,
  getWalletReconciliation,
} from '../domain/skillSwapEngine';
import type { Member, StoreState } from '../domain/types';
import { formatDateTime } from '../utils/formatters';
import { MemberAvatar } from './MemberAvatar';

interface WalletViewProps {
  state: StoreState;
  activeMember: Member;
  onGoToMarketplace: () => void;
}

export function WalletView({
  state,
  activeMember,
  onGoToMarketplace,
}: WalletViewProps) {
  const reconciliation = getWalletReconciliation(state, activeMember.id);
  const ledgerEntries = getMemberLedger(state, activeMember.id);

  const totalEarned = ledgerEntries
    .filter((e) => e.type === 'Earning')
    .reduce((sum, e) => sum + e.amount, 0);
  const totalSpent = ledgerEntries
    .filter((e) => e.type === 'Booking')
    .reduce((sum, e) => sum + Math.abs(e.amount), 0);
  const totalRefunded = ledgerEntries
    .filter((e) => e.type === 'Refund')
    .reduce((sum, e) => sum + e.amount, 0);

  const handleDownloadCsv = () => {
    const csv = buildLedgerCsv(state, activeMember.id);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `skillswap-ledger-${activeMember.id}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-3">
          <MemberAvatar
            memberId={activeMember.id}
            name={activeMember.name}
            size="lg"
          />
          <div>
            <h1 className="font-display text-2xl font-bold text-[var(--text-main)]">
              Credit Wallet
            </h1>
            <p className="mt-0.5 text-sm text-[var(--text-sub)]">
              Live balance and full transaction ledger for{' '}
              <span className="font-semibold text-[var(--text-main)]">
                {activeMember.name}
              </span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadCsv}
          disabled={ledgerEntries.length === 0}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[var(--border-control)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-sub)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-[var(--accent-fg)] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Balance Summary & Reconciliation */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
              <Wallet className="h-4 w-4" aria-hidden="true" />
              <span>Available Time-Credit Balance</span>
            </div>
            <div className="mt-2 flex flex-wrap items-baseline gap-3">
              <span className="font-mono tabular-nums text-4xl font-bold text-[var(--text-main)]">
                {reconciliation.balance} credits
              </span>
              {reconciliation.reconciled && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>reconciled ✓</span>
                </span>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-muted)] px-4 py-3 text-xs">
            <p className="font-medium text-[var(--text-muted)]">
              Ledger Invariant Check
            </p>
            <p className="mt-1 font-mono tabular-nums text-sm text-[var(--text-main)]">
              {reconciliation.startingCredits} (start){' '}
              {reconciliation.ledgerNet >= 0
                ? `+ ${reconciliation.ledgerNet}`
                : `- ${Math.abs(reconciliation.ledgerNet)}`}{' '}
              (ledger) = {reconciliation.balance} cr
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[var(--border-hairline)] pt-4 text-sm sm:grid-cols-4">
          <div>
            <p className="text-xs text-[var(--text-muted)]">Starting Credits</p>
            <p className="mt-0.5 font-mono tabular-nums font-semibold text-[var(--text-main)]">
              {reconciliation.startingCredits} cr
            </p>
          </div>
          <div>
            <p className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
              <ArrowDownLeft className="h-3 w-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span>Earned (Mentor)</span>
            </p>
            <p className="mt-0.5 font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
              +{totalEarned} cr
            </p>
          </div>
          <div>
            <p className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
              <ArrowUpRight className="h-3 w-3 text-red-600 dark:text-red-400" aria-hidden="true" />
              <span>Spent (Bookings)</span>
            </p>
            <p className="mt-0.5 font-mono tabular-nums font-semibold text-red-700 dark:text-red-400">
              -{totalSpent} cr
            </p>
          </div>
          <div>
            <p className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
              <RotateCcw className="h-3 w-3 text-[var(--accent-fg)]" aria-hidden="true" />
              <span>Refunded</span>
            </p>
            <p className="mt-0.5 font-mono tabular-nums font-semibold text-[var(--accent-fg)]">
              +{totalRefunded} cr
            </p>
          </div>
        </div>

        {(totalEarned + totalSpent + totalRefunded) > 0 && (
          <div className="mt-4 pt-3 border-t border-[var(--border-subtle)]">
            <p className="mb-1.5 text-[11px] font-medium text-[var(--text-muted)]">
              Credit Volume Distribution
            </p>
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
              {totalEarned > 0 && (
                <div
                  title={`Earned: ${totalEarned} cr`}
                  style={{
                    width: `${(totalEarned / (totalEarned + totalSpent + totalRefunded)) * 100}%`,
                  }}
                  className="bg-emerald-600 dark:bg-emerald-500"
                />
              )}
              {totalSpent > 0 && (
                <div
                  title={`Spent: ${totalSpent} cr`}
                  style={{
                    width: `${(totalSpent / (totalEarned + totalSpent + totalRefunded)) * 100}%`,
                  }}
                  className="bg-red-500 dark:bg-red-500"
                />
              )}
              {totalRefunded > 0 && (
                <div
                  title={`Refunded: ${totalRefunded} cr`}
                  style={{
                    width: `${(totalRefunded / (totalEarned + totalSpent + totalRefunded)) * 100}%`,
                  }}
                  className="bg-[var(--accent-bg)]"
                />
              )}
            </div>
          </div>
        )}
      </section>

      {/* Full Ledger Table */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-6 py-4">
          <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
            Transaction Ledger
          </h2>
          <span className="font-mono tabular-nums text-xs text-[var(--text-muted)]">
            {reconciliation.entryCount} entr{reconciliation.entryCount === 1 ? 'y' : 'ies'}
          </span>
        </div>

        {ledgerEntries.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-display text-base font-semibold text-[var(--text-main)]">
              No ledger entries yet for {activeMember.name}
            </p>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Book a skill session in the Marketplace or complete a mentoring session to record your first entry.
            </p>
            <button
              type="button"
              onClick={onGoToMarketplace}
              className="mt-4 min-h-10 rounded-lg bg-[var(--accent-bg)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              Browse Marketplace
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-xs font-semibold text-[var(--text-muted)]">
                  <th className="px-6 py-3">Date &amp; Time</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Booking ID</th>
                  <th className="px-4 py-3">Skill &amp; Details</th>
                  <th className="px-6 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {ledgerEntries.map((entry) => {
                  const isPositive = entry.amount > 0;
                  const isZero = entry.amount === 0;
                  return (
                    <tr key={entry.id} className="hover:bg-[var(--bg-hover)]">
                      <td className="px-6 py-3 font-mono tabular-nums text-xs text-[var(--text-sub)] whitespace-nowrap">
                        {formatDateTime(entry.timestamp)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            entry.type === 'Earning'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : entry.type === 'Refund'
                              ? 'text-[var(--accent-fg)]'
                              : 'text-red-700 dark:text-red-400'
                          }`}
                        >
                          {entry.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums text-xs font-medium text-[var(--text-main)] whitespace-nowrap">
                        {entry.bookingId}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[var(--text-main)]">
                          {entry.skillTitle}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {entry.note}
                        </p>
                      </td>
                      <td
                        className={`px-6 py-3 text-right font-mono tabular-nums font-bold whitespace-nowrap ${
                          isPositive
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : isZero
                            ? 'text-[var(--text-muted)]'
                            : 'text-red-700 dark:text-red-400'
                        }`}
                      >
                        {isPositive ? `+${entry.amount}` : entry.amount} cr
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
