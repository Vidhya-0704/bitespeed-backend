"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const client_1 = require("@prisma/client");
const app = (0, express_1.default)();
const prisma = new client_1.PrismaClient();
app.use(express_1.default.json());
app.get("/", (req, res) => {
    res.send("Bitespeed Identity Reconciliation API Running");
});
app.post("/identify", async (req, res) => {
    try {
        const { email, phoneNumber } = req.body || {};
        if (!email && !phoneNumber) {
            return res.status(400).json({ error: "Email or phoneNumber required" });
        }
        const matchedContacts = await prisma.contact.findMany({
            where: {
                OR: [
                    { email: email ?? undefined },
                    { phoneNumber: phoneNumber ?? undefined }
                ]
            },
            orderBy: { createdAt: "asc" }
        });
        if (matchedContacts.length === 0) {
            const newContact = await prisma.contact.create({
                data: {
                    email,
                    phoneNumber,
                    linkPrecedence: "primary"
                }
            });
            return res.json({
                contact: {
                    primaryContactId: newContact.id,
                    emails: email ? [email] : [],
                    phoneNumbers: phoneNumber ? [phoneNumber] : [],
                    secondaryContactIds: []
                }
            });
        }
        const contactIds = new Set();
        matchedContacts.forEach(c => {
            contactIds.add(c.id);
            if (c.linkedId)
                contactIds.add(c.linkedId);
        });
        const relatedContacts = await prisma.contact.findMany({
            where: {
                OR: [
                    { id: { in: Array.from(contactIds) } },
                    { linkedId: { in: Array.from(contactIds) } }
                ]
            },
            orderBy: { createdAt: "asc" }
        });
        const primaryContact = relatedContacts[0];
        for (const contact of relatedContacts) {
            if (contact.linkPrecedence === "primary" &&
                contact.id !== primaryContact.id) {
                await prisma.contact.update({
                    where: { id: contact.id },
                    data: {
                        linkPrecedence: "secondary",
                        linkedId: primaryContact.id
                    }
                });
            }
        }
        const exists = relatedContacts.some(c => c.email === email && c.phoneNumber === phoneNumber);
        if (!exists) {
            await prisma.contact.create({
                data: {
                    email,
                    phoneNumber,
                    linkedId: primaryContact.id,
                    linkPrecedence: "secondary"
                }
            });
        }
        const finalContacts = await prisma.contact.findMany({
            where: {
                OR: [
                    { id: primaryContact.id },
                    { linkedId: primaryContact.id }
                ]
            }
        });
        return res.json({
            contact: {
                primaryContactId: primaryContact.id,
                emails: [
                    ...new Set(finalContacts.map(c => c.email).filter(Boolean))
                ],
                phoneNumbers: [
                    ...new Set(finalContacts.map(c => c.phoneNumber).filter(Boolean))
                ],
                secondaryContactIds: finalContacts
                    .filter(c => c.linkPrecedence === "secondary")
                    .map(c => c.id)
            }
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
app.listen(3000, "0.0.0.0", () => {
    console.log("Server running on port 3000");
});
//# sourceMappingURL=app.js.map