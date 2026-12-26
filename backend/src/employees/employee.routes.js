const router = require('express').Router();
const protect = require('../auth/auth.middleware');
const { list, create, update, remove } = require('./employee.controller');

// ONE line protects every employee endpoint: nothing below runs without a valid token.
router.use(protect);

router.get('/', list);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);

module.exports = router;