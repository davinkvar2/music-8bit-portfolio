import bcrypt from 'bcrypt';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const ADMIN_EMAIL = 'david_superk@hotmail.com';
const ADMIN_PASSWORD = 'emanuel1234@a';
const ADMIN_NAME = 'Kelsier';

async function seedAdmin() {
  try {
    const connection = await mysql.createConnection(process.env.DATABASE_URL);

    // Hash password
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

    // Insert admin
    const query = `
      INSERT INTO admins (email, passwordHash, name, createdAt, updatedAt)
      VALUES (?, ?, ?, NOW(), NOW())
      ON DUPLICATE KEY UPDATE
      passwordHash = VALUES(passwordHash),
      name = VALUES(name),
      updatedAt = NOW()
    `;

    await connection.execute(query, [ADMIN_EMAIL, passwordHash, ADMIN_NAME]);

    console.log('✅ Admin criado/atualizado com sucesso!');
    console.log(`   Email: ${ADMIN_EMAIL}`);
    console.log(`   Senha: ${ADMIN_PASSWORD}`);
    console.log(`   Nome: ${ADMIN_NAME}`);

    await connection.end();
  } catch (error) {
    console.error('❌ Erro ao criar admin:', error);
    process.exit(1);
  }
}

seedAdmin();
