// backend/controllers/taskController.js
async function noop(req, res) {
  res.json({ message: 'Tasks endpoint placeholder' });
}
module.exports = { noop };
