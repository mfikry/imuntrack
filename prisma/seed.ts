import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  await prisma.user.createMany({
    data: [
     {
      nik: "3175031609151005",
      name: "user",
      gender: "Laki - Laki",
      birthDate: new Date("2015-09-16"),
      school: "Lainya",
      class: "4",
      imunMR: "Sudah",
      imunDT: "Sudah",
      imunTd: "Sudah",
      imunTD: "Belum",
      imunHPV5: "Laki - Laki",
      imunHPV6: "Laki - Laki",
      status: "Tidak Lengkap",
      role: "user",
    },
    {
      nik: "1",
      name: "Admin",
      gender: "Perempuan",
      birthDate: new Date("2015-02-27"),
      school: "Lainya",
      class: "4",
      imunMR: "Sudah",
      imunDT: "Sudah",
      imunTd: "Sudah",
      imunTD: "Belum",
      imunHPV5: "Belum",
      imunHPV6: "Belum",
      status: "Tidak Lengkap",
      role: "admin",
    }
],
    skipDuplicates: true,
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
