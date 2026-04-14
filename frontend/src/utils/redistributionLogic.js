// Calculate adjusted daily target based on missed days
export const calculateAdjustedTarget = (challenge) => {
  if (!challenge) return 0;
  
  const currentDay = getCurrentDay(challenge.startDate);
  const completedTasks = challenge.checkIns.reduce((sum, checkIn) => sum + checkIn.tasksCompleted, 0);
  
  const remainingTasks = challenge.totalTasksTarget - completedTasks;
  const remainingDays = challenge.totalDuration - currentDay + 1;
  
  if (remainingDays <= 0) return 0;
  
  const newTarget = remainingTasks / remainingDays;
  
  // Round to nearest 0.5
  return Math.round(newTarget * 2) / 2;
};

// Get current day number (1-indexed)
const getCurrentDay = (startDate) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  
  const diffTime = today - start;
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays + 1;
};

// Check if user is on track
export const isOnTrack = (challenge) => {
  if (!challenge) return true;
  
  const currentDay = getCurrentDay(challenge.startDate);
  const expectedCheckIns = Math.min(currentDay, challenge.totalDuration);
  const actualCheckIns = challenge.checkIns.length;
  
  return actualCheckIns >= expectedCheckIns;
};

// Get status text
export const getStatusText = (challenge) => {
  if (!challenge) return '';
  
  const onTrack = isOnTrack(challenge);
  const adjustedTarget = calculateAdjustedTarget(challenge);
  
  if (onTrack) {
    return `On track! ${adjustedTarget} tasks/day`;
  } else {
    return `Behind schedule. ${adjustedTarget} tasks/day to finish on time`;
  }
};

// Generate motivational message for completed challenge
export const getMotivationalMessage = (challenge) => {
  if (!challenge) return '';
  
  const missedDaysCount = challenge.missedDays?.length || 0;
  
  if (missedDaysCount === 0) {
    return 'Flawless execution. You showed up every single day. 🏆';
  } else if (missedDaysCount <= 2) {
    const daysText = challenge.missedDays.join(', ');
    return `You broke your streak on Day ${daysText}, but you finished strong. That's resilience. 💪`;
  } else {
    return `You stumbled ${missedDaysCount} times, adjusted, and still delivered. Consistency beats perfection. 🎯`;
  }
};
