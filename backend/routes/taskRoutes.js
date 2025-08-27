// backend/routes/taskRoutes.js
const router = require('express').Router();
const { noop } = require('../controllers/taskController');
router.get('/', noop);
module.exports = router;
