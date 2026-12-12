export type SupportOption = {
  id: string;
  title: string;
  description: string;
  detail: string;
  kind: "career" | "finance" | "materials";
};

export const stationeryItemIds = ["notebook-pack", "pen-pencil-set", "math-set", "subject-textbooks", "reference-book"] as const;

export type StationeryItem = {
  id: (typeof stationeryItemIds)[number];
  title: string;
  description: string;
};

export const stationeryItems: ReadonlyArray<StationeryItem> = [
  { id: "notebook-pack", title: "Notebook pack", description: "Six ruled notebooks for classwork and revision." },
  { id: "pen-pencil-set", title: "Pen & pencil set", description: "Pens, pencils, eraser, sharpener, and ruler." },
  { id: "math-set", title: "Math set", description: "Geometry box for maths and science classes." },
  { id: "subject-textbooks", title: "Subject textbooks", description: "Core books matched to your current level." },
  { id: "reference-book", title: "Reference book", description: "One extra practice or revision book for a subject." },
];

export const supportOptions: ReadonlyArray<SupportOption> = [
  {
    id: "career-chat",
    title: "Career direction chat",
    description: "Talk with a guide about courses, skills, and the next step after school.",
    detail: "30-minute guidance call",
    kind: "career",
  },
  {
    id: "course-map",
    title: "Course & college map",
    description: "Compare study choices that fit your interests and local opportunities.",
    detail: "Personal study plan",
    kind: "career",
  },
  {
    id: "exam-fee",
    title: "Exam fee help",
    description: "Small help for an exam form, school fee, or travel for learning.",
    detail: "₹500–₹1,500 support",
    kind: "finance",
  },
  {
    id: "learning-needs",
    title: "Learning needs fund",
    description: "Small financial help for essentials that keep you learning.",
    detail: "₹500–₹1,500 support",
    kind: "finance",
  },
  {
    id: "book-kit",
    title: "Book & stationery kit",
    description: "Receive notebooks, pens, and books for your current school level.",
    detail: "Books + study supplies",
    kind: "materials",
  },
  {
    id: "subject-books",
    title: "Subject book request",
    description: "Ask for the textbooks or reference books you need most.",
    detail: "Books matched to your subject",
    kind: "materials",
  },
];

export const smallFinancialSupportRange = "₹500–₹1,500";