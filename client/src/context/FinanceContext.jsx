import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { subscriptionService } from '../services/subscriptionService';
import { budgetService } from '../services/budgetService';
import { createDemoSeed } from '../utils/demoData';
import { calculateMonthlyCost, buildNotifications } from '../utils/financeCalculations';

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
  const { isAuthenticated, isDemo } = useAuth();
  const { showToast } = useToast();

  const [subscriptions, setSubscriptions] = useState([]);
  const [overallBudget, setOverallBudget] = useState(0);
  const [categoryBudgets, setCategoryBudgets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadAllData = useCallback(async () => {
    if (isDemo) {
      const seed = createDemoSeed();
      setSubscriptions(seed.subscriptions);
      setOverallBudget(seed.budget);
      setCategoryBudgets(seed.categoryBudgets);
      setError(null);
      setLoading(false);
      return;
    }

    if (!isAuthenticated) {
      setSubscriptions([]);
      setOverallBudget(0);
      setCategoryBudgets([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [subsData, budgetData, catBudgetData] = await Promise.all([
        subscriptionService.list(),
        budgetService.getOverall(),
        budgetService.getCategories(),
      ]);
      setSubscriptions(Array.isArray(subsData) ? subsData : []);
      setOverallBudget(Number(budgetData?.budget) || 0);
      setCategoryBudgets(Array.isArray(catBudgetData) ? catBudgetData : []);
    } catch (err) {
      setError(err.message || 'Failed to load subscription data');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, isDemo]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  const addSubscription = useCallback(
    async (payload) => {
      const monthlyCost =
        payload.monthlyCost !== undefined
          ? Number(payload.monthlyCost)
          : calculateMonthlyCost(payload.cost, payload.billingCycle);

      if (isDemo) {
        const item = {
          ...payload,
          _id: 'demo_sub_' + Date.now(),
          id: 'demo_sub_' + Date.now(),
          monthlyCost,
        };
        setSubscriptions((prev) => [item, ...prev]);
        showToast('Subscription added (Demo Mode)');
        return item;
      }

      const created = await subscriptionService.create({ ...payload, monthlyCost });
      setSubscriptions((prev) => [created, ...prev]);
      showToast('Subscription added successfully');
      return created;
    },
    [isDemo, showToast]
  );

  const updateSubscription = useCallback(
    async (id, payload) => {
      const hasCostOrCycle = payload.cost !== undefined || payload.billingCycle !== undefined;
      const monthlyCost =
        payload.monthlyCost !== undefined
          ? Number(payload.monthlyCost)
          : payload.cost !== undefined
          ? calculateMonthlyCost(payload.cost, payload.billingCycle)
          : undefined;
      const body =
        monthlyCost !== undefined && Number.isFinite(monthlyCost)
          ? { ...payload, monthlyCost }
          : { ...payload };

      if (isDemo) {
        let updatedItem = null;
        setSubscriptions((prev) =>
          prev.map((s) => {
            if (String(s._id || s.id) === String(id)) {
              const nextMonthly =
                body.monthlyCost !== undefined
                  ? body.monthlyCost
                  : hasCostOrCycle
                  ? calculateMonthlyCost(body.cost ?? s.cost, body.billingCycle ?? s.billingCycle)
                  : s.monthlyCost;
              updatedItem = { ...s, ...body, monthlyCost: nextMonthly };
              return updatedItem;
            }
            return s;
          })
        );
        showToast('Subscription updated (Demo Mode)');
        return updatedItem;
      }

      const updated = await subscriptionService.update(id, body);
      setSubscriptions((prev) =>
        prev.map((s) => (String(s._id || s.id) === String(id) ? updated : s))
      );
      showToast('Subscription updated');
      return updated;
    },
    [isDemo, showToast]
  );

  const deleteSubscription = useCallback(
    async (id) => {
      if (isDemo) {
        setSubscriptions((prev) => prev.filter((s) => String(s._id || s.id) !== String(id)));
        showToast('Subscription removed (Demo Mode)');
        return;
      }
      await subscriptionService.remove(id);
      setSubscriptions((prev) => prev.filter((s) => String(s._id || s.id) !== String(id)));
      showToast('Subscription deleted');
    },
    [isDemo, showToast]
  );

  const saveOverallBudget = useCallback(
    async (budget) => {
      const val = Number(budget) || 0;
      if (isDemo) {
        setOverallBudget(val);
        showToast('Monthly budget updated (Demo Mode)');
        return { budget: val };
      }
      const res = await budgetService.updateOverall(val);
      setOverallBudget(Number(res.budget) || 0);
      showToast('Monthly budget saved');
      return res;
    },
    [isDemo, showToast]
  );

  const saveCategoryBudget = useCallback(
    async ({ category, limit, month = 'default' }) => {
      if (isDemo) {
        setCategoryBudgets((prev) => {
          const exists = prev.find((b) => b.category === category);
          if (exists) {
            return prev.map((b) => (b.category === category ? { ...b, limit: Number(limit) } : b));
          }
          return [...prev, { _id: 'demo_cb_' + Date.now(), category, limit: Number(limit), month }];
        });
        showToast(`Budget for ${category} updated (Demo Mode)`);
        return;
      }
      const saved = await budgetService.upsertCategory({ category, limit: Number(limit), month });
      setCategoryBudgets((prev) => {
        const idx = prev.findIndex((b) => b.category === saved.category);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = saved;
          return copy;
        }
        return [...prev, saved].sort((a, b) => a.category.localeCompare(b.category));
      });
      showToast(`Budget for ${category} saved`);
      return saved;
    },
    [isDemo, showToast]
  );

  const deleteCategoryBudget = useCallback(
    async (id) => {
      if (isDemo) {
        setCategoryBudgets((prev) => prev.filter((b) => String(b._id) !== String(id)));
        showToast('Category budget removed (Demo Mode)');
        return;
      }
      await budgetService.removeCategory(id);
      setCategoryBudgets((prev) => prev.filter((b) => String(b._id) !== String(id)));
      showToast('Category budget deleted');
    },
    [isDemo, showToast]
  );

  const notifications = useMemo(
    () =>
      buildNotifications({
        subscriptions,
        overallBudget,
        categoryBudgets,
      }),
    [subscriptions, overallBudget, categoryBudgets]
  );

  return (
    <FinanceContext.Provider
      value={{
        subscriptions,
        overallBudget,
        categoryBudgets,
        notifications,
        loading,
        error,
        refreshAll: loadAllData,
        addSubscription,
        updateSubscription,
        deleteSubscription,
        saveOverallBudget,
        saveCategoryBudget,
        deleteCategoryBudget,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used within FinanceProvider');
  return ctx;
}
