const express = require('express');
const router = express.Router();
const db = require('../config/db');
const PDFDocument = require('pdfkit'); // Nécessaire pour la génération PDF
const permissionAdminController = require('../controllers/permissionAdminController'); // Import du nouveau contrôleur

// 🔹 Récupérer toutes les demandes
router.get('/', permissionAdminController.getAllPermissions);

// 🔹 Valider une demande
// Utilisation de PUT avec l'ID dans les params comme dans votre congeAdminRoutes.js
router.put('/valider/:id_permission', permissionAdminController.validerPermission);

// 🔹 Refuser une demande
// Utilisation de PUT avec l'ID dans les params
router.put('/refuser/:id_permission', permissionAdminController.refuserPermission);

// 🔹 Générer PDF pour une demande validée
router.get('/pdf/:id_permission', async (req, res) => {
    const { id_permission } = req.params;
    try {
        
        // --- Requête pour obtenir les détails de la permission ---
        const [rows] = await db.query(
            `SELECT p.*, e.nom_employe, e.prenom_employe, e.email_employe, e.poste 
             FROM permission p 
             JOIN employe e ON p.id_employe = e.id_employe 
             WHERE p.id_permission = ?`,
            [id_permission]
        );

        if (rows.length === 0) return res.status(404).json({ message: 'Demande de permission non trouvée' });
        const demande = rows[0];

        if (demande.statut !== 'valider') {
            return res.status(400).json({ message: 'Seules les demandes validées peuvent être imprimées' });
        }

        // --- Configuration et Variables de Style PDF ---
        const doc = new PDFDocument({ size: 'A4', margin: 50 });
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=demande_permission_${id_permission}.pdf`);

        doc.pipe(res);

        const MARGIN = 50;
        const LABEL_X = MARGIN; 
        const VALUE_X = 250;   
        let currentY = 50;     
        const WIDTH = 595; // Largeur A4

        // Helper pour afficher une ligne clé/valeur alignée
        const drawKeyValuePair = (label, value) => {
            doc.fillColor('#444444') 
               .font('Helvetica-Bold')
               .fontSize(11)
               .text(label, LABEL_X, currentY);

            doc.fillColor('#000000') 
               .font('Helvetica')
               .fontSize(11)
               .text(String(value), VALUE_X, currentY);

            currentY += 20; 
        };

        // Helper pour afficher un titre de section
        const drawSectionTitle = (title) => {
            currentY += 20; 
            doc.fillColor('#1F456E') 
               .font('Helvetica-Bold')
               .fontSize(14)
               .text(title, LABEL_X);
            
            // Ligne de séparation
            doc.strokeColor('#CCCCCC')
               .lineWidth(0.5)
               .moveTo(LABEL_X, doc.y + 3)
               .lineTo(WIDTH - MARGIN, doc.y + 3) 
               .stroke();
            
            currentY = doc.y + 15; 
        };


        // --- 1. Titre Principal ---
        doc.fillColor('#1F456E')
           .font('Helvetica-Bold')
           .fontSize(24)
           .text('DEMANDE DE PERMISSION', { align: 'center' });
        
        currentY = doc.y + 30; 


        // --- 2. Informations du Demandeur ---
        drawSectionTitle('INFORMATIONS DU DEMANDEUR'); 
        
        drawKeyValuePair('Nom complet', `${demande.nom_employe} ${demande.prenom_employe}`);
        drawKeyValuePair('Email', demande.email_employe);
        drawKeyValuePair('Poste', demande.poste);
        drawKeyValuePair('Date de la demande', new Date(demande.date_demande_permission).toLocaleDateString('fr-FR'));
        

        // --- 3. Détails de la Permission ---
        drawSectionTitle('DÉTAILS DE LA PÉRIODE DE PERMISSION');

        const dateDebut = new Date(demande.date_debut_permission).toLocaleDateString('fr-FR');
        const dateFin = new Date(demande.date_fin_permission).toLocaleDateString('fr-FR');
        
        drawKeyValuePair('Date de début', dateDebut);
        drawKeyValuePair('Date de fin', dateFin);
        drawKeyValuePair('Nombre de jours', `${demande.nombre_jour_permission}`);
        drawKeyValuePair('Motif', demande.motif_permission);


        // --- 4. Statut ---
        currentY += 30; 
        
        const statusColor = demande.statut === 'valider' ? '#388E3C' : '#D32F2F'; // Vert ou Rouge
        const statusText = demande.statut.toUpperCase();
        
        doc.fillColor(statusColor)
           .font('Helvetica-Bold')
           .fontSize(20)
           .text('Statut de la demande : ', LABEL_X, currentY, { continued: true }); 
        
        doc.fillColor(statusColor)
           .font('Helvetica-Bold')
           .fontSize(20)
           .text(statusText, { continued: false }); 
        
        currentY = doc.y + 40; 


        // --- 5. Signature (Alignée à droite) ---
        
        // Positionner le titre de la signature à droite
        doc.fillColor('#000000') 
           .font('Helvetica-Bold')
           .fontSize(12)
           .text('Signature de l\'autorité :', MARGIN, currentY, { align: 'right' }); 

        currentY += 40; 
        
        // Message informatif (Bas du document)
        doc.fillColor('#888888')
           .font('Helvetica-Oblique')
           .fontSize(9)
           .text('Document généré automatiquement le ' + new Date().toLocaleDateString('fr-FR') + '.', LABEL_X, doc.page.height - 30);
        
        doc.end();
        
    } catch (err) {
        console.error('❌ Erreur lors de la génération du PDF pour la permission:', err);
        res.status(500).json({ message: 'Erreur lors de la génération du PDF' });
    }
});

module.exports = router;