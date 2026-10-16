import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { z } from "zod";

const emailSchema = z.string().email();

async function updateAdminCredentials() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const currentEmail = process.env.ADMIN_CURRENT_EMAIL;

  if (!email || !emailSchema.safeParse(email).success) {
    throw new Error("Set ADMIN_EMAIL to a valid email address.");
  }
  if (!password || password.length < 6) {
    throw new Error("Set ADMIN_PASSWORD to a password of at least 6 characters.");
  }
  if (currentEmail && !emailSchema.safeParse(currentEmail).success) {
    throw new Error("ADMIN_CURRENT_EMAIL must be a valid email address.");
  }

  const passwordHash = await hashPassword(password);
  const targetAdmin = await db.admin.findUnique({ where: { email } });

  if (currentEmail) {
    const currentAdmin = await db.admin.findUnique({ where: { email: currentEmail } });
    if (!currentAdmin) {
      throw new Error("No admin account matches ADMIN_CURRENT_EMAIL.");
    }
    if (targetAdmin && targetAdmin.id !== currentAdmin.id) {
      throw new Error("ADMIN_EMAIL is already assigned to a different admin account.");
    }

    await db.admin.update({
      where: { id: currentAdmin.id },
      data: { email, password: passwordHash },
    });
  } else if (targetAdmin) {
    await db.admin.update({
      where: { id: targetAdmin.id },
      data: { password: passwordHash },
    });
  } else {
    const admins = await db.admin.findMany({
      orderBy: { createdAt: "asc" },
      take: 2,
    });

    if (admins.length > 1) {
      throw new Error("Multiple admins exist. Set ADMIN_CURRENT_EMAIL to the account to update.");
    }

    if (admins.length === 1) {
      await db.admin.update({
        where: { id: admins[0].id },
        data: { email, password: passwordHash },
      });
    } else {
      await db.admin.create({
        data: {
          email,
          password: passwordHash,
          name: process.env.ADMIN_NAME || "Rony Hossain",
          role: "owner",
        },
      });
    }
  }

  console.log(`Admin credentials updated for ${email}.`);
}

updateAdminCredentials()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
