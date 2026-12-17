const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const asyncHandler = require('../utils/asyncHandler');
const { sanitizeUser, updateProfile } = require('./userController');

const PUBLIC_REGISTER_ROLES = [
  'farmer',
  'customer',
  'agricultural_shop',
  'juice_business',
  'goshala',
  'landowner',
];

const register = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    role = 'customer',
    phone,
    location,
    address,
    village,
    district,
    state,
    businessName,
    farmDetails,
    bio,
  } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required.' });
  }
  if (!PUBLIC_REGISTER_ROLES.includes(role)) {
    return res.status(400).json({ message: 'Invalid role selected for registration.' });
  }

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }

  const resolvedLocation =
    location || [village, district, state].filter(Boolean).join(', ') || '';

  const user = await User.create({
    name,
    email,
    password,
    role,
    phone: phone || '',
    location: resolvedLocation,
    address: address || '',
    village: village || '',
    district: district || '',
    state: state || '',
    businessName: businessName || '',
    farmDetails: farmDetails || undefined,
    bio: bio || '',
  });

  const token = generateToken(user._id, user.role);
  res.status(201).json({
    message: 'Registration successful.',
    token,
    user: sanitizeUser(user),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }
  if (!user.isActive) {
    return res.status(403).json({ message: 'Account is deactivated. Contact support.' });
  }

  const token = generateToken(user._id, user.role);
  res.json({
    message: 'Login successful.',
    token,
    user: sanitizeUser(user),
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

module.exports = { register, login, getMe, updateProfile };
