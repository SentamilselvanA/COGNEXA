const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

const generateToken = (user) =>
  jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

const register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password)
    return res.status(400).json({ message: 'All fields are required' });

  if (password.length < 6)
    return res.status(400).json({ message: 'Password must be at least 6 characters' });

  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows.length > 0)
    return res.status(409).json({ message: 'Email already registered' });

  const hashed = await bcrypt.hash(password, 12);
  const result = await pool.query(
    'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email, role, created_at',
    [name, email, hashed]
  );

  const user = result.rows[0];
  res.status(201).json({ token: generateToken(user), user });
};

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ message: 'Email and password are required' });

  const result = await pool.query('SELECT * FROM users WHERE email = $1 AND is_active = true', [email]);
  if (result.rows.length === 0)
    return res.status(401).json({ message: 'Invalid credentials' });

  const user = result.rows[0];
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

  const { password: _, ...userWithoutPassword } = user;
  res.json({ token: generateToken(user), user: userWithoutPassword });
};

const getMe = async (req, res) => {
  const result = await pool.query(
    'SELECT id, name, email, role, avatar, phone, location, bio, linkedin, github, created_at FROM users WHERE id = $1',
    [req.user.id]
  );
  if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });
  res.json(result.rows[0]);
};

const updateProfile = async (req, res) => {
  const { name, phone, location, bio, linkedin, github } = req.body;
  const result = await pool.query(
    `UPDATE users SET name=$1, phone=$2, location=$3, bio=$4, linkedin=$5, github=$6, updated_at=NOW()
     WHERE id=$7 RETURNING id, name, email, role, avatar, phone, location, bio, linkedin, github`,
    [name, phone, location, bio, linkedin, github, req.user.id]
  );
  res.json(result.rows[0]);
};

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const result = await pool.query('SELECT password FROM users WHERE id = $1', [req.user.id]);
  const user = result.rows[0];

  const valid = await bcrypt.compare(currentPassword, user.password);
  if (!valid) return res.status(400).json({ message: 'Current password is incorrect' });

  const hashed = await bcrypt.hash(newPassword, 12);
  await pool.query('UPDATE users SET password=$1, updated_at=NOW() WHERE id=$2', [hashed, req.user.id]);
  res.json({ message: 'Password updated successfully' });
};

module.exports = { register, login, getMe, updateProfile, changePassword };
