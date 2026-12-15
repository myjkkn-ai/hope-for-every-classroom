export type ProfessionGroup = {
  title: string;
  description: string;
  professions: readonly string[];
};

export const professionGroups: readonly ProfessionGroup[] = [
  { title: "Home repairs", description: "Keep every part of your home working well.", professions: ["Plumber", "Electrician", "Carpenter", "Painter", "Handyman", "Locksmith", "Appliance repair technician", "Air-conditioner technician", "Roofer", "Pest-control specialist"] },
  { title: "Health & medical", description: "Care and support for your health and wellbeing.", professions: ["Doctor", "Dentist", "Nurse", "Physiotherapist", "Dietitian", "Psychologist", "Optometrist", "Pharmacist", "Home health aide", "Speech therapist"] },
  { title: "Beauty & wellness", description: "Personal care that fits into your day.", professions: ["Hairstylist", "Barber", "Makeup artist", "Beautician", "Nail technician", "Massage therapist", "Yoga instructor", "Personal trainer", "Spa therapist", "Meditation coach"] },
  { title: "Vehicle services", description: "Trusted help to keep you moving.", professions: ["Car mechanic", "Motorcycle mechanic", "Car electrician", "Tyre technician", "Car detailer", "Driving instructor", "Tow-truck operator", "Auto glass technician", "Battery technician", "Vehicle inspector"] },
  { title: "Home & family care", description: "Practical support for everyday life.", professions: ["House cleaner", "Laundry service", "Home cook", "Gardener", "Caretaker", "Babysitter", "Elder-care assistant", "Security guard", "Mover", "Interior decorator"] },
  { title: "Technology & digital", description: "Modern skills for devices, websites, and digital work.", professions: ["Computer repair technician", "Mobile repair technician", "Web developer", "Graphic designer", "IT support specialist", "Cybersecurity consultant", "Data-entry specialist", "UI designer", "SEO specialist", "Social media manager"] },
  { title: "Lessons & learning", description: "Teachers and coaches for every stage of learning.", professions: ["Academic tutor", "Music teacher", "Language teacher", "Coding instructor", "Dance teacher", "Art teacher", "Career coach", "Special educator", "Exam coach", "Public speaking coach"] },
  { title: "Events & occasions", description: "Bring the right people together for meaningful events.", professions: ["Wedding planner", "DJ", "Caterer", "Event decorator", "Florist", "Photographer", "Videographer", "Master of ceremonies", "Mehendi artist", "Birthday planner"] },
  { title: "Business & legal", description: "Specialist support for work, money, and documents.", professions: ["Accountant", "Tax consultant", "Lawyer", "Insurance advisor", "Translator", "Resume writer", "Recruiter", "Virtual assistant", "Business consultant", "Notary service"] },
  { title: "Construction & property", description: "Experienced professionals for projects big and small.", professions: ["Mason", "Welder", "Tile installer", "Interior contractor", "Architect", "Civil engineer", "Solar installer", "Waterproofing specialist", "Site supervisor", "Surveyor"] },
  { title: "Fashion & personal style", description: "Craft and creativity for your personal style.", professions: ["Tailor", "Fashion designer", "Jeweller", "Shoe repair specialist", "Dry cleaner", "Tattoo artist", "Piercing artist", "Stylist", "Clothing alteration specialist", "Leather repair specialist"] },
  { title: "Pets & animals", description: "Kind, skilled care for companion animals.", professions: ["Veterinarian", "Pet groomer", "Dog trainer", "Pet sitter", "Aquarium specialist", "Pet walker", "Animal behaviourist", "Horse trainer", "Pet nutritionist", "Bird-care specialist"] },
  { title: "Delivery & logistics", description: "Reliable assistance for moving things from place to place.", professions: ["Courier", "Packers and movers", "Delivery driver", "Logistics coordinator", "Furniture assembler", "Storage specialist", "Bike delivery rider", "Freight consultant", "Relocation coordinator", "Loading assistant"] },
  { title: "Agriculture & outdoors", description: "Hands-on expertise for land, crops, and outdoor spaces.", professions: ["Farm consultant", "Irrigation specialist", "Organic gardener", "Livestock-care worker", "Tractor mechanic", "Landscape designer", "Tree-care specialist", "Beekeeper", "Plant nursery specialist", "Fencing installer"] },
];

export const professionCount = professionGroups.reduce((total, group) => total + group.professions.length, 0);