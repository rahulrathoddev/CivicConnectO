import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding CivicConnect database...");

  const adminPassword = await bcrypt.hash("Admin@123", 12);
  const citizenPassword = await bcrypt.hash("Citizen@123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@civicconnect.gov" },
    update: {},
    create: {
      name: "Municipal Admin",
      email: "admin@civicconnect.gov",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  const citizen1 = await prisma.user.upsert({
    where: { email: "citizen@civicconnect.com" },
    update: {},
    create: {
      name: "Aarav Sharma",
      email: "citizen@civicconnect.com",
      password: citizenPassword,
      role: "CITIZEN",
    },
  });

  const citizen2 = await prisma.user.upsert({
    where: { email: "priya@example.com" },
    update: {},
    create: {
      name: "Priya Nair",
      email: "priya@example.com",
      password: citizenPassword,
      role: "CITIZEN",
    },
  });

  const existingComplaints = await prisma.complaint.count();
  if (existingComplaints > 0) {
    console.log("Complaints already exist, skipping sample complaint seed.");
    return;
  }

  const now = new Date();
  const daysAgo = (days: number) =>
    new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

  const seedComplaints = [
    {
      title: "Deep Pothole Hazard Near Central Bus Stand",
      category: "Road and pothole problems",
      location: "MG Road, Opposite Central Bus Stand, Sector 4",
      description:
        "A large, deep pothole has formed in the left lane near the bus stop, causing sudden braking and posing a serious safety risk to two-wheelers and commuters during peak hours.",
      incidentDate: daysAgo(6),
      priority: "High",
      status: "In Progress",
      adminRemarks:
        "Road maintenance team inspected the site. Asphalt patching scheduled for tomorrow morning.",
      aiAssisted: true,
      userId: citizen1.id,
      createdAt: daysAgo(6),
      history: [
        {
          status: "Pending",
          remarks: "Complaint submitted by citizen.",
          updatedBy: citizen1.name,
          createdAt: daysAgo(6),
        },
        {
          status: "In Progress",
          remarks:
            "Road maintenance team inspected the site. Asphalt patching scheduled for tomorrow morning.",
          updatedBy: admin.name,
          createdAt: daysAgo(4),
        },
      ],
    },
    {
      title: "Overflowing Garbage Bins on Maple Street",
      category: "Garbage management",
      location: "Maple Street Corner, Green Park Ward 12",
      description:
        "Community waste collection bins have not been cleared for three days, resulting in overflowing garbage on the footpath and foul odor affecting nearby residences.",
      incidentDate: daysAgo(5),
      priority: "Medium",
      status: "Resolved",
      adminRemarks:
        "Sanitation crew cleared the bins and disinfected the surrounding area. Regular pickup route restored.",
      aiAssisted: true,
      userId: citizen1.id,
      createdAt: daysAgo(5),
      history: [
        {
          status: "Pending",
          remarks: "Complaint submitted by citizen.",
          updatedBy: citizen1.name,
          createdAt: daysAgo(5),
        },
        {
          status: "In Progress",
          remarks: "Assigned to Ward 12 Sanitation Supervisor.",
          updatedBy: admin.name,
          createdAt: daysAgo(4),
        },
        {
          status: "Resolved",
          remarks:
            "Sanitation crew cleared the bins and disinfected the surrounding area. Regular pickup route restored.",
          updatedBy: admin.name,
          createdAt: daysAgo(2),
        },
      ],
    },
    {
      title: "Main Water Pipeline Leakage and Low Pressure",
      category: "Water supply issues",
      location: "Oakwood Avenue, Block B",
      description:
        "Clean drinking water has been continuously leaking from an underground distribution valve near Block B, reducing water pressure for over 40 households.",
      incidentDate: daysAgo(3),
      priority: "High",
      status: "Pending",
      adminRemarks: null,
      aiAssisted: false,
      userId: citizen1.id,
      createdAt: daysAgo(3),
      history: [
        {
          status: "Pending",
          remarks: "Complaint submitted by citizen.",
          updatedBy: citizen1.name,
          createdAt: daysAgo(3),
        },
      ],
    },
    {
      title: "Blocked Storm Drain Causing Waterlogging",
      category: "Drainage problems",
      location: "Station Road Underpass, Ward 7",
      description:
        "Silt and plastic debris have clogged the main stormwater grate near the underpass, causing stagnant water accumulation and traffic delays after light rainfall.",
      incidentDate: daysAgo(8),
      priority: "High",
      status: "Resolved",
      adminRemarks:
        "Desilting vacuum truck cleared the blocked drain and installed a protective mesh cover.",
      aiAssisted: true,
      userId: citizen2.id,
      createdAt: daysAgo(8),
      history: [
        {
          status: "Pending",
          remarks: "Complaint submitted by citizen.",
          updatedBy: citizen2.name,
          createdAt: daysAgo(8),
        },
        {
          status: "In Progress",
          remarks: "Drainage desilting unit dispatched to Station Road.",
          updatedBy: admin.name,
          createdAt: daysAgo(7),
        },
        {
          status: "Resolved",
          remarks:
            "Desilting vacuum truck cleared the blocked drain and installed a protective mesh cover.",
          updatedBy: admin.name,
          createdAt: daysAgo(5),
        },
      ],
    },
    {
      title: "Non-Functional Streetlights Along School Zone",
      category: "Streetlight problems",
      location: "Vidya Mandir Lane, Sector 2",
      description:
        "Four consecutive LED streetlight poles have been non-functional for the past week, leaving the pedestrian crosswalk near the school completely dark after 6:30 PM.",
      incidentDate: daysAgo(2),
      priority: "High",
      status: "In Progress",
      adminRemarks:
        "Electrical maintenance crew identified a faulty feeder relay; replacement parts ordered.",
      aiAssisted: true,
      userId: citizen2.id,
      createdAt: daysAgo(2),
      history: [
        {
          status: "Pending",
          remarks: "Complaint submitted by citizen.",
          updatedBy: citizen2.name,
          createdAt: daysAgo(2),
        },
        {
          status: "In Progress",
          remarks:
            "Electrical maintenance crew identified a faulty feeder relay; replacement parts ordered.",
          updatedBy: admin.name,
          createdAt: daysAgo(1),
        },
      ],
    },
    {
      title: "Damaged Playground Swing and Bench in Civic Park",
      category: "Other civic issues",
      location: "Sunrise Community Park, West Extension",
      description:
        "One of the children's swings has a broken support chain and a wooden bench near the walking track has exposed rusted bolts that could injure visitors.",
      incidentDate: daysAgo(1),
      priority: "Low",
      status: "Pending",
      adminRemarks: null,
      aiAssisted: false,
      userId: citizen1.id,
      createdAt: daysAgo(1),
      history: [
        {
          status: "Pending",
          remarks: "Complaint submitted by citizen.",
          updatedBy: citizen1.name,
          createdAt: daysAgo(1),
        },
      ],
    },
    {
      title: "Cracked Sidewalk Tiles Outside Public Library",
      category: "Road and pothole problems",
      location: "Heritage Square, Library Road",
      description:
        "Several interlocking paver blocks have lifted due to tree roots, creating an uneven walking surface for senior citizens visiting the library.",
      incidentDate: daysAgo(10),
      priority: "Medium",
      status: "Resolved",
      adminRemarks:
        "Re-leveled the paver blocks and trimmed the encroaching roots safely.",
      aiAssisted: false,
      userId: citizen2.id,
      createdAt: daysAgo(10),
      history: [
        {
          status: "Pending",
          remarks: "Complaint submitted by citizen.",
          updatedBy: citizen2.name,
          createdAt: daysAgo(10),
        },
        {
          status: "Resolved",
          remarks:
            "Re-leveled the paver blocks and trimmed the encroaching roots safely.",
          updatedBy: admin.name,
          createdAt: daysAgo(7),
        },
      ],
    },
  ];

  for (const item of seedComplaints) {
    const { history, ...complaintData } = item;
    await prisma.complaint.create({
      data: {
        ...complaintData,
        statusHistory: {
          create: history,
        },
      },
    });
  }

  console.log("Seed completed successfully!");
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
