var express = require('express');
var router = express.Router();
var assignmentsController = require('../controllers/assignments');
var auth = require('../middleware/auth');

// Anyone can view the assignment list.
router.get('/', assignmentsController.list);

// All routes below this line require a signed-in user.
router.use(auth.requireAuthentication);

// Show the Add form and protect the submitted form.
router.get('/new', assignmentsController.showAddForm);
router.post('/', auth.requireFormToken, assignmentsController.create);

// Show the Edit form and protect the submitted changes.
router.get('/:id/edit', assignmentsController.showEditForm);
router.post('/:id/edit', auth.requireFormToken, assignmentsController.update);

// Show the confirmation page and protect the deletion request.
router.get('/:id/delete', assignmentsController.showDeleteConfirmation);
router.post('/:id/delete', auth.requireFormToken, assignmentsController.remove);

module.exports = router;