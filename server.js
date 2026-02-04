const express = require('express');
const { Low, JSONFile } = require('lowdb');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Menyajikan file HTML dari folder public

// Setup Database (LowDB)
const adapter = new JSONFile('database.json');
const db = new Low(adapter);

// Inisialisasi Data Default jika database kosong
db.data ||= { mentors: [], registrants: [] };

// Data Mentor Awal (Hanya jika database kosong)
if (db.data.mentors.length === 0) {
    db.data.mentors = [
        { id: 1, name: "Kak Rere Bening", role: "The Global Visionary", desc: "Founder ZonaBening dengan jaringan internasional.", image: "https://ui-avatars.com/api/?name=Rere+Bening&background=random" },
        { id: 2, name: "Kak Ismi Wahid", role: "Sustainable Entrepreneur", desc: "Owner Retrorika Cafe. Bisnis profit dan zero waste.", image: "https://ui-avatars.com/api/?name=Ismi+Wahid&background=random" },
        { id: 3, name: "Kak Rahmania", role: "Mindset Architect", desc: "Psikolog yang bongkar mental block kamu.", image: "https://ui-avatars.com/api/?name=Rahmania&background=random" },
        { id: 4, name: "Kak Ifan Desprantika", role: "Creative Tech", desc: "Owner 88Leafhouse. Tech pertanian & desain.", image: "https://ui-avatars.com/api/?name=Ifan+Desprantika&background=random" },
        { id: 5, name: "Kak Alan Hafiludin", role: "Growth Hacker", desc: "Founder Narasumber.id. Ahli strategi bisnis.", image: "https://ui-avatars.com/api/?name=Alan+Hafiludin&background=random" },
        { id: 6, name: "Kak Nadya Rahma", role: "Execution Master", desc: "Event Specialist. Eksekusi ide liar jadi nyata.", image: "https://ui-avatars.com/api/?name=Nadya+Rahma&background=random" },
        { id: 7, name: "Kak Anisa Sativa", role: "Eco Scientist", desc: "Biologic Expert. Ahli sains lingkungan.", image: "https://ui-avatars.com/api/?name=Anisa+Sativa&background=random" },
        { id: 8, name: "Kak Anabela Sinta", role: "Policy Guardian", desc: "Spesialis kebijakan lingkungan & advokasi.", image: "https://ui-avatars.com/api/?name=Anabela+Sinta&background=random" },
        { id: 9, name: "Kak Taufan H.", role: "Nature Explorer", desc: "Pecinta alam sejati. Survival skill master.", image: "https://ui-avatars.com/api/?name=Taufan+H&background=random" }
    ];
    db.write();
}

// --- ROUTES API ---

// 1. Ambil Data Mentor (Untuk Form & Dashboard)
app.get('/api/mentors', async (req, res) => {
    await db.read();
    res.json(db.data.mentors);
});

// 2. Simpan Pendaftaran Baru
app.post('/api/register', async (req, res) => {
    await db.read();
    const newRegistrant = {
        id: Date.now(), // ID unik pakai timestamp
        ...req.body,
        date: new Date().toISOString()
    };
    db.data.registrants.push(newRegistrant);
    await db.write();
    res.json({ success: true, message: "Data berhasil disimpan!" });
});

// 3. Ambil Data Pendaftar (Untuk Dashboard)
app.get('/api/registrants', async (req, res) => {
    await db.read();
    // Urutkan dari yang terbaru
    res.json(db.data.registrants.reverse());
});

// 4. Update Mentor (Dari Dashboard)
app.put('/api/mentors/:id', async (req, res) => {
    await db.read();
    const id = parseInt(req.params.id);
    const index = db.data.mentors.findIndex(m => m.id === id);
    
    if (index !== -1) {
        db.data.mentors[index] = { ...db.data.mentors[index], ...req.body };
        await db.write();
        res.json({ success: true });
    } else {
        res.status(404).json({ success: false, message: "Mentor tidak ditemukan" });
    }
});

// 5. Tambah Mentor Baru (Dari Dashboard)
app.post('/api/mentors', async (req, res) => {
    await db.read();
    const newMentor = {
        id: Date.now(),
        ...req.body,
        image: `https://ui-avatars.com/api/?name=${encodeURIComponent(req.body.name)}&background=random`
    };
    db.data.mentors.push(newMentor);
    await db.write();
    res.json({ success: true });
});

// 6. Hapus Mentor
app.delete('/api/mentors/:id', async (req, res) => {
    await db.read();
    const id = parseInt(req.params.id);
    db.data.mentors = db.data.mentors.filter(m => m.id !== id);
    await db.write();
    res.json({ success: true });
});

// Jalankan Server
// Ganti baris app.listen yang lama dengan ini:
const PORT = process.env.PORT || 3000; // Ambil port dari environment server online, atau 3000 jika lokal
app.listen(PORT, () => {
    console.log(`Server berjalan di port ${PORT}`);
});