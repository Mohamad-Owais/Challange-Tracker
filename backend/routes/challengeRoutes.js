import express from 'express';
import {
  createChallenge,
  getAllChallenges,
  getChallenge,
  checkInChallenge,
  completeChallenge,
  deleteChallenge,
  getDashboardStats
} from '../controllers/challengeController.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// Dashboard stats route
router.get('/stats/dashboard', getDashboardStats);

// CRUD routes
router.post('/', createChallenge);
router.get('/', getAllChallenges);
router.get('/:id', getChallenge);
router.delete('/:id', deleteChallenge);

// Action routes
router.patch('/:id/checkin', upload.single('proofImage'), checkInChallenge);
router.patch('/:id/complete', completeChallenge);

export default router;
