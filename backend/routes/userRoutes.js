// backend/routes/userRoutes.js
const router = require('express').Router();
const users = require('../controllers/userController');
const { requireAdmin } = require('../middleware/authMiddleware');

// admin-only CRUD for users
router.get('/', requireAdmin, users.list);
router.post('/', requireAdmin, users.create);
router.put('/:id', requireAdmin, users.update);
router.delete('/:id', requireAdmin, users.remove);

module.exports = router;
