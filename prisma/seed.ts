import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const db = new PrismaClient();
async function main() {
  const products = [
    ["Solace Gold Hoops","solace-gold-hoops","18k gold vermeil hoops with a softly sculpted silhouette.","Earrings",4899,6499,"https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=900",18,true],
    ["Luna Pendant","luna-pendant","A delicate pendant designed for everyday luminosity.","Necklaces",6299,null,"https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=900",12,true],
    ["Forma Signet Ring","forma-signet-ring","A modern, polished signet ring with timeless proportions.","Rings",5599,null,"https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=900",9,true],
    ["Sculpt Cuff","sculpt-cuff","A clean-lined cuff with a fluid sculptural finish.","Bracelets",7299,8499,"https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=900",7,true],
    ["Pearl Drop Earrings","pearl-drop-earrings","Freshwater-inspired pearls meet a minimal gold setting.","Earrings",3999,null,"https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=900",15,false],
    ["Orbit Chain","orbit-chain","A refined chain that layers beautifully or stands alone.","Necklaces",4599,null,"https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=900",20,false]
  ];
  for (const p of products) await db.product.upsert({where:{slug:p[1] as string},update:{},create:{name:p[0] as string,slug:p[1] as string,description:p[2] as string,category:p[3] as string,price:p[4] as number,compareAt:p[5] as number|null,image:p[6] as string,stock:p[7] as number,featured:p[8] as boolean}});
const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;

if (!email || !password) {
  throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be configured");
}

const passwordHash = await bcrypt.hash(password, 12);

await db.admin.upsert({
  where: { email },
  update: { passwordHash },
  create: { email, passwordHash },
});
}
main().finally(()=>db.$disconnect());
