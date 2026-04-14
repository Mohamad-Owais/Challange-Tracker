import Challenge from '../models/Challenge.js';
import cloudinary from '../config/cloudinary.js';

// Helper function to upload image to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: 'challenge-tracker',
        resource_type: 'image'
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    uploadStream.end(fileBuffer);
  });
};

// @desc    Create new challenge
// @route   POST /api/challenges
export const createChallenge = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      dailyTarget,
      totalDuration,
      startDate,
      playlistUrl
    } = req.body;

    // Validation
    if (!title || !category || !dailyTarget || !totalDuration || !startDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Validate duration limits
    if (totalDuration < 1 || totalDuration > 90) {
      return res.status(400).json({
        success: false,
        message: 'Challenge duration must be between 1 and 90 days'
      });
    }

    const parsedDailyTarget = Number(dailyTarget);
    const parsedDuration = Number(totalDuration);
    const parsedStartDate = new Date(startDate);

    // Calculate derived fields required by schema
    const endDate = new Date(parsedStartDate);
    endDate.setDate(endDate.getDate() + parsedDuration - 1);
    const totalTasksTarget = parsedDailyTarget * parsedDuration;

    // Create challenge
    const challenge = await Challenge.create({
      title,
      description,
      category,
      dailyTarget: parsedDailyTarget,
      totalDuration: parsedDuration,
      startDate: parsedStartDate,
      endDate,
      totalTasksTarget,
      playlistUrl
    });

    res.status(201).json({
      success: true,
      data: challenge
    });
  } catch (error) {
    console.error('Error creating challenge:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error while creating challenge'
    });
  }
};

// @desc    Get all challenges
// @route   GET /api/challenges
export const getAllChallenges = async (req, res) => {
  try {
    const challenges = await Challenge.find().sort({ createdAt: -1 });

    // Update stats for active challenges
    for (const challenge of challenges) {
      if (challenge.status === 'active' && challenge.hasStarted()) {
        challenge.updateStreakStats();
        challenge.updateMissedDays();
        challenge.updateCompletionRate();
        await challenge.save();
      }
    }

    res.status(200).json({
      success: true,
      count: challenges.length,
      data: challenges
    });
  } catch (error) {
    console.error('Error fetching challenges:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching challenges'
    });
  }
};

// @desc    Get single challenge
// @route   GET /api/challenges/:id
export const getChallenge = async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: 'Challenge not found'
      });
    }

    // Update stats if active
    if (challenge.status === 'active' && challenge.hasStarted()) {
      challenge.updateStreakStats();
      challenge.updateMissedDays();
      challenge.updateCompletionRate();
      await challenge.save();
    }

    res.status(200).json({
      success: true,
      data: challenge
    });
  } catch (error) {
    console.error('Error fetching challenge:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching challenge'
    });
  }
};

// @desc    Daily check-in for challenge
// @route   PATCH /api/challenges/:id/checkin
export const checkInChallenge = async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: 'Challenge not found'
      });
    }

    // Check if challenge has started
    if (!challenge.hasStarted()) {
      return res.status(400).json({
        success: false,
        message: 'Challenge has not started yet'
      });
    }

    // Check if challenge has ended
    if (challenge.hasEnded()) {
      return res.status(400).json({
        success: false,
        message: 'Challenge has already ended'
      });
    }

    // Check if challenge is already completed
    if (challenge.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Challenge is already completed'
      });
    }

    const currentDay = challenge.getCurrentDayNumber();

    // Check if already checked in today
    const alreadyCheckedIn = challenge.checkIns.some(ci => ci.day === currentDay);
    if (alreadyCheckedIn) {
      return res.status(400).json({
        success: false,
        message: `You already checked in for Day ${currentDay}`
      });
    }

    // Validate image upload
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a proof image'
      });
    }

    // Upload image to Cloudinary
    const uploadResult = await uploadToCloudinary(req.file.buffer);

    // Get adjusted daily target
    const adjustedTarget = challenge.getAdjustedDailyTarget();

    // Create check-in
    const checkIn = {
      day: currentDay,
      date: new Date(),
      proofImageUrl: uploadResult.secure_url,
      note: req.body.note || '',
      tasksCompleted: adjustedTarget
    };

    challenge.checkIns.push(checkIn);

    // Update stats
    challenge.updateStreakStats();
    challenge.updateMissedDays();
    challenge.updateCompletionRate();

    // Check if challenge is now complete
    if (challenge.checkIns.length === challenge.totalDuration) {
      challenge.status = 'completed';
    }

    await challenge.save();

    res.status(200).json({
      success: true,
      message: `Day ${currentDay}/${challenge.totalDuration} completed! 🔥`,
      data: challenge,
      isCompleted: challenge.status === 'completed'
    });
  } catch (error) {
    console.error('Error checking in:', error);

    // Give a clear message for common Cloudinary credential mistakes
    if (error.http_code === 401 || error.message?.toLowerCase().includes('cloud_name')) {
      return res.status(500).json({
        success: false,
        message: 'Cloudinary config is invalid. Please check CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in backend/.env.'
      });
    }

    res.status(500).json({
      success: false,
      message: error.message || 'Server error during check-in'
    });
  }
};

// @desc    Mark challenge as complete manually
// @route   PATCH /api/challenges/:id/complete
export const completeChallenge = async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: 'Challenge not found'
      });
    }

    if (challenge.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Challenge is already completed'
      });
    }

    challenge.status = 'completed';
    challenge.updateStreakStats();
    challenge.updateMissedDays();
    challenge.updateCompletionRate();

    await challenge.save();

    // Generate motivational message based on performance
    let message = '';
    const missedDaysCount = challenge.missedDays.length;

    if (missedDaysCount === 0) {
      message = 'Flawless execution. You showed up every single day. 🏆';
    } else if (missedDaysCount <= 2) {
      const daysText = challenge.missedDays.join(', ');
      message = `You broke your streak on Day ${daysText}, but you finished strong. That's resilience. 💪`;
    } else {
      message = `You stumbled ${missedDaysCount} times, adjusted, and still delivered. Consistency beats perfection. 🎯`;
    }

    res.status(200).json({
      success: true,
      data: challenge,
      motivationalMessage: message
    });
  } catch (error) {
    console.error('Error completing challenge:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while completing challenge'
    });
  }
};

// @desc    Delete challenge
// @route   DELETE /api/challenges/:id
export const deleteChallenge = async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: 'Challenge not found'
      });
    }

    // Delete all images from Cloudinary
    for (const checkIn of challenge.checkIns) {
      if (checkIn.proofImageUrl) {
        const publicId = checkIn.proofImageUrl.split('/').slice(-2).join('/').split('.')[0];
        try {
          await cloudinary.uploader.destroy(publicId);
        } catch (err) {
          console.error('Error deleting image:', err);
        }
      }
    }

    await Challenge.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Challenge deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting challenge:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting challenge'
    });
  }
};

// @desc    Get dashboard stats
// @route   GET /api/challenges/stats/dashboard
export const getDashboardStats = async (req, res) => {
  try {
    const challenges = await Challenge.find();

    const activeChallenges = challenges.filter(c => c.status === 'active');
    const completedChallenges = challenges.filter(c => c.status === 'completed');

    const totalDaysCommitted = challenges.reduce((sum, c) => sum + c.checkIns.length, 0);
    const longestStreak = Math.max(...challenges.map(c => c.longestStreak), 0);

    res.status(200).json({
      success: true,
      data: {
        totalChallenges: challenges.length,
        activeChallenges: activeChallenges.length,
        completedChallenges: completedChallenges.length,
        totalDaysCommitted,
        longestStreak
      }
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching stats'
    });
  }
};
