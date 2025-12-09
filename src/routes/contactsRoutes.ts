import { Router } from 'express';
import { contactsController } from '../controllers/contactsController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.post('/', authMiddleware, contactsController.addContact);
router.get('/', authMiddleware, contactsController.getContacts);
router.put('/:id', authMiddleware, contactsController.updateContact);
router.delete('/:id', authMiddleware, contactsController.deleteContact);
router.get('/:id', authMiddleware, contactsController.getContactInfo);
router.post('/invite', authMiddleware, contactsController.sendInvite);

export default router;
