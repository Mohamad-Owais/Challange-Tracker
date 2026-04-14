import mongoose from 'mongoose';

const checkInSchema = new mongoose.Schema({
  day: {
    type: Number,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  proofImageUrl: {
    type: String,
    required: true
  },
  note: {
    type: String,
    maxLength: 280
  },
  tasksCompleted: {
    type: Number,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const challengeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Challenge title is required'],
    trim: true,
    maxLength: 100
  },
  description: {
    type: String,
    trim: true,
    maxLength: 500
  },
  category: {
    type: String,
    enum: ['Personal', 'Skills', 'College', 'Spiritual'],
    required: true
  },
  dailyTarget: {
    type: Number,
    required: [true, 'Daily target is required'],
    min: 0.5
  },
  totalDuration: {
    type: Number,
    required: [true, 'Total duration is required'],
    min: 1,
    max: 90
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  endDate: {
    type: Date,
    required: true
  },
  playlistUrl: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['active', 'completed'],
    default: 'active'
  },
  checkIns: [checkInSchema],
  totalTasksTarget: {
    type: Number,
    required: true
  },
  currentStreak: {
    type: Number,
    default: 0
  },
  longestStreak: {
    type: Number,
    default: 0
  },
  missedDays: [{
    type: Number
  }],
  completionRate: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  }
}, {
  timestamps: true
});

// Calculate derived fields before validation so required checks pass
challengeSchema.pre('validate', function(next) {
  if (this.startDate && this.totalDuration && (this.isNew || this.isModified('startDate') || this.isModified('totalDuration'))) {
    const endDate = new Date(this.startDate);
    endDate.setDate(endDate.getDate() + this.totalDuration - 1);
    this.endDate = endDate;
  }
  
  if (this.dailyTarget && this.totalDuration && (this.isNew || this.isModified('dailyTarget') || this.isModified('totalDuration'))) {
    this.totalTasksTarget = this.dailyTarget * this.totalDuration;
  }
  
  next();
});

// Method to calculate current day number
challengeSchema.methods.getCurrentDayNumber = function() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const start = new Date(this.startDate);
  start.setHours(0, 0, 0, 0);
  
  const diffTime = today - start;
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays + 1; // Day 1, Day 2, etc.
};

// Method to check if challenge has started
challengeSchema.methods.hasStarted = function() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const start = new Date(this.startDate);
  start.setHours(0, 0, 0, 0);
  
  return today >= start;
};

// Method to check if challenge has ended
challengeSchema.methods.hasEnded = function() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const end = new Date(this.endDate);
  end.setHours(0, 0, 0, 0);
  
  return today > end;
};

// Method to get adjusted daily target based on missed days
challengeSchema.methods.getAdjustedDailyTarget = function() {
  const currentDay = this.getCurrentDayNumber();
  const completedDays = this.checkIns.length;
  const tasksCompleted = this.checkIns.reduce((sum, checkIn) => sum + checkIn.tasksCompleted, 0);
  
  const remainingTasks = this.totalTasksTarget - tasksCompleted;
  const remainingDays = this.totalDuration - currentDay + 1;
  
  if (remainingDays <= 0) return 0;
  
  const newTarget = remainingTasks / remainingDays;
  
  // Round to nearest 0.5
  return Math.round(newTarget * 2) / 2;
};

// Method to update streak stats
challengeSchema.methods.updateStreakStats = function() {
  if (this.checkIns.length === 0) {
    this.currentStreak = 0;
    this.longestStreak = 0;
    return;
  }
  
  // Sort check-ins by day
  const sortedCheckIns = [...this.checkIns].sort((a, b) => a.day - b.day);
  
  let currentStreak = 1;
  let longestStreak = 1;
  
  for (let i = 1; i < sortedCheckIns.length; i++) {
    if (sortedCheckIns[i].day === sortedCheckIns[i - 1].day + 1) {
      currentStreak++;
      longestStreak = Math.max(longestStreak, currentStreak);
    } else {
      currentStreak = 1;
    }
  }
  
  // Check if current streak is still ongoing
  const lastCheckInDay = sortedCheckIns[sortedCheckIns.length - 1].day;
  const currentDay = this.getCurrentDayNumber();
  
  if (lastCheckInDay < currentDay - 1) {
    currentStreak = 0;
  } else if (lastCheckInDay === currentDay) {
    // Today's check-in exists
    this.currentStreak = currentStreak;
  }
  
  this.longestStreak = longestStreak;
};

// Method to calculate missed days
challengeSchema.methods.updateMissedDays = function() {
  const currentDay = this.getCurrentDayNumber();
  const checkedInDays = new Set(this.checkIns.map(ci => ci.day));
  
  const missed = [];
  for (let day = 1; day < currentDay; day++) {
    if (!checkedInDays.has(day)) {
      missed.push(day);
    }
  }
  
  this.missedDays = missed;
};

// Method to calculate completion rate
challengeSchema.methods.updateCompletionRate = function() {
  const expectedDays = Math.min(this.getCurrentDayNumber(), this.totalDuration);
  if (expectedDays === 0) {
    this.completionRate = 0;
    return;
  }
  
  const completedDays = this.checkIns.length;
  this.completionRate = Math.round((completedDays / expectedDays) * 100);
};

const Challenge = mongoose.model('Challenge', challengeSchema);

export default Challenge;
