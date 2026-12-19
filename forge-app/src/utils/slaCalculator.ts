export interface SlaAssessment {
  tier: 'CRITICAL (P1)' | 'HIGH (P2)' | 'MODERATE (P3)';
  badge: string;
  reason: string;
}

export function evaluateSlaRisk(
  priority: string,
  createdIso: string,
  combinedText: string
): SlaAssessment {
  const lowerText = combinedText.toLowerCase();
  const ageMinutes = Math.floor((Date.now() - new Date(createdIso).getTime()) / 60000);

  // Check explicit minute/hour SLA cues in comments or description
  const urgentMinuteMatch = lowerText.match(/sla\s+breach\s+in\s+(\d+)\s*min/);
  if (urgentMinuteMatch) {
    const minsLeft = parseInt(urgentMinuteMatch[1], 10);
    if (minsLeft <= 30) {
      return {
        tier: 'CRITICAL (P1)',
        badge: '🔴 CRITICAL (P1)',
        reason: `Explicit SLA breach in ${minsLeft} minutes`
      };
    }
    if (minsLeft <= 120) {
      return {
        tier: 'HIGH (P2)',
        badge: '🟠 HIGH (P2)',
        reason: `SLA breach approaching in ${minsLeft} minutes`
      };
    }
  }

  const isProdOutage =
    lowerText.includes('504') ||
    lowerText.includes('production') ||
    lowerText.includes('outage') ||
    lowerText.includes('enterprise');

  if ((priority === 'Highest' || priority === 'Blocker') && isProdOutage) {
    return {
      tier: 'CRITICAL (P1)',
      badge: '🔴 CRITICAL (P1)',
      reason: `Highest priority production impact (Ticket open ${ageMinutes}m)`
    };
  }

  if (priority === 'Highest' || priority === 'High') {
    return {
      tier: 'HIGH (P2)',
      badge: '🟠 HIGH (P2)',
      reason: `${priority} priority escalation active for ${ageMinutes}m`
    };
  }

  return {
    tier: 'MODERATE (P3)',
    badge: '🟡 MODERATE (P3)',
    reason: `Standard priority (${priority}); open ${ageMinutes}m`
  };
}
