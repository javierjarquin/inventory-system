const { PrismaClient } = require('@prisma/client');
const { hashSync } = require('bcryptjs');

const prisma = new PrismaClient();

async function createAdminUser() {
  const username = process.env.ADMIN_USERNAME ?? 'admin';
  const email = process.env.ADMIN_EMAIL ?? 'admin@example.com';
  const password = process.env.ADMIN_PASSWORD ?? 'admin123';

  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) {
    console.log(`✓ Admin user "${username}" already exists`);
    return existing;
  }

  const passwordHash = hashSync(password, 10);
  const user = await prisma.user.create({
    data: {
      name: 'Administrador',
      username,
      email,
      phone: '',
      passwordHash,
    },
  });

  console.log(`✓ Admin user created: ${user.username} (${user.email})`);
  return user;
}

async function createBaseProducts() {
  // Crear silla
  let silla = await prisma.product.findUnique({ where: { sku: 'SILLA-001' } });
  if (!silla) {
    silla = await prisma.product.create({
      data: {
        name: 'Silla',
        sku: 'SILLA-001',
        unit: 'PIECE',
        photoUrl: 'https://encrypted-tbn2.gstatic.com/shopping?q=tbn:ANd9GcSUuhwY7suQ60OLnjH0vlqwapDMDS3hGDrWiWxqkVFOBcF3SF2IcJJ7npP3SEFzG2jWHfJamhZn30WZ4SOCRyv_xVCFVIcZ_yUWKEJ1zRfZNqL5blc7YBHOSiT49DUYSHQcBR2A-w&usqp=CAc',
        isActive: true,
      },
    });
    console.log('✓ Producto "Silla" creado');
  } else {
    console.log('✓ Producto "Silla" ya existe');
  }

  // Crear mesa
  let mesa = await prisma.product.findUnique({ where: { sku: 'MESA-001' } });
  if (!mesa) {
    mesa = await prisma.product.create({
      data: {
        name: 'Mesa',
        sku: 'MESA-001',
        unit: 'PIECE',
        photoUrl: null,
        isActive: true,
      },
    });
    console.log('✓ Producto "Mesa" creado');
  } else {
    console.log('✓ Producto "Mesa" ya existe');
  }

  return { silla, mesa };
}

async function createPackages(silla, mesa) {
  const packages = [
    {
      name: 'Paquete Mini',
      description: 'Ideal para reuniones pequeñas o eventos sencillos',
      price: 150,
      capacity: 10,
      items: [
        { productId: silla.id, quantity: 10 },
        { productId: mesa.id, quantity: 1 },
      ],
    },
    {
      name: 'Paquete Básico',
      description: 'Perfecto para reuniones familiares',
      price: 250,
      capacity: 20,
      items: [
        { productId: silla.id, quantity: 20 },
        { productId: mesa.id, quantity: 2 },
      ],
    },
    {
      name: 'Paquete Estándar',
      description: 'Balanceado y práctico para eventos medianos',
      price: 400,
      capacity: 30,
      items: [
        { productId: silla.id, quantity: 30 },
        { productId: mesa.id, quantity: 3 },
      ],
    },
    {
      name: 'Paquete Plus',
      description: 'Excelente opción para celebraciones más grandes',
      price: 500,
      capacity: 40,
      items: [
        { productId: silla.id, quantity: 40 },
        { productId: mesa.id, quantity: 4 },
      ],
    },
    {
      name: 'Paquete Completo',
      description: 'El más solicitado',
      price: 600,
      capacity: 50,
      items: [
        { productId: silla.id, quantity: 50 },
        { productId: mesa.id, quantity: 5 },
      ],
    },
  ];

  for (const pkg of packages) {
    const existing = await prisma.package.findFirst({
      where: { name: pkg.name },
    });

    if (!existing) {
      await prisma.package.create({
        data: {
          name: pkg.name,
          description: pkg.description,
          price: pkg.price,
          capacity: pkg.capacity,
          isActive: true,
          items: {
            create: pkg.items,
          },
        },
      });
      console.log(`✓ Paquete "${pkg.name}" creado`);
    } else {
      console.log(`✓ Paquete "${pkg.name}" ya existe`);
    }
  }
}

async function main() {
  console.log('🌱 Ejecutando seed...\n');

  await createAdminUser();
  const { silla, mesa } = await createBaseProducts();
  await createPackages(silla, mesa);

  console.log('\n✅ Seed completado exitosamente');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
