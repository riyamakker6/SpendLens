export const PRIORITY_SCORE = {
  Essential: 10,
  'High Priority': 8,
  'Medium Priority': 5,
  'Low Priority': 3,
  Optional: 1,
};

export function calculateMonthlyCost(cost, billingCycle) {
  const num = Number(cost) || 0;
  const cycle = String(billingCycle || 'Monthly').toLowerCase();
  switch (cycle) {
    case 'weekly':
      return (num * 52) / 12;
    case 'monthly':
      return num;
    case 'quarterly':
      return num / 3;
    case 'yearly':
    case 'annual':
      return num / 12;
    default:
      return num;
  }
}

export function getSubMonthlyCost(sub) {
  if (sub.monthlyCost !== undefined && sub.monthlyCost !== null && Number(sub.monthlyCost) > 0) {
    return Number(sub.monthlyCost);
  }
  return calculateMonthlyCost(sub.cost, sub.billingCycle);
}

export function getActiveSubscriptions(subscriptions = []) {
  return subscriptions.filter(
    (s) => String(s.status || 'Active').toLowerCase() === 'active'
  );
}

export function getSubscriptionTotals(subscriptions = []) {
  const active = getActiveSubscriptions(subscriptions);
  const monthly = active.reduce((sum, s) => sum + getSubMonthlyCost(s), 0);
  return {
    activeCount: active.length,
    totalCount: subscriptions.length,
    monthly,
    yearly: monthly * 12,
  };
}

export function getCategorySpendMap(subscriptions = []) {
  const map = {};
  getActiveSubscriptions(subscriptions).forEach((s) => {
    const cat = s.category || 'Other';
    map[cat] = (map[cat] || 0) + getSubMonthlyCost(s);
  });
  return map;
}

export function detectOverlaps(subscriptions = []) {
  const active = getActiveSubscriptions(subscriptions);
  const grouped = {};
  active.forEach((sub) => {
    const cat = sub.category || 'Other';
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(sub);
  });

  const overlaps = [];
  Object.keys(grouped).forEach((category) => {
    const subs = grouped[category];
    if (subs.length > 1) {
      const costs = subs.map(getSubMonthlyCost);
      const totalMonthly = costs.reduce((a, b) => a + b, 0);
      const maxCost = Math.max(...costs);
      const minCost = Math.min(...costs);
      const secondarySavingsMonthly = totalMonthly - maxCost;
      const monthlySavings = secondarySavingsMonthly > 0 ? secondarySavingsMonthly : minCost;

      overlaps.push({
        category,
        subscriptions: subs,
        count: subs.length,
        monthlyCost: totalMonthly,
        potentialMonthlySavings: monthlySavings,
        potentialYearlySavings: monthlySavings * 12,
      });
    }
  });

  return overlaps;
}

export function detectCostLeaks(subscriptions = []) {
  const active = getActiveSubscriptions(subscriptions);
  const overlaps = detectOverlaps(subscriptions);
  const nameMap = {};

  active.forEach((sub) => {
    const norm = (sub.name || '').trim().toLowerCase();
    if (!nameMap[norm]) nameMap[norm] = [];
    nameMap[norm].push(sub);
  });

  const duplicateNames = Object.keys(nameMap)
    .filter((k) => nameMap[k].length > 1)
    .map((k) => ({
      name: nameMap[k][0].name,
      subscriptions: nameMap[k],
    }));

  const highCostOptional = active.filter(
    (sub) =>
      (sub.priority === 'Optional' || sub.priority === 'Low Priority') &&
      getSubMonthlyCost(sub) >= 300
  );

  const potentialYearlySavings = overlaps.reduce(
    (sum, o) => sum + o.potentialYearlySavings,
    0
  );

  return {
    overlaps,
    duplicateNames,
    highCostOptional,
    potentialYearlySavings,
  };
}

export function generateRecommendedPortfolio(subscriptions = [], budget = 2000) {
  const active = getActiveSubscriptions(subscriptions);
  if (!active.length) {
    return { portfolio: [], review: [], essentialConflict: false, essentialCost: 0 };
  }

  const essential = active.filter((s) => s.priority === 'Essential');
  const essentialCost = essential.reduce((sum, s) => sum + getSubMonthlyCost(s), 0);
  const essentialConflict = essentialCost > budget;

  const currentCost = active.reduce((sum, s) => sum + getSubMonthlyCost(s), 0);
  if (currentCost <= budget) {
    return { portfolio: [...active], review: [], essentialConflict, essentialCost };
  }

  const sorted = [...active].sort((a, b) => {
    const pDiff = (PRIORITY_SCORE[b.priority] || 5) - (PRIORITY_SCORE[a.priority] || 5);
    if (pDiff !== 0) return pDiff;
    return getSubMonthlyCost(a) - getSubMonthlyCost(b);
  });

  const portfolio = [];
  let remaining = budget;
  for (const sub of sorted) {
    const cost = getSubMonthlyCost(sub);
    if (cost <= remaining) {
      portfolio.push(sub);
      remaining -= cost;
    }
  }

  const selectedIds = new Set(portfolio.map((s) => String(s._id || s.id)));
  const review = active.filter((s) => !selectedIds.has(String(s._id || s.id)));

  return { portfolio, review, essentialConflict, essentialCost };
}

export function getUpcomingRenewals(subscriptions = [], maxDays = 30) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return getActiveSubscriptions(subscriptions)
    .filter((s) => Boolean(s.renewalDate))
    .map((s) => {
      const raw = String(s.renewalDate).trim();
      const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
      const renewDate = isoMatch
        ? new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]))
        : new Date(raw);
      if (Number.isNaN(renewDate.getTime())) return null;
      renewDate.setHours(0, 0, 0, 0);
      const daysUntil = Math.round((renewDate - today) / (1000 * 60 * 60 * 24));
      return {
        ...s,
        id: String(s._id || s.id),
        daysUntil,
        urgency: daysUntil === 0 ? 'today' : daysUntil <= 3 ? 'due soon' : 'upcoming',
      };
    })
    .filter((s) => s && s.daysUntil >= 0 && s.daysUntil <= maxDays)
    .sort((a, b) => a.daysUntil - b.daysUntil);
}

/**
 * SpendLens AI Spending Detective
 * Analyzes real MongoDB subscription & budget data to uncover unusual spending patterns,
 * growing/heavy expense categories, overspending, saving opportunities, and monthly insights.
 */
export function runSpendingDetective({
  subscriptions = [],
  overallBudget = 0,
  categoryBudgets = [],
}) {
  const active = getActiveSubscriptions(subscriptions);
  const totalMonthly = active.reduce((sum, s) => sum + getSubMonthlyCost(s), 0);
  const totalYearly = totalMonthly * 12;
  const categoryMap = getCategorySpendMap(subscriptions);
  const leaks = detectCostLeaks(subscriptions);
  const findings = [];

  let healthScore = 100;

  if (!active.length) {
    return {
      healthScore: 100,
      totalMonthly: 0,
      totalYearly: 0,
      potentialMonthlySavings: 0,
      potentialYearlySavings: 0,
      findings: [
        {
          id: 'no-active-subs',
          type: 'insight',
          severity: 'info',
          title: 'Ready to investigate your spending',
          evidence: 'No active subscriptions are currently tracked in your account.',
          recommendation:
            'Add your active subscriptions so the AI Spending Detective can scan for cost leaks, category spikes, and savings opportunities.',
          monthlyImpact: 0,
          actionLabel: 'Add Subscription',
          actionPath: '/subscriptions',
        },
      ],
    };
  }

  // 1. Potential Overspending vs Overall Monthly Budget
  if (overallBudget > 0) {
    const pct = Math.round((totalMonthly / overallBudget) * 100);
    if (totalMonthly > overallBudget) {
      const over = totalMonthly - overallBudget;
      healthScore -= 25;
      findings.push({
        id: 'detective-budget-over',
        type: 'overspending',
        severity: 'critical',
        title: `Monthly budget exceeded by ₹${Math.round(over).toLocaleString('en-IN')}`,
        evidence: `Active recurring spend (₹${Math.round(totalMonthly).toLocaleString('en-IN')}/mo) is ${pct}% of your ₹${Math.round(overallBudget).toLocaleString('en-IN')} monthly target.`,
        recommendation:
          'Use the Cost Leak Optimizer to trim non-essential services back below your monthly cap.',
        monthlyImpact: Math.round(over),
        actionLabel: 'Optimize Plan',
        actionPath: '/optimizer',
      });
    } else if (pct >= 80) {
      healthScore -= 10;
      findings.push({
        id: 'detective-budget-near',
        type: 'overspending',
        severity: 'warning',
        title: `Approaching budget ceiling (${pct}% utilized)`,
        evidence: `Only ₹${Math.round(overallBudget - totalMonthly).toLocaleString('en-IN')} remains before hitting your monthly limit.`,
        recommendation: 'Avoid adding new recurring plans unless you pause an existing service.',
        monthlyImpact: 0,
        actionLabel: 'Review Budgets',
        actionPath: '/budgets',
      });
    }
  } else {
    findings.push({
      id: 'detective-no-budget',
      type: 'insight',
      severity: 'info',
      title: 'No monthly budget benchmark set',
      evidence: `You are currently spending ₹${Math.round(totalMonthly).toLocaleString('en-IN')}/mo across ${active.length} active services.`,
      recommendation: 'Set a monthly budget target to enable automated overspending detection.',
      monthlyImpact: 0,
      actionLabel: 'Set Monthly Budget',
      actionPath: '/budgets',
    });
  }

  // 2. Category Budget Overspending
  categoryBudgets.forEach((cb) => {
    const spent = categoryMap[cb.category] || 0;
    if (cb.limit > 0 && spent > cb.limit) {
      healthScore -= 10;
      findings.push({
        id: `detective-cat-over-${cb.category}`,
        type: 'overspending',
        severity: 'critical',
        title: `${cb.category} category is over budget`,
        evidence: `Spending ₹${Math.round(spent).toLocaleString('en-IN')}/mo against a ₹${Math.round(cb.limit).toLocaleString('en-IN')} limit.`,
        recommendation: `Audit your ${cb.category} subscriptions or raise the category cap if essential.`,
        monthlyImpact: Math.round(spent - cb.limit),
        actionLabel: 'Inspect Budgets',
        actionPath: '/budgets',
      });
    }
  });

  // 3. Redundant / Overlapping Cost Leaks
  let estimatedMonthlySavings = 0;
  if (leaks.overlaps.length > 0) {
    const overlapMonthly = leaks.overlaps.reduce((s, o) => s + o.potentialMonthlySavings, 0);
    estimatedMonthlySavings += overlapMonthly;
    healthScore -= Math.min(25, leaks.overlaps.length * 10);
    findings.push({
      id: 'detective-overlaps',
      type: 'saving',
      severity: 'critical',
      title: `Overlapping services in ${leaks.overlaps.map((o) => o.category).join(', ')}`,
      evidence: `${leaks.overlaps.reduce((s, o) => s + o.count, 0)} subscriptions compete across ${leaks.overlaps.length} ${leaks.overlaps.length === 1 ? 'category' : 'categories'}.`,
      recommendation: `Keeping only your top-priority service per category saves up to ₹${Math.round(overlapMonthly).toLocaleString('en-IN')}/mo (₹${Math.round(overlapMonthly * 12).toLocaleString('en-IN')}/yr).`,
      monthlyImpact: Math.round(overlapMonthly),
      actionLabel: 'Open Cost Leak Detector',
      actionPath: '/optimizer',
    });
  }

  // 4. Unusual Spending Patterns (Cost Outliers + Duplicates)
  if (active.length >= 3) {
    const avgCost = totalMonthly / active.length;
    const outliers = active
      .filter((s) => getSubMonthlyCost(s) >= avgCost * 1.8 && getSubMonthlyCost(s) >= 400)
      .sort((a, b) => getSubMonthlyCost(b) - getSubMonthlyCost(a));
    if (outliers.length > 0) {
      const top = outliers[0];
      const topCost = getSubMonthlyCost(top);
      findings.push({
        id: `detective-outlier-${top._id || top.id}`,
        type: 'unusual',
        severity: 'warning',
        title: `Unusually high-cost service: ${top.name}`,
        evidence: `${top.name} (₹${Math.round(topCost).toLocaleString('en-IN')}/mo) is ${(topCost / avgCost).toFixed(1)}x your average subscription cost (₹${Math.round(avgCost).toLocaleString('en-IN')}/mo).`,
        recommendation:
          'Verify you use the highest tier features regularly or consider downgrading to a lower tier.',
        monthlyImpact: Math.round(topCost * 0.25),
        actionLabel: 'Review Subscription',
        actionPath: '/subscriptions',
      });
    }
  }

  if (leaks.duplicateNames.length > 0) {
    healthScore -= 15;
    findings.push({
      id: 'detective-duplicates',
      type: 'unusual',
      severity: 'critical',
      title: `Possible duplicate subscription: ${leaks.duplicateNames[0].name}`,
      evidence: `Found ${leaks.duplicateNames[0].subscriptions.length} active entries with the exact same name.`,
      recommendation: 'Check if you are accidentally paying twice for the same service.',
      monthlyImpact: Math.round(getSubMonthlyCost(leaks.duplicateNames[0].subscriptions[0])),
      actionLabel: 'Inspect Subscriptions',
      actionPath: '/subscriptions',
    });
  }

  // 5. Increasing / Concentrated Expense Categories (recent 30-day additions + share concentration)
  const nowMs = Date.now();
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
  const recentAdditionsByCat = {};
  active.forEach((s) => {
    if (s.createdAt) {
      const age = nowMs - new Date(s.createdAt).getTime();
      if (age >= 0 && age <= thirtyDaysMs) {
        const cat = s.category || 'Other';
        recentAdditionsByCat[cat] = (recentAdditionsByCat[cat] || 0) + getSubMonthlyCost(s);
      }
    }
  });

  const sortedCats = Object.entries(categoryMap).sort((a, b) => b[1] - a[1]);
  if (sortedCats.length > 0) {
    const [topCat, topCatAmt] = sortedCats[0];
    const sharePct = totalMonthly > 0 ? Math.round((topCatAmt / totalMonthly) * 100) : 0;
    const recentGrowth = recentAdditionsByCat[topCat] || 0;

    if (sharePct >= 35 || recentGrowth > 0) {
      findings.push({
        id: `detective-cat-growth-${topCat}`,
        type: 'category',
        severity: sharePct >= 50 ? 'warning' : 'info',
        title: `${topCat} accounts for ${sharePct}% of monthly spend`,
        evidence:
          recentGrowth > 0
            ? `₹${Math.round(recentGrowth).toLocaleString('en-IN')}/mo was added in ${topCat} recently, bringing total category spend to ₹${Math.round(topCatAmt).toLocaleString('en-IN')}/mo.`
            : `Your highest category concentration is ${topCat} at ₹${Math.round(topCatAmt).toLocaleString('en-IN')}/mo.`,
        recommendation: `Focus optimization efforts on ${topCat} first for maximum impact on your monthly bill.`,
        monthlyImpact: 0,
        actionLabel: 'View Analytics',
        actionPath: '/analytics',
      });
    }
  }

  // 6. Personalized Saving Opportunities: Optional / Low Priority + Annual Billing Switch
  const lowPriority = active.filter(
    (s) => s.priority === 'Optional' || s.priority === 'Low Priority'
  );
  if (lowPriority.length > 0) {
    const lowCost = lowPriority.reduce((sum, s) => sum + getSubMonthlyCost(s), 0);
    estimatedMonthlySavings += lowCost;
    healthScore -= Math.min(15, lowPriority.length * 5);
    findings.push({
      id: 'detective-low-priority',
      type: 'saving',
      severity: 'warning',
      title: `${lowPriority.length} low-priority / optional service${lowPriority.length > 1 ? 's' : ''} active`,
      evidence: `${lowPriority.map((s) => s.name).join(', ')} cost ₹${Math.round(lowCost).toLocaleString('en-IN')}/mo combined.`,
      recommendation: 'Pausing these unused or optional plans immediately unlocks significant savings.',
      monthlyImpact: Math.round(lowCost),
      actionLabel: 'Audit Subscriptions',
      actionPath: '/subscriptions',
    });
  }

  const monthlySwitchCandidates = active.filter(
    (s) =>
      String(s.billingCycle || 'Monthly').toLowerCase() === 'monthly' &&
      getSubMonthlyCost(s) >= 300 &&
      (s.priority === 'Essential' || s.priority === 'High Priority')
  );
  if (monthlySwitchCandidates.length > 0) {
    const potentialAnnualDiscountMonthly =
      monthlySwitchCandidates.reduce((sum, s) => sum + getSubMonthlyCost(s), 0) * 0.15;
    findings.push({
      id: 'detective-annual-switch',
      type: 'saving',
      severity: 'info',
      title: `Switch ${monthlySwitchCandidates.length} essential monthly plan${monthlySwitchCandidates.length > 1 ? 's' : ''} to Annual`,
      evidence: `Services like ${monthlySwitchCandidates[0].name} are essential and billed monthly.`,
      recommendation: `Switching essential monthly subscriptions to annual plans typically saves ~15% (~₹${Math.round(potentialAnnualDiscountMonthly).toLocaleString('en-IN')}/mo).`,
      monthlyImpact: Math.round(potentialAnnualDiscountMonthly),
      actionLabel: 'Inspect Plans',
      actionPath: '/subscriptions',
    });
  }

  // 7. Positive Monthly Insight if overall profile is healthy
  if (healthScore >= 85) {
    findings.push({
      id: 'detective-healthy',
      type: 'insight',
      severity: 'success',
      title: 'Healthy subscription discipline detected',
      evidence: `Your ${active.length} active subscriptions show minimal overlap and controlled cost leakage.`,
      recommendation: 'Keep monitoring upcoming renewals and reviewing priorities quarterly.',
      monthlyImpact: 0,
      actionLabel: 'View Dashboard',
      actionPath: '/dashboard',
    });
  }

  healthScore = Math.max(15, Math.min(100, healthScore));

  return {
    healthScore,
    totalMonthly,
    totalYearly,
    potentialMonthlySavings: Math.round(estimatedMonthlySavings),
    potentialYearlySavings: Math.round(estimatedMonthlySavings * 12),
    findings,
  };
}

export function buildNotifications({
  subscriptions = [],
  overallBudget = 0,
  categoryBudgets = [],
}) {
  const alerts = [];
  const renewals = getUpcomingRenewals(subscriptions, 7);
  renewals.forEach((r) => {
    alerts.push({
      id: `ren-${r.id}`,
      type: r.daysUntil <= 1 ? 'danger' : 'warning',
      title: `${r.name} renews ${r.daysUntil === 0 ? 'today' : r.daysUntil === 1 ? 'tomorrow' : `in ${r.daysUntil} days`}`,
      subtitle: `₹${Math.round(r.cost || getSubMonthlyCost(r)).toLocaleString('en-IN')} • ${r.category}`,
      link: '/subscriptions',
    });
  });

  const monthlySpend = getSubscriptionTotals(subscriptions).monthly;
  if (overallBudget > 0) {
    const pct = (monthlySpend / overallBudget) * 100;
    if (pct >= 100) {
      alerts.push({
        id: 'alert-budget-over',
        type: 'danger',
        title: `Monthly budget exceeded (${Math.round(pct)}%)`,
        subtitle: `₹${Math.round(monthlySpend - overallBudget).toLocaleString('en-IN')} over target`,
        link: '/budgets',
      });
    } else if (pct >= 80) {
      alerts.push({
        id: 'alert-budget-near',
        type: 'warning',
        title: `Approaching monthly budget (${Math.round(pct)}% used)`,
        subtitle: `₹${Math.round(overallBudget - monthlySpend).toLocaleString('en-IN')} remaining`,
        link: '/budgets',
      });
    }
  }

  const categoryMap = getCategorySpendMap(subscriptions);
  categoryBudgets.forEach((cb) => {
    const spent = categoryMap[cb.category] || 0;
    if (cb.limit > 0 && spent >= cb.limit * 0.85) {
      const pct = Math.round((spent / cb.limit) * 100);
      alerts.push({
        id: `alert-cat-${cb.category}`,
        type: spent > cb.limit ? 'danger' : 'warning',
        title: `${cb.category} budget at ${pct}%`,
        subtitle: `₹${Math.round(spent).toLocaleString('en-IN')} / ₹${Math.round(cb.limit).toLocaleString('en-IN')}`,
        link: '/budgets',
      });
    }
  });

  return alerts;
}
