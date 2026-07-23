import express from 'express';
import { getCertificateData, getAllCertificates, issueCertificate } from '../controllers/certificate.controller.js';

const router = express.Router();

router.get('/data', getCertificateData);
router.get('/all', getAllCertificates);
router.post('/issue/:enrollmentId', issueCertificate);

export default router;
