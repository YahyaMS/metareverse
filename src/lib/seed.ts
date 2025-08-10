import { db } from "@/lib/db"

async function seed() {
  try {
    // Create sample coaches
    const coaches = [
      {
        firstName: "Michael",
        lastName: "Chen",
        email: "michael.chen@metareverse.com",
        specializations: ["Diabetes Management", "Nutrition", "Weight Loss"],
        certifications: JSON.stringify([
          "Certified Diabetes Educator (CDE)",
          "Registered Dietitian (RD)",
          "Certified Health Coach"
        ]),
        rating: 4.8,
        maxPatients: 20,
        timezone: "America/New_York",
        isActive: true
      },
      {
        firstName: "Sarah",
        lastName: "Johnson",
        email: "sarah.johnson@metareverse.com",
        specializations: ["Obesity Treatment", "Exercise Physiology", "Behavioral Change"],
        certifications: JSON.stringify([
          "Certified Strength and Conditioning Specialist (CSCS)",
          "Behavioral Change Specialist",
          "Obesity Medicine Specialist"
        ]),
        rating: 4.9,
        maxPatients: 15,
        timezone: "America/Los_Angeles",
        isActive: true
      },
      {
        firstName: "David",
        lastName: "Rodriguez",
        email: "david.rodriguez@metareverse.com",
        specializations: ["Pre-diabetes", "Lifestyle Medicine", "Preventive Care"],
        certifications: JSON.stringify([
          "Board Certified Lifestyle Medicine",
          "Preventive Cardiology",
          "Health Coaching Certification"
        ]),
        rating: 4.7,
        maxPatients: 25,
        timezone: "America/Chicago",
        isActive: true
      }
    ]

    for (const coachData of coaches) {
      await db.coach.upsert({
        where: { email: coachData.email },
        update: coachData,
        create: coachData
      })
    }

    console.log("✅ Database seeded successfully!")
    console.log(`Created ${coaches.length} sample coaches`)
    
  } catch (error) {
    console.error("Error seeding database:", error)
  }
}

seed()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })